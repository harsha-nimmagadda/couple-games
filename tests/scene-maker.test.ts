import { describe, expect, it } from 'vitest';
import {
  DEFAULT_COUPLE,
  eligible,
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
    expect(summary(publicView(done)).scores).toEqual(['Busted 😅', 'Nailed it ✨']);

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
