import { describe, expect, it } from 'vitest';
import {
  DEFAULT_COUPLE,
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
import { accessAllowed, dirAllowed, eligible, fill, NEEDS, type Card } from '../src/couple/content';
import { ACCESS_FLAGS, DIR_TAGS, isDirTag, type AccessFlag, parseCouple, type DirTag, type Pref } from '../src/couple/setup';
import { makeRng } from '../src/games/rng';
import type { PlayerInfo } from '../src/games/types';
import { jsonSize } from '../src/games/util';
import game from '../src/games/heat-dice';
import {
  ACTION_BY_ID,
  ACTION_FACES,
  formatDiceSentence,
  isValidCombo,
  rollDice,
  TIME_BY_ID,
  TIME_FACES,
  WHERE_BY_ID,
  WHERE_FACES,
} from '../src/games/heat-dice/dice';
import {
  apply,
  CHOICE_OPTIONS,
  diceKey,
  init,
  leave,
  parseAction,
  parseView,
  privateView,
  publicView,
  scheduledHeat,
  summary,
  TRAY_SIZE,
  type HeatDiceAction,
  type HeatDiceSettings,
  type HeatDiceState,
} from '../src/games/heat-dice/engine';
import { buildWheelWedges, WHEEL_BY_ID, WHEEL_CARDS, WHEEL_SIZE, wheelSecs } from '../src/games/heat-dice/wheel';
import { MatchRunner } from '../src/shell/runner';

const T0 = 1_000_000;
const players: PlayerInfo[] = [
  { seat: 0, name: 'Alex', kind: 'human' },
  { seat: 1, name: 'Sam', kind: 'human' },
];

function must(s: HeatDiceState, seat: number, a: HeatDiceAction, now = T0): HeatDiceState {
  const next = apply(s, seat, a, now);
  expect(next, `${JSON.stringify(a)} by ${seat} in ${s.phase}`).not.toBeNull();
  return next!;
}

function makeSettings(overrides: Partial<HeatDiceSettings> = {}, coupleOverrides: Partial<CoupleSetup> = {}): HeatDiceSettings {
  return {
    rounds: 20,
    ramp: true,
    mode: 'dice',
    ...overrides,
    couple: {
      ...DEFAULT_COUPLE,
      ...coupleOverrides,
    },
  };
}

describe('heat-dice content sanity', () => {
  it('has unique ids across all dice faces and wheel cards', () => {
    const allIds = [
      ...ACTION_FACES.map((f) => f.id),
      ...WHERE_FACES.map((f) => f.id),
      ...TIME_FACES.map((f) => f.id),
      ...WHEEL_CARDS.map((c) => c.id),
    ];
    expect(new Set(allIds).size).toBe(allIds.length);
  });

  it('has 6 time faces (10/20/30/45/60/90) and action/where faces across all heat levels', () => {
    expect(TIME_FACES.map((t) => t.secs)).toEqual([10, 20, 30, 45, 60, 90]);
    for (const h of [1, 2, 3, 4] as const) {
      expect(ACTION_FACES.filter((f) => f.heat === h && f.where !== 'apart').length).toBeGreaterThanOrEqual(16);
      expect(ACTION_FACES.filter((f) => f.heat === h && f.where !== 'together').length).toBeGreaterThanOrEqual(12);
      expect(WHERE_FACES.filter((f) => f.heat === h).length).toBeGreaterThanOrEqual(16);
    }
  });

  it('has enough default-couple (no limits, no props) faces and wheel cards at every exact heat', () => {
    for (const h of [1, 2, 3, 4] as const) {
      for (const apart of [false, true]) {
        for (const actor of [0, 1] as const) {
          const couple: CoupleSetup = { ...DEFAULT_COUPLE, heat: h, apart };
          const at = { heat: h, minHeat: h } as const;
          const tag = `heat ${h} apart=${apart} actor=${actor}`;
          expect(eligible(ACTION_FACES, couple, actor, at).length, `actions ${tag}`).toBeGreaterThanOrEqual(apart ? 12 : 16);
          expect(eligible(WHERE_FACES, couple, actor, at).length, `wheres ${tag}`).toBeGreaterThanOrEqual(apart ? 12 : 16);
          expect(eligible(WHEEL_CARDS, couple, actor, at).length, `wheel ${tag}`).toBeGreaterThanOrEqual(apart ? 25 : 40);
          // Time die: each heat can roll at least 3 durations (heat 4 prefers the longer ones).
          const times = eligible(TIME_FACES, couple, actor, { heat: h, minHeat: h >= 4 ? 2 : 1 });
          expect(times.length, `times ${tag}`).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });

  it('yields plenty of valid action+where combos at every exact heat', () => {
    for (const h of [1, 2, 3, 4] as const) {
      for (const apart of [false, true]) {
        for (const actor of [0, 1] as const) {
          const couple: CoupleSetup = { ...DEFAULT_COUPLE, heat: 4, apart };
          const actions = ACTION_FACES.filter((f) => f.heat === h);
          const wheres = WHERE_FACES.filter((f) => f.heat === h);
          let combos = 0;
          for (const act of actions) {
            for (const wh of wheres) {
              if (TIME_FACES.some((tm) => isValidCombo(act, wh, tm, couple, actor))) combos++;
            }
          }
          expect(combos, `combos heat ${h} apart=${apart} actor=${actor}`).toBeGreaterThanOrEqual(apart ? 60 : 120);
        }
      }
    }
  });

  it('has at least 40 together and 25 apart wheel cards per heat level', () => {
    for (const h of [1, 2, 3, 4] as const) {
      const cards = WHEEL_CARDS.filter((c) => c.heat === h);
      expect(cards.filter((c) => c.where !== 'apart').length).toBeGreaterThanOrEqual(40);
      expect(cards.filter((c) => c.where === 'apart').length).toBeGreaterThanOrEqual(25);
    }
  });

  it('uses only known template tokens and enforces body constraints for clit tokens', () => {
    const known = new Set<string>(TOKENS);
    const checkTokens = (id: string, text: string, body?: { a?: Body; b?: Body }, allowComboTokens = false) => {
      for (const m of text.matchAll(/\{([^}]+)\}/g)) {
        const tok = m[1]!;
        if (allowComboTokens && (tok === 'where' || tok === 'secs')) continue;
        expect(known.has(tok), `Unknown token {${tok}} in ${id}`).toBe(true);
        if (tok === 'a:clit') expect(body?.a, `${id} uses {a:clit} without body.a === 'vulva'`).toBe('vulva');
        if (tok === 'b:clit') expect(body?.b, `${id} uses {b:clit} without body.b === 'vulva'`).toBe('vulva');
      }
    };

    for (const f of ACTION_FACES) {
      checkTokens(f.id, f.template, f.body, true);
      expect(f.label.trim().length).toBeGreaterThan(0);
    }
    for (const f of WHERE_FACES) {
      checkTokens(f.id, f.label, f.body);
      checkTokens(f.id, f.phraseTogether, f.body);
      checkTokens(f.id, f.phraseApart, f.body);
    }
    for (const c of WHEEL_CARDS) {
      checkTokens(c.id, c.label, c.body);
      checkTokens(c.id, c.text, c.body);
      expect(c.text.trim().length).toBeGreaterThan(10);
    }
  });

  it('formats every valid combo without leftover template braces', () => {
    const couple: CoupleSetup = {
      ...DEFAULT_COUPLE,
      heat: 4,
      props: PROPS.map((p) => p.id),
    };
    for (const apart of [false, true]) {
      const c = { ...couple, apart };
      for (const actor of [0, 1] as const) {
        for (const act of ACTION_FACES) {
          for (const wh of WHERE_FACES) {
            for (const tm of TIME_FACES) {
              if (!isValidCombo(act, wh, tm, c, actor)) continue;
              const sentence = formatDiceSentence(act, wh, tm, c, actor);
              expect(sentence, `${act.id} + ${wh.id} + ${tm.id}`).not.toMatch(/[{}]/);
              expect(sentence.length).toBeGreaterThan(15);
            }
          }
        }
      }
    }
  });
});

describe('heat-dice combo validation and apart mapping', () => {
  it('blocks incompatible action + where + time + limit pairs', () => {
    const lick = ACTION_BY_ID.get('act-lick')!;
    const feet = WHERE_BY_ID.get('wh-feet')!;
    const lips = WHERE_BY_ID.get('wh-lips')!;
    const spank = ACTION_BY_ID.get('act-spank')!;
    const massage = ACTION_BY_ID.get('act-massage')!;
    const bum = WHERE_BY_ID.get('wh-bum')!;
    const t20 = TIME_BY_ID.get('tm-20')!;
    const t90 = TIME_BY_ID.get('tm-90')!;

    const base: CoupleSetup = { ...DEFAULT_COUPLE, heat: 4, apart: false, limits: [] };
    expect(isValidCombo(lick, feet, t20, base, 0)).toBe(true);
    expect(isValidCombo(lick, feet, t20, { ...base, limits: ['oral'] }, 0)).toBe(false);
    expect(isValidCombo(lick, feet, t20, { ...base, apart: true }, 0)).toBe(false);

    expect(isValidCombo(spank, lips, t20, base, 0)).toBe(false);
    expect(isValidCombo(massage, lips, t20, base, 0)).toBe(false);
    expect(isValidCombo(spank, bum, t20, base, 0)).toBe(true);
    expect(isValidCombo(spank, bum, t90, base, 0)).toBe(false);
  });

  it('uses remote apart actions and actor-own body parts when apart is true', () => {
    // Actor 0 has penis, Actor 1 has vulva
    const couple: CoupleSetup = {
      ...DEFAULT_COUPLE,
      partners: [
        { name: 'Alex', body: 'penis', pronoun: 'he' },
        { name: 'Sam', body: 'vulva', pronoun: 'she' },
      ],
      heat: 4,
      apart: true,
      words: 'tasteful',
    };
    let s = init(players, makeSettings({ ramp: false }, couple), 101, T0);

    for (let i = 0; i < 16; i++) {
      const actor = s.actor;
      s = must(s, actor, { t: 'roll' });
      const d = s.dice!;
      const act = ACTION_BY_ID.get(d.actionId)!;
      const wh = WHERE_BY_ID.get(d.whereId)!;
      const tm = TIME_BY_ID.get(d.timeId)!;

      expect(act.where).toBe('apart');
      expect(wh.where).not.toBe('together');
      if (wh.body?.a) expect(wh.body.a).toBe(couple.partners[actor].body);
      expect(wh.body?.b).toBeUndefined();

      const sentence = formatDiceSentence(act, wh, tm, couple, actor);
      expect(sentence).toContain('your ');
      expect(sentence).not.toMatch(/[{}]/);
      if (actor === 0) {
        expect(sentence).not.toContain('vulva');
        expect(sentence).not.toContain('clit');
      } else {
        expect(sentence).not.toContain('penis');
      }

      s = must(s, actor, { t: 'done' });
    }
  });
});

describe('heat-dice rules, turns, and determinism', () => {
  it('alternates turns, ramps heat, and finishes after configured rounds', () => {
    let s = init(players, makeSettings({ rounds: 10, ramp: true, mode: 'dice' }, { heat: 4 }), 12, T0);
    expect(scheduledHeat(1, 20, 4, true)).toBe(1);
    expect(scheduledHeat(20, 20, 4, true)).toBe(4);
    expect(scheduledHeat(1, 20, 4, false)).toBe(4);

    for (let r = 1; r <= 10; r++) {
      expect(s.round).toBe(r);
      expect(s.actor).toBe((r - 1) % 2);
      expect(s.phase).toBe('ready');
      s = must(s, s.actor, { t: 'roll' });
      expect(s.phase).toBe('result');
      expect(s.dice).not.toBeNull();
      s = must(s, s.actor === 0 ? 1 : 0, { t: 'done' });
    }

    expect(s.phase).toBe('over');
    expect(s.endReason).toBe('rounds');
    expect(s.completed).toEqual([5, 5]);
  });

  it('produces identical deterministic results for the same seed and actions', () => {
    for (const mode of ['dice', 'wheel'] as const) {
      const settings = makeSettings({ rounds: 10, mode }, { heat: 4, props: ['blindfold', 'oil'] });
      let a = init(players, settings, 777, T0);
      let b = init(players, settings, 777, T0);
      for (let i = 0; i < 6; i++) {
        a = must(a, a.actor, { t: 'roll' });
        b = must(b, b.actor, { t: 'roll' });
        expect(publicView(a)).toEqual(publicView(b));
        a = must(a, a.actor, { t: 'done' });
        b = must(b, b.actor, { t: 'done' });
        expect(publicView(a)).toEqual(publicView(b));
      }
    }
  });

  it('skipping awards Partner\'s choice token and heat nudges clamp cleanly', () => {
    let s = init(players, makeSettings({ rounds: 10, mode: 'wheel' }, { heat: 3 }), 3, T0);
    expect(s.heat).toBe(1);
    expect(s.wheelWedges).toHaveLength(WHEEL_SIZE);

    expect(apply(s, 0, { t: 'heat', delta: -1 }, T0)).toBeNull();
    s = must(s, 1, { t: 'heat', delta: 1 });
    expect(s.heat).toBe(2);
    s = must(s, 0, { t: 'heat', delta: 1 });
    expect(s.heat).toBe(3);
    expect(apply(s, 1, { t: 'heat', delta: 1 }, T0)).toBeNull();

    s = must(s, 0, { t: 'roll' });
    expect(apply(s, 1, { t: 'skip' }, T0)).toBeNull();
    s = must(s, 0, { t: 'skip' });
    expect(s.forfeits).toEqual([0, 1]);
    expect(s.skipped).toEqual([1, 0]);
    expect(s.round).toBe(2);
    expect(s.actor).toBe(1);
    expect(summary(publicView(s)).scores).toEqual(['0', '1 🎟️']);
  });

  it('rejects illegal actions and supports endless end + leave()', () => {
    const s = init(players, makeSettings({ rounds: 'endless' }, { heat: 2 }), 9, T0);
    expect(apply(s, 1, { t: 'roll' }, T0)).toBeNull();
    expect(apply(s, 0, { t: 'done' }, T0)).toBeNull();
    expect(apply(s, 0, { t: 'skip' }, T0)).toBeNull();
    expect(apply(s, 2, { t: 'roll' }, T0)).toBeNull();

    const rolled = must(s, 0, { t: 'roll' });
    expect(apply(rolled, 0, { t: 'roll' }, T0)).toBeNull();

    const ended = must(rolled, 1, { t: 'end' });
    expect(ended.phase).toBe('over');
    expect(ended.endReason).toBe('ended');
    expect(apply(ended, 0, { t: 'heat', delta: 1 }, T0)).toBeNull();

    const left = leave(rolled, 1, T0)!;
    expect(left.phase).toBe('over');
    expect(left.endReason).toBe('left');
    expect(left.gone).toEqual([false, true]);
  });

  it('still produces valid turns when all limits are active and no props exist', () => {
    const allLimits = LIMITS.map((l) => l.id);
    for (const apart of [false, true]) {
      for (const mode of ['dice', 'wheel'] as const) {
        let s = init(
          players,
          makeSettings({ rounds: 10, ramp: false, mode }, { heat: 4, limits: allLimits, props: [], apart }),
          42,
          T0,
        );
        for (let i = 0; i < 6; i++) {
          s = must(s, s.actor, { t: 'roll' });
          expect(s.phase).toBe('result');
          s = must(s, s.actor, { t: 'done' });
        }
      }
    }
  });

  it('never violates filters or combo compatibility over 240 random seeds', () => {
    const allLimits = LIMITS.map((l) => l.id);
    const allProps = PROPS.map((p) => p.id);
    const bodies: Body[] = ['penis', 'vulva'];
    const pronouns: Pronoun[] = ['he', 'she', 'they'];

    for (let seed = 1; seed <= 240; seed++) {
      const r = makeRng(seed * 997);
      const limits: LimitTag[] = allLimits.filter(() => r.int(3) === 0);
      const props: PropTag[] = allProps.filter(() => r.int(2) === 0);
      const maxHeat = (1 + r.int(4)) as Heat;
      const apart = r.int(2) === 0;
      const mode = seed % 2 === 0 ? 'dice' : 'wheel';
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

      let s = init(players, makeSettings({ rounds: 10, ramp: r.int(2) === 0, mode }, couple), seed, T0);
      const limitSet = new Set(limits);
      const propSet = new Set(props);
      let steps = 0;

      while (s.phase !== 'over' && steps++ < 20) {
        const actor = s.actor;
        s = must(s, actor, { t: 'roll' });
        if (s.phase === 'over') break;

        if (mode === 'dice') {
          const d = s.dice!;
          const act = ACTION_BY_ID.get(d.actionId)!;
          const wh = WHERE_BY_ID.get(d.whereId)!;
          const tm = TIME_BY_ID.get(d.timeId)!;
          expect(isValidCombo(act, wh, tm, couple, actor)).toBe(true);
          for (const card of [act, wh, tm]) {
            expect(card.heat).toBeLessThanOrEqual(maxHeat);
            for (const tag of card.tags ?? []) expect(limitSet.has(tag)).toBe(false);
            for (const prop of card.props ?? []) expect(propSet.has(prop)).toBe(true);
            if (apart) expect(card.where).not.toBe('together');
            else expect(card.where).not.toBe('apart');
            if (card.body?.a) expect(card.body.a).toBe(couple.partners[actor].body);
            if (card.body?.b) expect(card.body.b).toBe(couple.partners[actor === 0 ? 1 : 0].body);
          }
          expect(formatDiceSentence(act, wh, tm, couple, actor)).not.toMatch(/[{}]/);
        } else {
          const wp = s.wheelPick!;
          expect(s.wheelWedges).toHaveLength(WHEEL_SIZE);
          expect(s.wheelWedges![wp.index]).toBe(wp.id);
          for (const wid of s.wheelWedges!) {
            const wc = WHEEL_BY_ID.get(wid)!;
            expect(wc.heat).toBeLessThanOrEqual(maxHeat);
            for (const tag of wc.tags ?? []) expect(limitSet.has(tag)).toBe(false);
            for (const prop of wc.props ?? []) expect(propSet.has(prop)).toBe(true);
            if (apart) expect(wc.where).not.toBe('together');
            else expect(wc.where).not.toBe('apart');
            if (wc.body?.a) expect(wc.body.a).toBe(couple.partners[actor].body);
            if (wc.body?.b) expect(wc.body.b).toBe(couple.partners[actor === 0 ? 1 : 0].body);
          }
          const pickedCard = WHEEL_BY_ID.get(wp.id)!;
          expect(fill(pickedCard.text, couple, actor)).not.toMatch(/[{}]/);
        }

        s = must(s, actor, r.int(6) === 0 ? { t: 'skip' } : { t: 'done' });
      }
    }
  });
});

describe('heat-dice views, parsing, and runner', () => {
  it('parseAction and parseView accept valid payloads and reject malformed ones', () => {
    expect(parseAction({ t: 'roll' })).toEqual({ t: 'roll' });
    expect(parseAction({ t: 'heat', delta: -1 })).toEqual({ t: 'heat', delta: -1 });
    for (const bad of [null, 'roll', {}, { t: 'heat', delta: 2 }, { t: 'unknown' }]) {
      expect(parseAction(bad)).toBeNull();
    }

    for (const mode of ['dice', 'wheel'] as const) {
      let s = init(players, makeSettings({ mode }), 1, T0);
      s = must(s, 0, { t: 'roll' });
      const good = JSON.parse(JSON.stringify({ pub: publicView(s), priv: privateView(init(players, makeSettings(), 1, T0), 0) }));
      expect(parseView(good)).toEqual(good);
      expect(jsonSize(good.pub)).toBeLessThanOrEqual(24 * 1024);

      const reject = (mutate: (v: any) => void) => {
        const v = structuredClone(good);
        mutate(v);
        expect(parseView(v)).toBeNull();
      };
      reject((v) => (v.pub.phase = 'bogus'));
      reject((v) => (v.pub.actor = 2));
      reject((v) => (v.pub.heat = 9));
      reject((v) => (v.pub.forfeits = [0]));
      reject((v) => (v.priv = { secret: 1 }));
      if (mode === 'dice') {
        reject((v) => (v.pub.dice.actionId = 'nonexistent-action'));
        reject((v) => (v.pub.dice.whereId = 'nonexistent-where'));
        reject((v) => (v.pub.dice.timeId = 'nonexistent-time'));
      } else {
        reject((v) => (v.pub.wheelWedges = v.pub.wheelWedges.slice(0, 5)));
        reject((v) => (v.pub.wheelPick.index = 99));
        reject((v) => (v.pub.wheelPick.id = 'nonexistent-wheel'));
      }
    }
    expect(parseView(null)).toBeNull();
  });

  it('plays full matches through MatchRunner in pass/online and dice/wheel modes', () => {
    for (const mode of ['pass', 'online'] as const) {
      for (const gameMode of ['dice', 'wheel'] as const) {
        const settings = makeSettings({ rounds: 10, ramp: true, mode: gameMode }, { heat: 4 });
        const r = new MatchRunner(game, players, settings, { manual: true, now: () => T0, seed: 42, mode });
        let guard = 0;
        while (!r.over && guard++ < 100) {
          const pub = r.view(null).pub as ReturnType<typeof publicView>;
          expect(parseView(JSON.parse(JSON.stringify(r.view(0))))).not.toBeNull();
          if (pub.phase === 'ready') {
            expect(r.submit(pub.actor, { t: 'roll' })).toBe(true);
          } else if (pub.phase === 'result') {
            expect(r.submit(pub.actor, guard % 5 === 0 ? { t: 'skip' } : { t: 'done' })).toBe(true);
          }
        }
        expect(r.over).toBe(true);
        const sum = r.summary();
        expect(sum.outcome).not.toBeNull();
        expect(sum.outcome!.winners).toEqual([0, 1]);
        r.stop();
      }
    }
  });

  it('game definition flags match spec', () => {
    expect(game.id).toBe('heat-dice');
    expect(game.order).toBe(20);
    expect(game.minPlayers).toBe(2);
    expect(game.maxPlayers).toBe(2);
    expect(game.passAndPlay).toBe(true);
    expect(game.hiddenInfo).toBe(false);
    expect(game.settings.parse({ rounds: 99, ramp: 'nope', mode: 'bogus', couple: null })).toEqual(game.settings.defaults);
  });
});

describe('heat dice give/receive direction', () => {
  const ALL_CARDS: Card[] = [...ACTION_FACES, ...WHERE_FACES, ...WHEEL_CARDS];
  const VALID = ['ab', 'ba', 'mutual', 'talk'];

  it('every directional tag has an explicit valid dir', () => {
    for (const c of ALL_CARDS) {
      for (const t of c.tags ?? []) {
        if (!isDirTag(t)) continue;
        expect(VALID, `${c.id} ${t}`).toContain(c.dir?.[t]);
      }
      for (const k of Object.keys(c.dir ?? {})) expect(c.tags, `${c.id} dir ${k} without tag`).toContain(k);
    }
  });

  const coupleWith = (prefs: [Partial<Record<DirTag, Pref>>, Partial<Record<DirTag, Pref>>], apart: boolean, heat: Heat = 4): CoupleSetup =>
    parseCouple({
      ...DEFAULT_COUPLE,
      heat,
      apart,
      partners: [
        { ...DEFAULT_COUPLE.partners[0], prefs: prefs[0] },
        { ...DEFAULT_COUPLE.partners[1], prefs: prefs[1] },
      ],
    });

  const passes = (c: Card, couple: CoupleSetup, actor: 0 | 1): boolean => {
    const a = couple.partners[actor];
    const b = couple.partners[actor === 0 ? 1 : 0];
    return (c.tags ?? []).every((t) => !isDirTag(t) || dirAllowed(t, c.dir?.[t] ?? 'ab', a, b));
  };

  it('dice and wheel draws respect give/receive for the real actor', () => {
    const prefSets = (t: DirTag, actor: 0 | 1): [Partial<Record<DirTag, Pref>>, Partial<Record<DirTag, Pref>>][] => {
      const o = actor === 0 ? 1 : 0;
      const mk = (pa: Pref, pb: Pref) => {
        const out: [Partial<Record<DirTag, Pref>>, Partial<Record<DirTag, Pref>>] = [{}, {}];
        out[actor] = { [t]: pa };
        out[o] = { [t]: pb };
        return out;
      };
      return [mk('give', 'receive'), mk('receive', 'give'), mk('none', 'both'), mk('both', 'none')];
    };
    for (const t of DIR_TAGS) {
      for (const actor of [0, 1] as const) {
        for (const prefs of prefSets(t, actor)) {
          for (const apart of [false, true]) {
            const couple = coupleWith(prefs, apart);
            for (const c of eligible(ACTION_FACES, couple, actor)) expect(passes(c, couple, actor), `${c.id} ${t}`).toBe(true);
            for (const c of eligible(WHERE_FACES, couple, actor)) expect(passes(c, couple, actor), `${c.id} ${t}`).toBe(true);
            for (let seed = 1; seed <= 25; seed++) {
              const rng = makeRng(seed * 31 + actor);
              const r = rollDice(rng, couple, actor, (1 + (seed % 4)) as Heat);
              if (r) {
                expect(passes(r.action, couple, actor), `${r.action.id} ${t}`).toBe(true);
                expect(passes(r.where, couple, actor), `${r.where.id} ${t}`).toBe(true);
                expect(isValidCombo(r.action, r.where, r.time, couple, actor)).toBe(true);
              }
              const w = buildWheelWedges(makeRng(seed * 17 + actor), couple, actor, (1 + (seed % 4)) as Heat, []);
              for (const c of w) expect(passes(c, couple, actor), `${c.id} ${t}`).toBe(true);
            }
          }
        }
      }
    }
  });

  it('combined combos respect oral give for mouth actions below the waist', () => {
    const couple = coupleWith([{ oral: 'receive' }, { oral: 'receive' }], false);
    for (const act of ACTION_FACES) {
      for (const wh of WHERE_FACES) {
        if (act.mouth && wh.belowWaist) expect(isValidCombo(act, wh, TIME_FACES[0]!, couple, 0)).toBe(false);
      }
    }
  });
});

describe('heat dice physical access', () => {
  const ALL_FACES: Card[] = [...ACTION_FACES, ...WHERE_FACES, ...TIME_FACES, ...WHEEL_CARDS];
  const accessCouple = (flags: [AccessFlag[], AccessFlag[]], apart: boolean, heat: Heat = 4): CoupleSetup => ({
    ...DEFAULT_COUPLE,
    heat,
    apart,
    props: PROPS.map((p) => p.id),
    partners: [
      { ...DEFAULT_COUPLE.partners[0], access: flags[0] },
      { ...DEFAULT_COUPLE.partners[1], access: flags[1] },
    ],
  });

  it('(a) every needs and forAccess value is valid', () => {
    for (const c of ALL_FACES) {
      for (const role of ['a', 'b'] as const) {
        for (const n of c.needs?.[role] ?? []) expect(NEEDS, `${c.id} needs ${n}`).toContain(n);
        const f = c.forAccess?.[role];
        if (f) expect(ACCESS_FLAGS, `${c.id} forAccess ${f}`).toContain(f);
      }
    }
  });

  it('has at least 40 new access-specific items spread across heats', () => {
    const items = ALL_FACES.filter((c) => c.forAccess);
    expect(items.length).toBeGreaterThanOrEqual(40);
    for (const f of ACCESS_FLAGS) expect(items.filter((c) => c.forAccess?.a === f || c.forAccess?.b === f).length, f).toBeGreaterThan(5);
    for (const h of [1, 2, 3, 4]) expect(items.filter((c) => c.heat === h).length, `heat ${h}`).toBeGreaterThan(5);
  });

  it('(b) no drawn item violates accessAllowed for the real actor, for every flag on every seat', () => {
    for (const flag of ACCESS_FLAGS) {
      for (const seat of [0, 1] as const) {
        for (const apart of [false, true]) {
          const flags: [AccessFlag[], AccessFlag[]] = [[], []];
          flags[seat] = [flag];
          const couple = accessCouple(flags, apart);
          for (const actor of [0, 1] as const) {
            for (let seed = 1; seed <= 40; seed++) {
              const heat = (1 + (seed % 4)) as Heat;
              const r = rollDice(makeRng(seed * 13 + actor), couple, actor, heat);
              if (r) {
                for (const c of [r.action, r.where, r.time]) expect(accessAllowed(c, couple, actor), `${c.id} ${flag}`).toBe(true);
                expect(isValidCombo(r.action, r.where, r.time, couple, actor)).toBe(true);
              }
              for (const c of buildWheelWedges(makeRng(seed * 7 + actor), couple, actor, heat, [])) {
                expect(accessAllowed(c, couple, actor), `${c.id} ${flag}`).toBe(true);
              }
            }
          }
          // full simulated matches
          for (const mode of ['dice', 'wheel'] as const) {
            let s = init(players, makeSettings({ rounds: 10, ramp: true, mode }, couple), 99 + seat, T0);
            let guard = 0;
            while (s.phase !== 'over' && guard++ < 60) {
              const actor = s.actor;
              s = must(s, actor, { t: 'roll' });
              if (s.phase === 'over') break;
              if (mode === 'dice') {
                for (const c of [ACTION_BY_ID.get(s.dice!.actionId)!, WHERE_BY_ID.get(s.dice!.whereId)!, TIME_BY_ID.get(s.dice!.timeId)!]) {
                  expect(accessAllowed(c, couple, actor), `${c.id} ${flag}`).toBe(true);
                }
              } else {
                expect(accessAllowed(WHEEL_BY_ID.get(s.wheelPick!.id)!, couple, actor), `${s.wheelPick!.id} ${flag}`).toBe(true);
              }
              s = must(s, actor, { t: 'done' });
            }
          }
        }
      }
    }
  });

  it('(c) forAccess items hide without the flag and appear with it', () => {
    for (const flag of ACCESS_FLAGS) {
      for (const role of ['a', 'b'] as const) {
        const items = ALL_FACES.filter((c) => c.forAccess?.[role] === flag);
        expect(items.length, `${role}:${flag}`).toBeGreaterThan(0);
        for (const apart of [false, true]) {
          for (const actor of [0, 1] as const) {
            const seat = role === 'a' ? actor : ((actor === 0 ? 1 : 0) as 0 | 1);
            const none = accessCouple([[], []], apart);
            const withFlag = accessCouple(seat === 0 ? [[flag], []] : [[], [flag]], apart);
            for (const c of items) expect(eligible([c], none, actor).length, `${c.id} without`).toBe(0);
            const shown = eligible(items, withFlag, actor);
            // each (flag, role) has items for both modes at some heat
            if (!apart && actor === 0) expect(eligible(items, withFlag, actor).length, `${role}:${flag} together`).toBeGreaterThan(0);
            for (const c of shown) expect(accessAllowed(c, withFlag, actor)).toBe(true);
          }
        }
      }
    }
  });

  it('(d) mobility on one partner leaves healthy pools at every heat', () => {
    const counts: string[] = [];
    for (const seat of [0, 1] as const) {
      for (const apart of [false, true]) {
        for (const heat of [1, 2, 3, 4] as Heat[]) {
          const flags: [AccessFlag[], AccessFlag[]] = [[], []];
          flags[seat] = ['mobility'];
          const couple = accessCouple(flags, apart, heat);
          for (const actor of [0, 1] as const) {
            const acts = eligible(ACTION_FACES, couple, actor, { heat, minHeat: heat }).length;
            const whs = eligible(WHERE_FACES, couple, actor, { heat }).length;
            const wheel = eligible(WHEEL_CARDS, couple, actor, { heat, minHeat: heat }).length;
            counts.push(`mobility=seat${seat} ${apart ? 'apart' : 'together'} heat${heat} actor${actor}: actions=${acts} wheres=${whs} wheel=${wheel}`);
            expect(acts, counts[counts.length - 1]).toBeGreaterThanOrEqual(5);
            expect(whs).toBeGreaterThanOrEqual(5);
            expect(wheel, counts[counts.length - 1]).toBeGreaterThanOrEqual(12);
            expect(buildWheelWedges(makeRng(5), couple, actor, heat, [])).toHaveLength(WHEEL_SIZE);
            expect(rollDice(makeRng(5), couple, actor, heat)).not.toBeNull();
          }
        }
      }
    }
    if (process.env.ACCESS_COUNTS) console.log(counts.join('\n'));
  });

  it('shortens timers for low stamina', () => {
    const couple = accessCouple([['stamina'], []], false, 4);
    const base = accessCouple([[], []], false, 4);
    let s = init(players, makeSettings({ mode: 'wheel' }, couple), 4, T0);
    s = must(s, s.actor, { t: 'roll' });
    const card = WHEEL_BY_ID.get(s.wheelPick!.id)!;
    if (card.secs) expect(s.wheelPick!.secs).toBeLessThanOrEqual(45);
    expect(wheelSecs(card, base)).toBe(card.secs ?? null);
    expect(TIME_BY_ID.get('tm-90')!.needs?.a).toContain('long');
  });
});

describe("heat-dice Partner's choice tokens", () => {
  /** Seat 0 rolls and skips so seat 1 holds a token; seat 1 then rolls, so seat 0 may spend... seat 1 holds it. */
  function withToken(gameMode: 'dice' | 'wheel' = 'dice', mode: 'online' | 'pass' = 'online', couple: Partial<CoupleSetup> = {}, overrides: Partial<HeatDiceSettings> = {}) {
    let s = init(players, makeSettings({ mode: gameMode, ...overrides }, couple), 7, T0, mode);
    s = must(s, 0, { t: 'roll' });
    s = must(s, 0, { t: 'skip' }); // seat 1 earns a token; seat 1's turn
    expect(s.forfeits).toEqual([0, 1]);
    s = must(s, 1, { t: 'roll' });
    s = must(s, 0, { t: 'done' }); // seat 0's turn again, seat 1 holds the token
    expect(s.actor).toBe(0);
    s = must(s, 0, { t: 'roll' });
    expect(s.phase).toBe('result');
    return s;
  }

  for (const gm of ['dice', 'wheel'] as const) {
    it(`${gm}: the partner spends a token after the roll and picks one of 3 alternatives`, () => {
      let s = withToken(gm);
      const before = JSON.stringify(s.dice ?? s.wheelPick);
      expect(apply(s, 0, { t: 'spend' }, T0)).toBeNull(); // not on your own turn
      const spent = must(s, 1, { t: 'spend' });
      expect(spent.phase).toBe('choosing');
      expect(spent.forfeits).toEqual([0, 0]);
      expect(spent.options).toHaveLength(CHOICE_OPTIONS);
      expect(new Set(spent.options).size).toBe(CHOICE_OPTIONS);
      expect(apply(spent, 0, { t: 'done' }, T0)).toBeNull();
      expect(apply(spent, 0, { t: 'skip' }, T0)).toBeNull();
      expect(apply(spent, 1, { t: 'spend' }, T0)).toBeNull();
      expect(apply(spent, 0, { t: 'pickFor', id: spent.options[0]! }, T0)).toBeNull(); // only chooser
      expect(apply(spent, 1, { t: 'pickFor', id: 'nope' }, T0)).toBeNull();
      const id = spent.options[1]!;
      s = must(spent, 1, { t: 'pickFor', id });
      expect(s.phase).toBe('result');
      expect(s.chooser).toBeNull();
      expect(JSON.stringify(s.dice ?? s.wheelPick)).not.toBe(before);
      expect((s.dice ?? s.wheelPick)!.chosenBy).toBe(1);
      expect(s.timerN).toBeGreaterThan(spent.timerN - 1);
      expect(apply(s, 1, { t: 'spend' }, T0)).toBeNull(); // no second spend on one card
      if (gm === 'wheel') expect(s.wheelWedges![s.wheelPick!.index]).toBe(id);
      expect(parseView(JSON.parse(JSON.stringify({ pub: publicView(s), priv: null })))).not.toBeNull();
    });
  }

  it('cannot spend without a token, before rolling, or after the card is done', () => {
    let s = init(players, makeSettings(), 3, T0);
    s = must(s, 0, { t: 'roll' });
    expect(apply(s, 1, { t: 'spend' }, T0)).toBeNull(); // no token
    const t = withToken();
    const finished = must(t, 0, { t: 'done' }); // card finished: seat 1's turn, seat 1 cannot spend on own turn
    expect(apply(finished, 1, { t: 'spend' }, T0)).toBeNull();
    expect(finished.phase).toBe('ready');
    expect(apply(finished, 0, { t: 'spend' }, T0)).toBeNull(); // not rolled yet / no token
  });

  it('skipping a chosen card gives the token back', () => {
    let s = must(withToken(), 1, { t: 'spend' });
    s = must(s, 1, { t: 'pickFor', id: s.options[0]! });
    s = must(s, 0, { t: 'skip' });
    expect(s.forfeits).toEqual([0, 1]);
  });

  it('online the options are private to the chooser; on one phone they are public', () => {
    for (const gm of ['dice', 'wheel'] as const) {
      const on = must(withToken(gm, 'online'), 1, { t: 'spend' });
      expect(publicView(on).options).toBeNull();
      expect(publicView(on).chooser).toBe(1);
      expect(privateView(on, 1)).toEqual({ options: on.options });
      expect(privateView(on, 0)).toBeNull();
      const actorJson = JSON.stringify({ pub: publicView(on), priv: privateView(on, 0) });
      for (const id of on.options) expect(actorJson).not.toContain(id);
      const view = JSON.parse(JSON.stringify({ pub: publicView(on), priv: privateView(on, 1) }));
      expect(parseView(view)).toEqual(view);
      expect(summary(publicView(on)).toAct).toEqual([1]);

      const pass = must(withToken(gm, 'pass'), 1, { t: 'spend' });
      expect(publicView(pass).options).toEqual(pass.options);
      expect(privateView(pass, 1)).toBeNull();
      const pv = JSON.parse(JSON.stringify({ pub: publicView(pass), priv: null }));
      expect(parseView(pv)).toEqual(pv);
    }
  });

  it('offered options respect the actor filters and re-deal on a heat change', () => {
    const couple = parseCouple({
      heat: 4,
      partners: [
        { name: 'A', body: 'vulva', access: ['mobility'], feel: { genitals: 'none' } },
        { name: 'B', body: 'penis', prefs: { oral: 'none' } },
      ],
    });
    for (const gm of ['dice', 'wheel'] as const) {
      for (let seed = 1; seed <= 15; seed++) {
        let s = init(players, makeSettings({ ramp: false, mode: gm }, couple), seed, T0);
        s = must(s, 0, { t: 'roll' });
        s = must(s, 0, { t: 'skip' });
        s = must(s, 1, { t: 'roll' });
        s = must(s, 0, { t: 'done' });
        s = must(s, 0, { t: 'roll' });
        s = must(s, 1, { t: 'spend' });
        const check = (st: HeatDiceState) => {
          for (const id of st.options) {
            if (gm === 'wheel') {
              const c = WHEEL_BY_ID.get(id)!;
              expect(eligible([c], couple, 0, { heat: st.heat }), id).toHaveLength(1);
            } else {
              const [a, w, t] = id.split('|');
              expect(isValidCombo(ACTION_BY_ID.get(a!)!, WHERE_BY_ID.get(w!)!, TIME_BY_ID.get(t!)!, couple, 0), id).toBe(true);
              expect(Math.max(ACTION_BY_ID.get(a!)!.heat, WHERE_BY_ID.get(w!)!.heat, TIME_BY_ID.get(t!)!.heat)).toBeLessThanOrEqual(4);
            }
          }
        };
        expect(s.options.length).toBeGreaterThan(0);
        check(s);
        const cooler = apply(s, 0, { t: 'heat', delta: -1 }, T0)!;
        expect(cooler.phase).toBe('choosing');
        expect(cooler.heat).toBe(3);
        check(cooler);
        if (gm === 'wheel') for (const id of cooler.options) expect(WHEEL_BY_ID.get(id)!.heat).toBeLessThanOrEqual(3);
      }
    }
  });

  it('dice options never repeat the current roll', () => {
    const s = must(withToken('dice'), 1, { t: 'spend' });
    const cur = `${s.dice!.actionId}|${s.dice!.whereId}`;
    for (const id of s.options) expect(id.startsWith(cur + '|')).toBe(false);
    expect(diceKey('a', 'b', 'c')).toBe('a|b|c');
  });

  it('rejects malformed token actions and views', () => {
    expect(parseAction({ t: 'pickFor', id: 'nope' })).toBeNull();
    expect(parseAction({ t: 'pickFor' })).toBeNull();
    expect(parseAction({ t: 'spend' })).toEqual({ t: 'spend' });
    const on = must(withToken(), 1, { t: 'spend' });
    const pub = JSON.parse(JSON.stringify(publicView(on)));
    expect(parseAction({ t: 'pickFor', id: on.options[0] })).not.toBeNull();
    expect(parseView({ pub, priv: { options: ['bogus'] } })).toBeNull();
    expect(parseView({ pub: { ...pub, chooser: null }, priv: null })).toBeNull(); // choosing needs a chooser
    expect(parseView({ pub: { ...pub, chooser: pub.actor }, priv: null })).toBeNull(); // chooser is not the actor
    expect(parseView({ pub: { ...pub, phase: 'result' }, priv: null })).toBeNull(); // chooser outside choosing
    expect(parseView({ pub: { ...pub, options: ['bogus'] }, priv: null })).toBeNull();
    expect(parseView({ pub, priv: { options: on.options } })).not.toBeNull();
  });

  it('plays full matches with tokens spent, in every mode', () => {
    for (const mode of ['pass', 'online'] as const) {
      for (const gameMode of ['dice', 'wheel'] as const) {
        const settings = makeSettings({ rounds: 10, ramp: true, mode: gameMode }, { heat: 4 });
        const r = new MatchRunner(game, players, settings, { manual: true, now: () => T0, seed: 5, mode });
        let guard = 0;
        let spends = 0;
        let starts = 0;
        const rr = makeRng(99);
        while (!r.over && guard++ < 200) {
          const pub = r.view(null).pub as ReturnType<typeof publicView>;
          const partner = pub.actor === 0 ? 1 : 0;
          expect(parseView(JSON.parse(JSON.stringify(r.view(0))))).not.toBeNull();
          expect(parseView(JSON.parse(JSON.stringify(r.view(1))))).not.toBeNull();
          if (pub.phase === 'ready') {
            expect(r.submit(pub.actor, { t: 'roll' })).toBe(true);
          } else if (pub.phase === 'result') {
            const roll = rr.int(6);
            if (!pub.started && pub.forfeits[partner] > 0 && roll < 3) {
              expect(r.submit(partner, { t: 'spend' })).toBe(true);
              spends++;
            } else if (!pub.started && (pub.dice?.secs ?? pub.wheelPick?.secs) && roll === 3) {
              expect(r.submit(partner, { t: 'start' })).toBe(true);
              starts++;
              if (pub.forfeits[partner] > 0) expect(r.submit(partner, { t: 'spend' })).toBe(false);
            } else {
              expect(r.submit(pub.actor, guard % 3 === 0 ? { t: 'skip' } : { t: 'done' })).toBe(true);
            }
          } else if (pub.phase === 'choosing') {
            const opts = (mode === 'pass' ? pub.options : (r.view(pub.chooser!).priv as { options: string[] } | null)?.options) ?? [];
            expect(opts.length).toBeGreaterThan(0);
            expect(r.submit(pub.chooser!, { t: 'pickFor', id: opts[0]! })).toBe(true);
          }
        }
        expect(r.over).toBe(true);
        expect(spends).toBeGreaterThan(0);
        expect(starts).toBeGreaterThan(0);
        expect(r.summary().outcome).not.toBeNull();
        r.stop();
      }
    }
  });
});

describe('heat-dice Start step (timer only runs after Start)', () => {
  /** Seat 1 holds a token and seat 0's timed card is showing. */
  function timedWithToken(gm: 'dice' | 'wheel', mode: 'online' | 'pass' = 'online'): HeatDiceState {
    for (let seed = 1; seed < 400; seed++) {
      let s = init(players, makeSettings({ mode: gm }), seed, T0, mode);
      s = must(s, 0, { t: 'roll' });
      s = must(s, 0, { t: 'skip' });
      s = must(s, 1, { t: 'roll' });
      s = must(s, 0, { t: 'done' });
      s = must(s, 0, { t: 'roll' });
      if ((s.dice?.secs ?? s.wheelPick?.secs) && s.forfeits[1] === 1) return s;
    }
    throw new Error('no timed card found');
  }

  for (const gm of ['dice', 'wheel'] as const) {
    it(`${gm}: a fresh card shows no running timer until Start; either partner may start it once`, () => {
      const s = timedWithToken(gm);
      const pub = publicView(s);
      expect(pub.started).toBe(false);
      expect(pub.timer).toBeNull();
      expect(summary(pub).quiet).toBe(true);
      const a = must(s, 0, { t: 'start' });
      const b = must(s, 1, { t: 'start' });
      for (const t of [a, b]) {
        const p = publicView(t);
        expect(p.started).toBe(true);
        expect(p.timer).not.toBeNull();
        expect(p.timer!.n).toBe(s.timerN + 1);
        expect(apply(t, 0, { t: 'start' }, T0)).toBeNull(); // only once
        expect(parseView(JSON.parse(JSON.stringify({ pub: p, priv: null })))).not.toBeNull();
      }
    });

    it(`${gm}: Partner's choice can be spent before Start, never after`, () => {
      const s = timedWithToken(gm);
      const started = must(s, 1, { t: 'start' });
      expect(apply(started, 1, { t: 'spend' }, T0)).toBeNull();
      // Before Start: spend, pick, and the picked card needs its own Start.
      let t = must(s, 1, { t: 'spend' });
      t = must(t, 1, { t: 'pickFor', id: t.options[0]! });
      expect(t.started).toBe(false);
      expect(publicView(t).timer).toBeNull();
      const secs = t.dice?.secs ?? t.wheelPick?.secs ?? null;
      if (secs) {
        const go = must(t, 0, { t: 'start' });
        expect(publicView(go).timer!.limitMs).toBe(secs * 1000);
      } else {
        expect(apply(t, 0, { t: 'start' }, T0)).toBeNull();
      }
      // Done and Skip still work with or without Start, and the next card is not started.
      const next = must(started, 0, { t: 'done' });
      expect(next.started).toBe(false);
      expect(must(s, 0, { t: 'skip' }).started).toBe(false);
    });
  }

  it('cannot start outside a showing card or on an untimed wheel card', () => {
    const s = init(players, makeSettings({ mode: 'wheel' }), 2, T0);
    expect(apply(s, 0, { t: 'start' }, T0)).toBeNull(); // ready phase
    let found = false;
    for (let seed = 1; seed < 300 && !found; seed++) {
      const t = must(init(players, makeSettings({ mode: 'wheel' }), seed, T0), 0, { t: 'roll' });
      if (t.wheelPick!.secs === null) {
        found = true;
        expect(apply(t, 0, { t: 'start' }, T0)).toBeNull();
        expect(publicView(t).started).toBe(false);
      }
    }
    expect(found).toBe(true);
    expect(parseAction({ t: 'start' })).toEqual({ t: 'start' });
  });

  it('parseView rejects a timer without Start and Start outside a card', () => {
    let s = init(players, makeSettings(), 5, T0);
    s = must(must(s, 0, { t: 'roll' }), 0, { t: 'start' });
    const pub = JSON.parse(JSON.stringify(publicView(s)));
    expect(parseView({ pub, priv: null })).not.toBeNull();
    expect(parseView({ pub: { ...pub, started: false }, priv: null })).toBeNull();
    expect(parseView({ pub: { ...pub, started: 'yes' }, priv: null })).toBeNull();
    const ready = JSON.parse(JSON.stringify(publicView(init(players, makeSettings(), 5, T0))));
    expect(parseView({ pub: { ...ready, started: true }, priv: null })).toBeNull();
  });

  it('only the ready (roll) and choosing phases are real turns; a showing card is quiet', () => {
    let s = init(players, makeSettings(), 8, T0);
    expect(summary(publicView(s)).quiet).toBeFalsy();
    expect(summary(publicView(s)).toAct).toEqual([0]);
    s = must(s, 0, { t: 'roll' });
    expect(summary(publicView(s)).quiet).toBe(true);
  });
});

describe('heat-dice results tray', () => {
  it('the final view carries the best done cards (hottest first, skips left out), and only at the end', () => {
    for (const gm of ['dice', 'wheel'] as const) {
      let s = init(players, makeSettings({ rounds: 10, mode: gm }, { heat: 4 }), 31, T0);
      let n = 0;
      while (s.phase !== 'over') {
        expect(publicView(s).tray).toBeNull();
        if (s.phase === 'ready') s = must(s, s.actor, { t: 'roll' });
        else s = must(s, s.actor, n++ % 4 === 3 ? { t: 'skip' } : { t: 'done' });
      }
      expect(s.log).toHaveLength(10);
      const pub = publicView(s);
      expect(pub.tray).not.toBeNull();
      expect(pub.tray!.length).toBe(Math.min(TRAY_SIZE, s.log.filter((e) => !e.x).length));
      expect(pub.tray!.every((e) => !e.x)).toBe(true);
      for (let i = 1; i < pub.tray!.length; i++) expect(pub.tray![i - 1]!.heat).toBeGreaterThanOrEqual(pub.tray![i]!.heat);
      const parsed = parseView(JSON.parse(JSON.stringify({ pub, priv: null })));
      expect(parsed?.pub.tray).toEqual(pub.tray);
      expect(parseView({ pub: { ...JSON.parse(JSON.stringify(pub)), tray: [{ s: 0, id: 'nope', heat: 1 }] }, priv: null })).toBeNull();
      expect(jsonSize(pub)).toBeLessThan(24_000);
    }
  });

  it('records who chose a card and skipped cards in the log', () => {
    let s = init(players, makeSettings({ mode: 'dice' }), 7, T0);
    s = must(s, 0, { t: 'roll' });
    s = must(s, 0, { t: 'skip' });
    s = must(s, 1, { t: 'roll' });
    s = must(s, 0, { t: 'done' });
    s = must(s, 0, { t: 'roll' });
    s = must(s, 1, { t: 'spend' });
    s = must(s, 1, { t: 'pickFor', id: s.options[0]! });
    s = must(s, 0, { t: 'done' });
    expect(s.log.map((e) => [e.s, !!e.x, e.c])).toEqual([
      [0, true, undefined],
      [1, false, undefined],
      [0, false, 1],
    ]);
  });
});
