import { describe, expect, it } from 'vitest';
import {
  ACCESS_FLAGS,
  accessAllowed,
  NEEDS,
  type AccessFlag,
  DEFAULT_COUPLE,
  DIR_TAGS,
  dirAllowed,
  eligible,
  parseCouple,
  type Card,
  LIMITS,
  PROPS,
  TOKENS,
  type Body,
  type CoupleSetup,
  type Heat,
  type LimitTag,
  type Pronoun,
  type PropTag,
} from '../src/couple';
import { makeRng } from '../src/games/rng';
import type { PlayerInfo } from '../src/games/types';
import { jsonSize } from '../src/games/util';
import game from '../src/games/scene-maker';
import {
  ACTIVITY_STEPS,
  ALL_DATE_STEPS,
  DATE_BY_ID,
  DINNER_STEPS,
  FINALE_STEPS,
  GETTING_CLOSE_STEPS,
  WARMUP_STEPS,
} from '../src/games/scene-maker/datenight';
import {
  apply,
  DATE_SLOT_KEYS,
  init,
  leave,
  parseAction,
  parseView,
  privateView,
  publicView,
  REEL_KEYS,
  escalationFits,
  refilterEscalation,
  sceneCouple,
  summary,
  tick,
  type SceneAction,
  type ScenePub,
  type SceneSettings,
  type SceneState,
} from '../src/games/scene-maker/engine';
import {
  ALL_REEL_CARDS,
  CHARACTERS,
  ESCALATION_BY_ID,
  ESCALATIONS,
  MOODS,
  MOTIVE_BY_ID,
  MOTIVES,
  REEL_BY_ID,
  SETTINGS,
  TWISTS,
} from '../src/games/scene-maker/reels';
import { MatchRunner } from '../src/shell/runner';

const T0 = 1_000_000;
const players: PlayerInfo[] = [
  { seat: 0, name: 'Alex', kind: 'human' },
  { seat: 1, name: 'Sam', kind: 'human' },
];

function must(s: SceneState, seat: number, a: SceneAction, now = T0): SceneState {
  const next = apply(s, seat, a, now);
  expect(next, `${JSON.stringify(a)} by ${seat} in ${s.phase}`).not.toBeNull();
  return next!;
}

function makeSettings(overrides: Partial<SceneSettings> = {}, coupleOverrides: Partial<CoupleSetup> = {}): SceneSettings {
  return {
    mode: 'scene',
    sceneLength: 20,
    ...overrides,
    couple: {
      ...DEFAULT_COUPLE,
      ...coupleOverrides,
    },
  };
}

describe('scene-maker content sanity', () => {
  it('has unique ids across all reels, motives, escalations, and date-night cards', () => {
    const allCards = [...ALL_REEL_CARDS, ...MOTIVES, ...ESCALATIONS, ...ALL_DATE_STEPS];
    const ids = allCards.map((c) => c.id);
    expect(new Set(ids).size).toBe(allCards.length);
  });

  it('meets per-heat eligible minimums for a default couple (no limits, no props), together and apart', () => {
    const counts = (pool: readonly Card[], apart: boolean, h: Heat): number =>
      eligible(pool, { ...DEFAULT_COUPLE, heat: 4, apart }, 0).filter((c) => c.heat === h).length;
    const check = (name: string, pool: readonly Card[], together: number, apart: number): void => {
      for (const h of [1, 2, 3, 4] as const) {
        expect(counts(pool, false, h), `${name} together heat ${h}`).toBeGreaterThanOrEqual(together);
        expect(counts(pool, true, h), `${name} apart heat ${h}`).toBeGreaterThanOrEqual(apart);
      }
    };
    check('settings', SETTINGS, 15, 12);
    check('characters', CHARACTERS, 15, 12);
    check('moods', MOODS, 15, 12);
    check('twists', TWISTS, 15, 12);
    check('motives', MOTIVES, 25, 20);
    check('escalations', ESCALATIONS, 15, 12);
    check('gettingClose', GETTING_CLOSE_STEPS, 25, 18);
    check('finale', FINALE_STEPS, 25, 18);
    for (const [name, pool] of [['warmup', WARMUP_STEPS], ['dinner', DINNER_STEPS], ['activity', ACTIVITY_STEPS]] as const) {
      expect(eligible(pool, { ...DEFAULT_COUPLE, heat: 4, apart: false }, 0).length, `${name} together`).toBeGreaterThanOrEqual(40);
      expect(eligible(pool, { ...DEFAULT_COUPLE, heat: 4, apart: true }, 0).length, `${name} apart`).toBeGreaterThanOrEqual(30);
    }
  });

  it('has where:"apart" options across reels, motives, escalations, and every date-night slot/heat', () => {
    for (const pool of [SETTINGS, CHARACTERS, MOODS, TWISTS, MOTIVES]) {
      expect(pool.some((c) => c.where === 'apart')).toBe(true);
    }
    for (const h of [1, 2, 3, 4] as const) {
      expect(ESCALATIONS.some((c) => c.heat === h && c.where === 'apart')).toBe(true);
      expect(GETTING_CLOSE_STEPS.some((c) => c.heat === h && c.where === 'apart')).toBe(true);
      expect(FINALE_STEPS.some((c) => c.heat === h && c.where === 'apart')).toBe(true);
    }
    expect(WARMUP_STEPS.some((c) => c.where === 'apart')).toBe(true);
    expect(DINNER_STEPS.some((c) => c.where === 'apart')).toBe(true);
    expect(ACTIVITY_STEPS.some((c) => c.where === 'apart')).toBe(true);
  });

  it('uses only known template tokens and enforces body constraints for clit tokens', () => {
    const known = new Set<string>(TOKENS);
    const allCards = [...ALL_REEL_CARDS, ...MOTIVES, ...ESCALATIONS, ...ALL_DATE_STEPS];
    for (const c of allCards) {
      const matches = [...c.text.matchAll(/\{([^}]+)\}/g)];
      for (const m of matches) {
        const tok = m[1]!;
        expect(known.has(tok), `Unknown token {${tok}} in ${c.id}`).toBe(true);
        if (tok === 'a:clit') expect(c.body?.a, `${c.id} uses {a:clit} without body.a === 'vulva'`).toBe('vulva');
        if (tok === 'b:clit') expect(c.body?.b, `${c.id} uses {b:clit} without body.b === 'vulva'`).toBe('vulva');
      }
      expect(c.text.trim().length).toBeGreaterThan(10);
    }
  });

  it('includes dominance, outside-bedroom, roleplay, and prop tags honestly', () => {
    expect(MOODS.some((c) => c.tags?.includes('dominance'))).toBe(true);
    expect(SETTINGS.some((c) => c.tags?.includes('outside-bedroom'))).toBe(true);
    expect(ALL_REEL_CARDS.every((c) => c.tags?.includes('roleplay'))).toBe(true);
    expect(ALL_DATE_STEPS.some((c) => (c.props?.length ?? 0) > 0)).toBe(true);
    expect(ALL_DATE_STEPS.some((c) => c.tags?.includes('dominance'))).toBe(true);
    expect(ALL_DATE_STEPS.some((c) => c.tags?.includes('outside-bedroom'))).toBe(true);
  });
});

describe('scene-maker limits, privacy, determinism, and date night', () => {
  it('makes scene mode unavailable when roleplay is in limits, while date night still works', () => {
    const blocked = init(players, makeSettings({ mode: 'scene' }, { heat: 4, limits: ['roleplay'] }), 11, T0, 'pass');
    expect(blocked.phase).toBe('unavailable');
    expect(blocked.unavailableReason).toBe('roleplay-limit');
    expect(blocked.reels).toBeNull();

    // Scene actions are illegal when unavailable
    expect(apply(blocked, 0, { t: 'rerollAll' }, T0)).toBeNull();
    expect(apply(blocked, 0, { t: 'lock' }, T0)).toBeNull();

    // Switching from unavailable to datenight works seamlessly
    const switched = must(blocked, 0, { t: 'switchMode', mode: 'datenight' });
    expect(switched.mode).toBe('datenight');
    expect(switched.phase).toBe('checklist');
    expect(switched.plan).not.toBeNull();

    // Starting directly in datenight with roleplay limit works
    const dn = init(players, makeSettings({ mode: 'datenight' }, { heat: 4, limits: ['roleplay'] }), 11, T0, 'online');
    expect(dn.phase).toBe('checklist');
    expect(dn.plan).not.toBeNull();
  });

  it('keeps secret motives private until reveal in both pass & play and online modes', () => {
    for (const mode of ['pass', 'online'] as const) {
      let s = init(players, makeSettings({ mode: 'scene' }, { heat: 4 }), 25, T0, mode);
      expect(s.phase).toBe('build');
      expect(publicView(s).motives).toBeNull();
      expect(privateView(s, 0)).toBeNull();
      expect(privateView(s, 1)).toBeNull();

      s = must(s, 0, { t: 'lock' });
      expect(s.phase).toBe('motives');

      const pubMotives = publicView(s);
      expect(pubMotives.motives).toBeNull();

      const priv0 = privateView(s, 0);
      const priv1 = privateView(s, 1);
      expect(priv0).not.toBeNull();
      expect(priv1).not.toBeNull();
      expect(priv0!.motive).not.toBe(priv1!.motive);

      if (mode === 'pass') {
        expect(summary(pubMotives).passTo).toBe(0);
        // Seat 1 cannot ack before Seat 0 in pass & play
        expect(apply(s, 1, { t: 'ackMotive' }, T0)).toBeNull();
        s = must(s, 0, { t: 'ackMotive' });
        expect(s.phase).toBe('motives');
        expect(summary(publicView(s)).passTo).toBe(1);
        s = must(s, 1, { t: 'ackMotive' }, T0 + 1000);
      } else {
        expect(summary(pubMotives).passTo).toBeNull();
        s = must(s, 1, { t: 'ackMotive' });
        expect(s.phase).toBe('motives');
        s = must(s, 0, { t: 'ackMotive' }, T0 + 1000);
      }

      // Both pages read: the clapperboard waits; the timer has not started.
      expect(s.phase).toBe('slate');
      expect(publicView(s).timer).toBeNull();
      expect(publicView(s).motives).toBeNull();
      expect(summary(publicView(s)).passTo).toBeNull();
      expect(privateView(s, 0)).toEqual(priv0);
      s = must(s, 1, { t: 'action' }, T0 + 2000);
      expect(s.phase).toBe('scene');
      expect(summary(publicView(s)).passTo).toBeNull();
      // Still redacted from public view during active scene
      expect(publicView(s).motives).toBeNull();
      expect(privateView(s, 0)).toEqual(priv0);
      expect(privateView(s, 1)).toEqual(priv1);

      s = must(s, 0, { t: 'endScene' });
      expect(s.phase).toBe('reveal');
      expect(publicView(s).motives).toEqual([priv0!.motive, priv1!.motive]);
      expect(privateView(s, 0)).toBeNull();
      expect(privateView(s, 1)).toBeNull();
    }
  });

  it('rerolls deterministically for both scene reels and date-night steps', () => {
    const s1a = init(players, makeSettings({ mode: 'scene' }, { heat: 3 }), 777, T0);
    const s1b = init(players, makeSettings({ mode: 'scene' }, { heat: 3 }), 777, T0);
    expect(s1a).toEqual(s1b);

    const r1a = must(must(must(s1a, 0, { t: 'rerollReel', reel: 'setting' }), 1, { t: 'rerollReel', reel: 'mood' }), 0, { t: 'rerollAll' });
    const r1b = must(must(must(s1b, 0, { t: 'rerollReel', reel: 'setting' }), 1, { t: 'rerollReel', reel: 'mood' }), 0, { t: 'rerollAll' });
    expect(r1a).toEqual(r1b);
    expect(r1a.reels!.setting).not.toBe(s1a.reels!.setting);

    const d1a = init(players, makeSettings({ mode: 'datenight' }, { heat: 3 }), 888, T0);
    const d1b = init(players, makeSettings({ mode: 'datenight' }, { heat: 3 }), 888, T0);
    expect(d1a).toEqual(d1b);

    const dr1a = must(must(d1a, 0, { t: 'rerollStep', step: 'warmup' }), 1, { t: 'rerollStep', step: 'finale' });
    const dr1b = must(must(d1b, 0, { t: 'rerollStep', step: 'warmup' }), 1, { t: 'rerollStep', step: 'finale' });
    expect(dr1a).toEqual(dr1b);
    expect(dr1a.plan!.warmup).not.toBe(d1a.plan!.warmup);
    expect(dr1a.plan!.finale).not.toBe(d1a.plan!.finale);
  });

  it('fills every date-night slot for every heat and apart combination, even under strict limits', () => {
    const allLimits = LIMITS.map((l) => l.id);
    for (const heat of [1, 2, 3, 4] as const) {
      for (const apart of [false, true]) {
        const s = init(
          players,
          makeSettings({ mode: 'datenight' }, { heat, apart, limits: allLimits, props: [] }),
          heat * 10 + (apart ? 1 : 0),
          T0,
        );
        expect(s.phase).toBe('checklist');
        expect(s.plan).not.toBeNull();
        for (const slot of DATE_SLOT_KEYS) {
          const card = DATE_BY_ID.get(s.plan![slot])!;
          expect(card).toBeDefined();
          expect(card.heat).toBeLessThanOrEqual(heat);
          expect(card.tags?.length ?? 0).toBe(0);
          expect(card.props?.length ?? 0).toBe(0);
          if (apart) expect(card.where).not.toBe('together');
          else expect(card.where).not.toBe('apart');
        }
      }
    }
  });

  it('never violates couple filters over 200 random seeds in both modes', () => {
    const allLimits = LIMITS.map((l) => l.id);
    const allProps = PROPS.map((p) => p.id);
    const bodies: Body[] = ['penis', 'vulva'];
    const pronouns: Pronoun[] = ['he', 'she', 'they'];

    for (let seed = 1; seed <= 200; seed++) {
      const r = makeRng(seed * 1009);
      const limits: LimitTag[] = allLimits.filter(() => r.int(4) === 0);
      const props: PropTag[] = allProps.filter(() => r.int(2) === 0);
      const maxHeat = (1 + r.int(4)) as Heat;
      const apart = r.int(2) === 0;
      const couple: CoupleSetup = {
        partners: [
          { name: 'A', body: bodies[r.int(2)]!, pronoun: pronouns[r.int(3)]! },
          { name: 'B', body: bodies[r.int(2)]!, pronoun: pronouns[r.int(3)]! },
        ],
        heat: maxHeat,
        words: r.int(2) === 0 ? 'tasteful' : 'dirty',
        limits,
        props,
        apart,
        safeword: 'Red',
      };
      const limitSet = new Set(limits);
      const propSet = new Set(props);

      const checkCard = (card: { heat: Heat; tags?: LimitTag[]; props?: PropTag[]; where?: 'together' | 'apart'; body?: { a?: Body; b?: Body } }, actor: 0 | 1) => {
        expect(card.heat).toBeLessThanOrEqual(maxHeat);
        for (const t of card.tags ?? []) expect(limitSet.has(t)).toBe(false);
        for (const p of card.props ?? []) expect(propSet.has(p)).toBe(true);
        if (apart) expect(card.where).not.toBe('together');
        else expect(card.where).not.toBe('apart');
        if (card.body?.a) expect(card.body.a).toBe(couple.partners[actor].body);
        if (card.body?.b) expect(card.body.b).toBe(couple.partners[actor === 0 ? 1 : 0].body);
      };

      // Scene mode check
      const sScene = init(players, makeSettings({ mode: 'scene' }, couple), seed, T0);
      if (limitSet.has('roleplay')) {
        expect(sScene.phase).toBe('unavailable');
      } else {
        expect(sScene.phase).toBe('build');
        for (const k of REEL_KEYS) checkCard(REEL_BY_ID.get(sScene.reels![k])!, 0);
        const locked = must(sScene, 0, { t: 'lock' });
        checkCard(MOTIVE_BY_ID.get(locked.motives![0])!, 0);
        checkCard(MOTIVE_BY_ID.get(locked.motives![1])!, 1);
      }

      // Date night check
      const sDate = init(players, makeSettings({ mode: 'datenight' }, couple), seed + 500, T0);
      expect(sDate.phase).toBe('checklist');
      for (const slot of DATE_SLOT_KEYS) {
        checkCard(DATE_BY_ID.get(sDate.plan![slot])!, 0);
      }
    }
  });

  it('ticks escalation prompts across scene timer checkpoints and moves to reveal at expiry', () => {
    let s = init(players, makeSettings({ mode: 'scene', sceneLength: 10 }, { heat: 3 }), 33, T0, 'online');
    s = must(s, 0, { t: 'lock' });
    s = must(s, 0, { t: 'ackMotive' }, T0);
    s = must(s, 1, { t: 'ackMotive' }, T0);
    expect(s.phase).toBe('slate');
    expect(tick(s, T0 + 999_999)).toBeNull(); // no timer before the clapperboard
    s = must(s, 0, { t: 'action' }, T0);
    expect(s.phase).toBe('scene');
    const totalMs = 10 * 60_000;

    // Before first checkpoint (1/4 of 10m = 150s)
    expect(tick(s, T0 + 100_000)).toBeNull();

    // At 1/4: escalation step 1 triggers
    const t1 = tick(s, T0 + 150_000);
    expect(t1).not.toBeNull();
    expect(t1!.escalationStep).toBe(1);
    expect(t1!.escalationPrompt).not.toBeNull();
    expect(ESCALATION_BY_ID.has(t1!.escalationPrompt!)).toBe(true);

    // At 3/4: jumps cleanly to step 3
    const t3 = tick(t1!, T0 + 450_000);
    expect(t3).not.toBeNull();
    expect(t3!.escalationStep).toBe(3);

    // At expiry: transitions to reveal
    const end = tick(t3!, T0 + totalMs);
    expect(end).not.toBeNull();
    expect(end!.phase).toBe('reveal');
    expect(end!.endReason).toBe('timer');
  });

  it('supports manual escalation prompts, dismiss, reveal judging, and leave()', () => {
    let s = init(players, makeSettings({ mode: 'scene', sceneLength: 20 }, { heat: 4 }), 44, T0, 'online');
    s = must(s, 0, { t: 'lock' });
    s = must(s, 0, { t: 'ackMotive' });
    s = must(s, 1, { t: 'ackMotive' });
    s = must(s, 0, { t: 'action' });

    s = must(s, 0, { t: 'nextPrompt' });
    expect(s.escalationStep).toBe(1);
    expect(s.escalationPrompt).not.toBeNull();
    expect(s.escalationDismissed).toBe(false);

    s = must(s, 1, { t: 'dismissPrompt' });
    expect(s.escalationDismissed).toBe(true);

    s = must(s, 0, { t: 'endScene' });
    expect(s.phase).toBe('reveal');

    // Cannot judge self
    expect(apply(s, 0, { t: 'judge', target: 0, achieved: true }, T0)).toBeNull();
    s = must(s, 0, { t: 'judge', target: 1, achieved: true });
    s = must(s, 1, { t: 'judge', target: 0, achieved: false });

    const done = must(s, 0, { t: 'finishReveal' });
    expect(done.phase).toBe('over');
    expect(summary(publicView(done)).scores).toEqual(['Busted ✗', 'Pulled it off ✓']);

    const left = leave(s, 1, T0)!;
    expect(left.phase).toBe('over');
    expect(left.endReason).toBe('left');
    expect(left.gone).toEqual([false, true]);
  });
});

describe('scene-maker views, parsing, and runner', () => {
  it('parseAction and parseView accept valid payloads and reject malformed or leaked ones', () => {
    expect(parseAction({ t: 'rerollReel', reel: 'setting' })).toEqual({ t: 'rerollReel', reel: 'setting' });
    expect(parseAction({ t: 'judge', target: 1, achieved: true })).toEqual({ t: 'judge', target: 1, achieved: true });
    expect(parseAction({ t: 'toggleStep', index: 4 })).toEqual({ t: 'toggleStep', index: 4 });

    for (const bad of [
      null,
      'lock',
      {},
      { t: 'rerollReel', reel: 'bogus' },
      { t: 'judge', target: 2, achieved: true },
      { t: 'judge', target: 0, achieved: 'yes' },
      { t: 'toggleStep', index: 5 },
      { t: 'rerollStep', step: 'dessert' },
      { t: 'switchMode', mode: 'arcade' },
    ]) {
      expect(parseAction(bad)).toBeNull();
    }

    let s = init(players, makeSettings({ mode: 'scene' }, { heat: 3 }), 12, T0, 'online');
    s = must(s, 0, { t: 'lock' });
    const good = JSON.parse(JSON.stringify({ pub: publicView(s), priv: privateView(s, 0) }));
    expect(parseView(good)).toEqual(good);
    expect(jsonSize(good.pub)).toBeLessThanOrEqual(24 * 1024);
    expect(jsonSize(good.priv)).toBeLessThanOrEqual(4 * 1024);

    const reject = (mutate: (v: any) => void) => {
      const v = structuredClone(good);
      mutate(v);
      expect(parseView(v)).toBeNull();
    };
    reject((v) => (v.pub.phase = 'bogus'));
    reject((v) => (v.pub.sceneLength = 45));
    reject((v) => (v.pub.reels.setting = 'bad-id'));
    reject((v) => (v.pub.reels.setting = CHARACTERS[0]!.id)); // wrong reel!
    // Motives leaked in publicView during 'motives' phase must be rejected
    reject((v) => (v.pub.motives = [MOTIVES[0]!.id, MOTIVES[1]!.id]));
    reject((v) => (v.priv = { motive: 'bad-motive' }));
    expect(parseView(null)).toBeNull();
  });

  it('plays full scene and date-night matches through MatchRunner in pass and online modes', () => {
    for (const mode of ['pass', 'online'] as const) {
      // Scene mode full match
      const rScene = new MatchRunner(game, players, makeSettings({ mode: 'scene', sceneLength: 10 }, { heat: 4 }), {
        manual: true,
        now: () => T0,
        seed: 42,
        mode,
      });
      expect(rScene.submit(0, { t: 'rerollReel', reel: 'twist' })).toBe(true);
      expect(rScene.submit(0, { t: 'lock' })).toBe(true);
      expect(parseView(JSON.parse(JSON.stringify(rScene.view(0))))).not.toBeNull();
      expect((rScene.view(null).pub as ScenePub).motives).toBeNull();

      expect(rScene.submit(0, { t: 'ackMotive' })).toBe(true);
      expect(rScene.submit(1, { t: 'ackMotive' })).toBe(true);
      expect(rScene.submit(0, { t: 'nextPrompt' })).toBe(false); // not rolling yet
      expect(rScene.submit(1, { t: 'action' })).toBe(true);
      expect(rScene.submit(0, { t: 'nextPrompt' })).toBe(true);
      expect(rScene.submit(1, { t: 'endScene' })).toBe(true);
      expect((rScene.view(null).pub as ScenePub).motives).not.toBeNull();
      expect(rScene.submit(0, { t: 'judge', target: 1, achieved: true })).toBe(true);
      expect(rScene.submit(1, { t: 'judge', target: 0, achieved: true })).toBe(true);
      expect(rScene.submit(0, { t: 'finishReveal' })).toBe(true);
      expect(rScene.over).toBe(true);
      expect(rScene.summary().outcome!.winners).toEqual([0, 1]);
      rScene.stop();

      // Date night full match
      const rDate = new MatchRunner(game, players, makeSettings({ mode: 'datenight' }, { heat: 3 }), {
        manual: true,
        now: () => T0,
        seed: 99,
        mode,
      });
      expect(rDate.submit(0, { t: 'rerollStep', step: 'activity' })).toBe(true);
      for (const idx of [0, 1, 2, 3, 4] as const) {
        expect(rDate.submit(idx % 2, { t: 'toggleStep', index: idx })).toBe(true);
      }
      expect(rDate.submit(0, { t: 'finishDate' })).toBe(true);
      expect(rDate.over).toBe(true);
      expect(rDate.summary().outcome!.text).toContain('5 of 5');
      rDate.stop();
    }
  });

  it('game definition flags match spec', () => {
    expect(game.id).toBe('scene-maker');
    expect(game.order).toBe(80);
    expect(game.minPlayers).toBe(2);
    expect(game.maxPlayers).toBe(2);
    expect(game.passAndPlay).toBe(true);
    expect(game.hiddenInfo).toBe(true);
    expect(game.settings.parse({ mode: 'bogus', sceneLength: 99, couple: null })).toEqual(game.settings.defaults);
  });
});

describe('scene-maker give/receive directions', () => {
  const pools: Record<string, { pool: readonly Card[]; actorFor: (seat: 0 | 1) => 0 | 1 }> = {
    reels: { pool: ALL_REEL_CARDS, actorFor: () => 0 },
    escalations: { pool: ESCALATIONS, actorFor: () => 0 },
    date: { pool: ALL_DATE_STEPS, actorFor: () => 0 },
    motives: { pool: MOTIVES, actorFor: (s) => s },
  };
  const allCards = Object.values(pools).flatMap((p) => p.pool);
  const VALID = ['ab', 'ba', 'mutual', 'talk'];

  it('gives every directional tag an explicit, valid dir', () => {
    for (const c of allCards) {
      for (const t of c.tags ?? []) {
        if (!(DIR_TAGS as readonly string[]).includes(t)) continue;
        const d = (c.dir as Record<string, string> | undefined)?.[t];
        expect(d, `${c.id} ${t}`).toBeDefined();
        expect(VALID, `${c.id} ${t}`).toContain(d);
      }
      for (const t of Object.keys(c.dir ?? {})) expect(c.tags, `${c.id} dir for untagged ${t}`).toContain(t);
    }
  });

  const couple = (actor: 0 | 1, pa: string, pb: string, tag: string, base = DEFAULT_COUPLE): CoupleSetup => {
    const prefs = (p: string) => ({ [tag]: p });
    const [p0, p1] = base.partners;
    const mk = (me: typeof p0, p: string) => ({ ...me, prefs: prefs(p) });
    return parseCouple({
      ...base,
      heat: 4,
      partners: actor === 0 ? [mk(p0, pa), mk(p1, pb)] : [mk(p0, pb), mk(p1, pa)],
    });
  };

  it('eligible items always pass dirAllowed for the real actor, over seats and prefs', () => {
    const combos: [string, string][] = [['give', 'receive'], ['receive', 'give'], ['none', 'both'], ['both', 'none'], ['give', 'give'], ['receive', 'receive']];
    for (const tag of DIR_TAGS) {
      for (const [name, { pool, actorFor }] of Object.entries(pools)) {
        for (const seat of [0, 1] as const) {
          const actor = actorFor(seat);
          for (const [pa, pb] of combos) {
            for (const apart of [false, true]) {
              const c = { ...couple(actor, pa, pb, tag), apart };
              const a = c.partners[actor];
              const b = c.partners[actor === 0 ? 1 : 0];
              for (const card of eligible(pool, c, actor)) {
                const d = (card.dir as Record<string, 'ab' | 'ba' | 'mutual' | 'talk'> | undefined)?.[tag];
                if (!d) continue;
                expect(dirAllowed(tag, d, a, b), `${name} ${card.id} ${tag}=${d} ${pa}/${pb}`).toBe(true);
              }
            }
          }
        }
      }
    }
  });

  it('directional items are filtered by direction (give/receive pair splits ab and ba)', () => {
    const ids = (pool: readonly Card[], c: CoupleSetup, actor: 0 | 1) => new Set(eligible(pool, c, actor).map((x) => x.id));
    const g = ids(MOTIVES, couple(0, 'give', 'receive', 'dominance'), 0);
    const r = ids(MOTIVES, couple(0, 'receive', 'give', 'dominance'), 0);
    for (const m of MOTIVES) {
      const d = (m.dir as Record<string, string> | undefined)?.dominance;
      if (d === 'ab') {
        expect(g.has(m.id)).toBe(true);
        expect(r.has(m.id)).toBe(false);
      }
      if (d === 'ba') {
        expect(g.has(m.id)).toBe(false);
        expect(r.has(m.id)).toBe(true);
      }
      if (d === 'mutual') expect(g.has(m.id) || r.has(m.id)).toBe(false);
    }
  });

  it('engine draws pass dirAllowed for the actor used to fill them, across seeds', () => {
    for (let seed = 1; seed <= 25; seed++) {
      for (const tag of DIR_TAGS) {
        for (const [pa, pb] of [['give', 'receive'], ['receive', 'give'], ['none', 'both']] as const) {
          const c = couple(0, pa, pb, tag);
          const check = (card: Card | undefined, actor: 0 | 1, what: string): void => {
            if (!card) return;
            const d = (card.dir as Record<string, 'ab' | 'ba' | 'mutual' | 'talk'> | undefined)?.[tag];
            if (!d) return;
            expect(dirAllowed(tag, d, c.partners[actor], c.partners[actor === 0 ? 1 : 0]), `${what} ${card.id} seed ${seed}`).toBe(true);
          };
          let s = init(players, makeSettings({}, c), seed, T0);
          if (s.phase === 'build') {
            for (const k of REEL_KEYS) check(REEL_BY_ID.get(s.reels![k]), 0, 'reel');
            s = must(s, 0, { t: 'lock' });
            if (s.motives) {
              check(MOTIVE_BY_ID.get(s.motives[0]), 0, 'motive0');
              check(MOTIVE_BY_ID.get(s.motives[1]), 1, 'motive1');
              s = must(must(must(s, 0, { t: 'ackMotive' }), 1, { t: 'ackMotive' }), 0, { t: 'action' });
              for (let i = 0; i < 6; i++) {
                const n = apply(s, 0, { t: 'nextPrompt' }, T0);
                if (!n) break;
                s = n;
                check(s.escalationPrompt ? ESCALATION_BY_ID.get(s.escalationPrompt) : undefined, 0, 'escalation');
              }
            }
          }
          const d = init(players, makeSettings({ mode: 'datenight' }, c), seed, T0);
          if (d.plan) for (const k of DATE_SLOT_KEYS) check(DATE_BY_ID.get(d.plan[k]), 0, 'date');
        }
      }
    }
  });
});

describe('scene-maker physical access', () => {
  const reelDecks: Record<string, readonly Card[]> = { settings: SETTINGS, characters: CHARACTERS, moods: MOODS, twists: TWISTS, motives: MOTIVES, escalations: ESCALATIONS };
  const dateDecks: Record<string, readonly Card[]> = { warmup: WARMUP_STEPS, dinner: DINNER_STEPS, activity: ACTIVITY_STEPS, gettingClose: GETTING_CLOSE_STEPS, finale: FINALE_STEPS };
  const everything: Card[] = [...ALL_REEL_CARDS, ...MOTIVES, ...ESCALATIONS, ...ALL_DATE_STEPS];
  const withAccess = (side: 0 | 1, flag: AccessFlag, extra: Partial<CoupleSetup> = {}): CoupleSetup => ({
    ...DEFAULT_COUPLE,
    heat: 4,
    ...extra,
    partners: [
      side === 0 ? { ...DEFAULT_COUPLE.partners[0], access: [flag] } : DEFAULT_COUPLE.partners[0],
      side === 1 ? { ...DEFAULT_COUPLE.partners[1], access: [flag] } : DEFAULT_COUPLE.partners[1],
    ],
  });

  it('uses only valid needs and forAccess values', () => {
    for (const c of everything) {
      for (const n of [...(c.needs?.a ?? []), ...(c.needs?.b ?? [])]) expect(NEEDS, c.id).toContain(n);
      for (const f of [c.forAccess?.a, c.forAccess?.b]) if (f) expect(ACCESS_FLAGS, c.id).toContain(f);
    }
  });

  it('adds at least 40 forAccess items covering every flag', () => {
    const fa = everything.filter((c) => c.forAccess);
    expect(fa.length).toBeGreaterThanOrEqual(40);
    for (const f of ACCESS_FLAGS) expect(fa.some((c) => c.forAccess?.a === f || c.forAccess?.b === f), f).toBe(true);
  });

  it('shows forAccess items only to the partner with the flag, and has some when they do', () => {
    for (const flag of ACCESS_FLAGS) {
      for (const side of [0, 1] as const) {
        for (const actor of [0, 1] as const) {
          const plain = { ...DEFAULT_COUPLE, heat: 4 as Heat };
          const withFlag = withAccess(side, flag);
          for (const [name, deck] of [...Object.entries(reelDecks), ...Object.entries(dateDecks)]) {
            for (const c of eligible(deck, plain, actor)) expect(c.forAccess, `${name} ${c.id}`).toBeUndefined();
            for (const c of eligible(deck, withFlag, actor)) {
              if (c.forAccess?.a) expect(c.forAccess.a).toBe(flag);
              if (c.forAccess?.b) expect(c.forAccess.b).toBe(flag);
            }
          }
        }
        // Seat 0 is the actor for reels, escalations and date steps: both partners must be covered.
        const c = withAccess(side, flag);
        for (const [name, deck] of Object.entries(dateDecks)) {
          if (name === 'dinner' && flag === 'noPenetration') continue; // nothing penetrative about dinner
          expect(eligible(deck, c, 0).some((x) => x.forAccess), `${name} ${flag} side ${side}`).toBe(true);
        }
        for (const name of ['settings', 'moods', 'twists', 'escalations']) {
          expect(eligible(reelDecks[name]!, c, 0).some((x) => x.forAccess), `${name} ${flag} side ${side}`).toBe(true);
        }
        expect(eligible(MOTIVES, c, side).some((x) => x.forAccess), `motives ${flag} seat ${side}`).toBe(true);
      }
    }
  });

  it('never draws an item that violates accessAllowed for the real actor, over full matches', () => {
    for (const flag of ACCESS_FLAGS) {
      for (const side of [0, 1] as const) {
        for (let seed = 1; seed <= 25; seed++) {
          const c = withAccess(side, flag, { heat: ((seed % 4) + 1) as Heat });
          const ok = (card: Card | undefined, actor: 0 | 1) => {
            if (!card) return;
            expect(accessAllowed(card, c, actor), `${flag} ${side} ${card.id} seed ${seed}`).toBe(true);
          };
          let s = init(players, makeSettings({}, c), seed, T0);
          if (s.phase === 'build') {
            for (const k of REEL_KEYS) ok(REEL_BY_ID.get(s.reels![k]), 0);
            s = must(s, 0, { t: 'lock' });
            if (s.motives) {
              ok(MOTIVE_BY_ID.get(s.motives[0]), 0);
              ok(MOTIVE_BY_ID.get(s.motives[1]), 1);
              s = must(must(must(s, 0, { t: 'ackMotive' }), 1, { t: 'ackMotive' }), 0, { t: 'action' });
              for (let i = 0; i < 8; i++) {
                const n = apply(s, 0, { t: 'nextPrompt' }, T0);
                if (!n) break;
                s = n;
                ok(s.escalationPrompt ? ESCALATION_BY_ID.get(s.escalationPrompt) : undefined, 0);
              }
            }
          }
          const d = init(players, makeSettings({ mode: 'datenight' }, c), seed, T0);
          if (d.plan) for (const k of DATE_SLOT_KEYS) ok(DATE_BY_ID.get(d.plan[k]), 0);
        }
      }
    }
  });

  it('keeps healthy pool sizes with mobility on either partner', () => {
    const report: string[] = [];
    for (const side of [0, 1] as const) {
      const c = withAccess(side, 'mobility');
      for (const [name, deck, actor] of [
        ['settings', SETTINGS, 0], ['characters', CHARACTERS, 0], ['moods', MOODS, 0], ['twists', TWISTS, 0],
        ['motives0', MOTIVES, 0], ['motives1', MOTIVES, 1], ['escalations', ESCALATIONS, 0],
        ['warmup', WARMUP_STEPS, 0], ['dinner', DINNER_STEPS, 0], ['activity', ACTIVITY_STEPS, 0],
        ['gettingClose', GETTING_CLOSE_STEPS, 0], ['finale', FINALE_STEPS, 0],
      ] as [string, readonly Card[], 0 | 1][]) {
        for (const h of [1, 2, 3, 4] as Heat[]) {
          const n = eligible(deck, c, actor, { heat: h, minHeat: h }).length;
          report.push(`mobility@${side} ${name} h${h}: ${n}`);
          if (['gettingClose', 'finale'].includes(name) || h === 1 || deck.some((x) => x.heat === h)) expect(n, `${name} h${h}`).toBeGreaterThanOrEqual(name === 'motives0' || name === 'motives1' ? 2 : 3);
        }
      }
    }
    console.log(report.join('\n'));
  });
});

describe('scene-maker escalation re-filtering and the clapperboard', () => {
  /** A rolling scene at max heat 4 with a heat-4 escalation prompt on screen. */
  function rollingWithHotPrompt(seed: number): SceneState {
    let s = init(players, makeSettings({ mode: 'scene', sceneLength: 10 }, { heat: 4 }), seed, T0, 'online');
    s = must(must(must(must(s, 0, { t: 'lock' }), 0, { t: 'ackMotive' }), 1, { t: 'ackMotive' }), 0, { t: 'action' });
    for (let i = 0; i < 12; i++) {
      s = must(s, 0, { t: 'nextPrompt' });
      if (ESCALATION_BY_ID.get(s.escalationPrompt!)!.heat === 4) return s;
    }
    throw new Error('no heat-4 prompt drawn');
  }

  it('redraws the prompt already on screen when the scene heat is turned down', () => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      let s = rollingWithHotPrompt(seed);
      const hot = s.escalationPrompt!;
      s = must(s, 1, { t: 'heat', delta: -1 });
      s = must(s, 1, { t: 'heat', delta: -1 });
      expect(s.sceneHeat).toBe(2);
      expect(publicView(s).sceneHeat).toBe(2);
      expect(s.escalationPrompt).not.toBe(hot);
      if (s.escalationPrompt) {
        expect(ESCALATION_BY_ID.get(s.escalationPrompt)!.heat).toBeLessThanOrEqual(2);
        expect(escalationFits(s.escalationPrompt, sceneCouple(s))).toBe(true);
      }
      // Later draws, manual and timed, stay at or under the new heat.
      for (let i = 0; i < 6; i++) {
        s = must(s, 0, { t: 'nextPrompt' });
        expect(ESCALATION_BY_ID.get(s.escalationPrompt!)!.heat).toBeLessThanOrEqual(2);
      }
      const t = tick({ ...s, escalationStep: 0 }, T0 + 9 * 60_000);
      expect(t).not.toBeNull();
      expect(ESCALATION_BY_ID.get(t!.escalationPrompt!)!.heat).toBeLessThanOrEqual(2);
    }
  });

  it('re-filters a drawn prompt on the next tick when the settings change under it', () => {
    const s = rollingWithHotPrompt(11);
    const hot = ESCALATION_BY_ID.get(s.escalationPrompt!)!;
    // The couple's filters change mid-scene (heat lowered and the prompt's own tags or apart mode now excluded).
    const changed: SceneState = {
      ...s,
      settings: { ...s.settings, couple: { ...s.settings.couple, heat: 2, limits: [...new Set([...s.settings.couple.limits, ...(hot.tags ?? []).filter((t) => t !== 'roleplay')])] } },
    };
    expect(escalationFits(s.escalationPrompt!, sceneCouple(changed))).toBe(false);
    const t = tick(changed, T0 + 1000);
    expect(t).not.toBeNull();
    expect(t!.escalationPrompt).not.toBe(hot.id);
    if (t!.escalationPrompt) expect(escalationFits(t!.escalationPrompt, sceneCouple(t!))).toBe(true);
    expect(publicView(t!).sceneHeat).toBe(2);
    // Already fitting: nothing changes.
    expect(refilterEscalation(t!)).toBe(t!);
  });

  it('turning the heat down in the build phase respins reels that no longer fit, and motives are dealt at the new heat', () => {
    for (const seed of [21, 22, 23, 24, 25]) {
      let s = init(players, makeSettings({ mode: 'scene' }, { heat: 4 }), seed, T0, 'pass');
      s = must(s, 0, { t: 'heat', delta: -1 });
      s = must(s, 0, { t: 'heat', delta: -1 });
      s = must(s, 1, { t: 'heat', delta: -1 });
      expect(s.sceneHeat).toBe(1);
      expect(apply(s, 0, { t: 'heat', delta: -1 }, T0)).toBeNull();
      for (const k of REEL_KEYS) expect(REEL_BY_ID.get(s.reels![k])!.heat).toBe(1);
      s = must(s, 0, { t: 'lock' });
      expect(MOTIVE_BY_ID.get(s.motives![0])!.heat).toBe(1);
      expect(MOTIVE_BY_ID.get(s.motives![1])!.heat).toBe(1);
      expect(apply(s, 0, { t: 'heat', delta: 1 }, T0)).toBeNull(); // build, slate and scene only: not while pages are handed out
    }
  });

  it('caps the heat dial at the couple max and rejects it outside the scene', () => {
    let s = init(players, makeSettings({ mode: 'scene' }, { heat: 2 }), 5, T0, 'online');
    expect(apply(s, 0, { t: 'heat', delta: 1 }, T0)).toBeNull();
    s = must(s, 0, { t: 'lock' });
    expect(apply(s, 0, { t: 'heat', delta: -1 }, T0)).toBeNull();
    const d = init(players, makeSettings({ mode: 'datenight' }, { heat: 4 }), 5, T0, 'online');
    expect(apply(d, 0, { t: 'heat', delta: -1 }, T0)).toBeNull();
    expect(parseAction({ t: 'heat', delta: -1 })).toEqual({ t: 'heat', delta: -1 });
    expect(parseAction({ t: 'heat', delta: 2 })).toBeNull();
    expect(parseAction({ t: 'action' })).toEqual({ t: 'action' });
  });

  it('only the clapperboard starts the timer, and the slate keeps motives private', () => {
    let s = init(players, makeSettings({ mode: 'scene', sceneLength: 10 }, { heat: 3 }), 9, T0, 'online');
    s = must(must(must(s, 0, { t: 'lock' }), 0, { t: 'ackMotive' }), 1, { t: 'ackMotive' });
    expect(s.phase).toBe('slate');
    expect(apply(s, 0, { t: 'nextPrompt' }, T0)).toBeNull();
    const view = JSON.parse(JSON.stringify({ pub: publicView(s), priv: privateView(s, 1) }));
    expect(parseView(view)).toEqual(view);
    view.pub.motives = [s.motives![0], s.motives![1]];
    expect(parseView(view)).toBeNull();
    const rolled = must(s, 1, { t: 'action' }, T0 + 5000);
    expect(rolled.sceneStartedAt).toBe(T0 + 5000);
    expect(publicView(rolled).timer).toEqual({ n: 1, limitMs: 600_000 });
    expect(apply(rolled, 0, { t: 'action' }, T0)).toBeNull();
  });

  it('marks every shared step quiet so no turn banner fires', () => {
    let s = init(players, makeSettings({ mode: 'scene' }, { heat: 3 }), 9, T0, 'online');
    expect(summary(publicView(s)).quiet).toBe(true);
    s = must(s, 0, { t: 'lock' });
    expect(summary(publicView(s)).quiet).toBe(true);
    s = must(must(s, 0, { t: 'ackMotive' }), 1, { t: 'ackMotive' });
    expect(summary(publicView(s)).quiet).toBe(true);
    s = must(s, 0, { t: 'action' });
    expect(summary(publicView(s)).quiet).toBe(true);
    s = must(s, 0, { t: 'endScene' });
    expect(summary(publicView(s)).quiet).toBe(true);
    const p = init(players, makeSettings({ mode: 'scene' }, { heat: 3 }), 9, T0, 'pass');
    const pm = must(p, 0, { t: 'lock' });
    expect(summary(publicView(pm)).lingerMs).toBeGreaterThan(0);
    const d = init(players, makeSettings({ mode: 'datenight' }, { heat: 3 }), 9, T0, 'pass');
    expect(summary(publicView(d)).quiet).toBe(true);
  });
});
