import { describe, expect, it } from 'vitest';
import {
  DEFAULT_COUPLE,
  LIMITS,
  PROPS,
  TOKENS,
  type Body,
  type CoupleSetup,
  type Dir,
  type DirTag,
  type Pref,
  dirAllowed,
  isDirTag,
  parseCouple,
  type Heat,
  type LimitTag,
  type Pronoun,
  type PropTag,
} from '../src/couple';
import { accessAllowed, cardSecs, eligible, NEEDS, touchedZones } from '../src/couple/content';
import { ACCESS_FLAGS, feelOf, hasAccess, type AccessFlag } from '../src/couple/setup';
import { makeRng } from '../src/games/rng';
import type { PlayerInfo } from '../src/games/types';
import { jsonSize } from '../src/games/util';
import game from '../src/games/truth-or-dare';
import { CARD_BY_ID, CARDS, DARES, TRUTHS } from '../src/games/truth-or-dare/cards';
import {
  apply,
  CHOICE_OPTIONS,
  init,
  leave,
  parseAction,
  parseView,
  privateView,
  publicView,
  scheduledHeat,
  summary,
  TONIGHT_PICKS,
  tonightOf,
  type ToDAction,
  type ToDSettings,
  type ToDState,
} from '../src/games/truth-or-dare/engine';
import { MatchRunner } from '../src/shell/runner';

const T0 = 1_000_000;
const players: PlayerInfo[] = [
  { seat: 0, name: 'Alex', kind: 'human' },
  { seat: 1, name: 'Sam', kind: 'human' },
];

function must(s: ToDState, seat: number, a: ToDAction, now = T0): ToDState {
  const next = apply(s, seat, a, now);
  expect(next, `${JSON.stringify(a)} by ${seat} in ${s.phase}`).not.toBeNull();
  return next!;
}

function makeSettings(overrides: Partial<ToDSettings> = {}, coupleOverrides: Partial<CoupleSetup> = {}): ToDSettings {
  return {
    rounds: 20,
    ramp: true,
    ...overrides,
    couple: {
      ...DEFAULT_COUPLE,
      ...coupleOverrides,
    },
  };
}

describe('truth-or-dare content sanity', () => {
  it('has unique ids and enough eligible cards per heat level for a default couple with no props', () => {
    const ids = CARDS.map((c) => c.id);
    expect(new Set(ids).size).toBe(CARDS.length);
    for (const h of [1, 2, 3, 4] as const) {
      expect(TRUTHS.filter((c) => c.heat === h).length).toBeGreaterThanOrEqual(70);
      for (const apart of [false, true]) {
        const couple: CoupleSetup = { ...DEFAULT_COUPLE, heat: h, apart };
        const truths = eligible(TRUTHS, couple, 0).filter((c) => c.heat === h);
        const dares = eligible(DARES, couple, 0).filter((c) => c.heat === h);
        expect(truths.length, `truths heat ${h} apart=${apart}`).toBeGreaterThanOrEqual(70);
        expect(dares.length, `dares heat ${h} apart=${apart}`).toBeGreaterThanOrEqual(apart ? 35 : 60);
      }
    }
  });

  it('has where:"apart" coverage for at least a third of dares at every heat level', () => {
    for (const h of [1, 2, 3, 4] as const) {
      const dares = DARES.filter((c) => c.heat === h);
      const apart = dares.filter((c) => c.where === 'apart');
      expect(apart.length).toBeGreaterThanOrEqual(Math.ceil(dares.length / 3));
    }
  });

  it('uses only known template tokens and enforces body constraints for clit tokens', () => {
    const known = new Set<string>(TOKENS);
    for (const c of CARDS) {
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
});

describe('truth-or-dare rules', () => {
  it('alternates turns, never repeats cards, and finishes after configured rounds', () => {
    let s = init(players, makeSettings({ rounds: 10, ramp: true }, { heat: 4 }), 12, T0);
    const seen = new Set<string>();
    for (let r = 1; r <= 10; r++) {
      expect(s.round).toBe(r);
      expect(s.actor).toBe((r - 1) % 2);
      expect(s.phase).toBe('pick');
      s = must(s, s.actor, { t: 'choose', kind: r % 3 === 0 ? 'random' : r % 2 === 0 ? 'dare' : 'truth' });
      expect(s.phase).toBe('card');
      expect(s.card).not.toBeNull();
      expect(seen.has(s.card!.id)).toBe(false);
      seen.add(s.card!.id);
      s = must(s, s.actor === 0 ? 1 : 0, { t: 'done' });
    }
    expect(s.phase).toBe('over');
    expect(s.endReason).toBe('rounds');
    expect(seen.size).toBe(10);
    expect(s.completed).toEqual([5, 5]);
  });

  it('ramps heat evenly when ramp is on and stays at max heat when ramp is off', () => {
    expect(scheduledHeat(1, 20, 4, true)).toBe(1);
    expect(scheduledHeat(20, 20, 4, true)).toBe(4);
    expect(scheduledHeat(1, 20, 2, true)).toBe(1);
    expect(scheduledHeat(20, 20, 2, true)).toBe(2);
    expect(scheduledHeat(1, 20, 4, false)).toBe(4);
    expect(scheduledHeat(10, 20, 3, false)).toBe(3);

    const sOff = init(players, makeSettings({ rounds: 10, ramp: false }, { heat: 3 }), 5, T0);
    expect(sOff.heat).toBe(3);
  });

  it('clamps heat nudges within [1, couple.heat] and allows either partner to nudge', () => {
    let s = init(players, makeSettings({ rounds: 20, ramp: true }, { heat: 3 }), 7, T0);
    expect(s.heat).toBe(1);
    // Cannot cool down below 1
    expect(apply(s, 0, { t: 'heat', delta: -1 }, T0)).toBeNull();
    // Partner (seat 1) can turn up the heat
    s = must(s, 1, { t: 'heat', delta: 1 });
    expect(s.heat).toBe(2);
    s = must(s, 0, { t: 'heat', delta: 1 });
    expect(s.heat).toBe(3);
    // Cannot turn up past couple.heat (3)
    expect(apply(s, 1, { t: 'heat', delta: 1 }, T0)).toBeNull();
    // Cooling down works
    s = must(s, 1, { t: 'heat', delta: -1 });
    expect(s.heat).toBe(2);
  });

  it('skipping gives partner a Partner\'s choice token with no other penalty', () => {
    let s = init(players, makeSettings({ rounds: 10 }, { heat: 2 }), 3, T0);
    s = must(s, 0, { t: 'choose', kind: 'dare' });
    // Non-actor cannot skip
    expect(apply(s, 1, { t: 'skip' }, T0)).toBeNull();
    s = must(s, 0, { t: 'skip' });
    expect(s.forfeits).toEqual([0, 1]);
    expect(s.skipped).toEqual([1, 0]);
    expect(s.completed).toEqual([0, 0]);
    expect(s.round).toBe(2);
    expect(s.actor).toBe(1);
    expect(summary(publicView(s)).scores).toEqual(['0', '1 🎟️']);
  });

  it('rejects illegal actions and supports endless end + leave()', () => {
    const s = init(players, makeSettings({ rounds: 'endless' }, { heat: 2 }), 9, T0);
    // Wrong actor cannot choose
    expect(apply(s, 1, { t: 'choose', kind: 'truth' }, T0)).toBeNull();
    // Cannot done/skip in pick phase
    expect(apply(s, 0, { t: 'done' }, T0)).toBeNull();
    expect(apply(s, 0, { t: 'skip' }, T0)).toBeNull();
    // Invalid seat
    expect(apply(s, 2, { t: 'choose', kind: 'truth' }, T0)).toBeNull();

    const sCard = must(s, 0, { t: 'choose', kind: 'truth' });
    // Cannot choose during card phase
    expect(apply(sCard, 0, { t: 'choose', kind: 'dare' }, T0)).toBeNull();

    const ended = must(sCard, 1, { t: 'end' });
    expect(ended.phase).toBe('over');
    expect(ended.endReason).toBe('ended');
    // Nothing applies after over
    expect(apply(ended, 0, { t: 'heat', delta: 1 }, T0)).toBeNull();

    const left = leave(sCard, 1, T0)!;
    expect(left.phase).toBe('over');
    expect(left.endReason).toBe('left');
    expect(left.gone).toEqual([false, true]);
  });

  it('filters are never violated over 200 seeds with random couple setups', () => {
    const allLimits = LIMITS.map((l) => l.id);
    const allProps = PROPS.map((p) => p.id);
    const bodies: Body[] = ['penis', 'vulva'];
    const pronouns: Pronoun[] = ['he', 'she', 'they'];

    for (let seed = 1; seed <= 200; seed++) {
      const r = makeRng(seed * 997);
      const limits: LimitTag[] = allLimits.filter(() => r.int(3) === 0);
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

      let s = init(players, makeSettings({ rounds: 20, ramp: r.int(2) === 0 }, couple), seed, T0);
      const limitSet = new Set(limits);
      const propSet = new Set(props);
      let steps = 0;

      while (s.phase !== 'over' && steps++ < 40) {
        const actor = s.actor;
        const kind = (['truth', 'dare', 'random'] as const)[r.int(3)]!;
        s = must(s, actor, { t: 'choose', kind });
        if (s.phase === 'over') break;
        const card = CARD_BY_ID.get(s.card!.id)!;
        expect(card.heat).toBeLessThanOrEqual(maxHeat);
        for (const tag of card.tags ?? []) expect(limitSet.has(tag)).toBe(false);
        for (const prop of card.props ?? []) expect(propSet.has(prop)).toBe(true);
        if (apart) expect(card.where).not.toBe('together');
        else expect(card.where).not.toBe('apart');
        if (card.body?.a) expect(card.body.a).toBe(couple.partners[actor].body);
        if (card.body?.b) expect(card.body.b).toBe(couple.partners[actor === 0 ? 1 : 0].body);

        s = must(s, actor, r.int(6) === 0 ? { t: 'skip' } : { t: 'done' });
      }
    }
  });
});

describe('truth-or-dare views, parsing, and runner', () => {
  it('parseAction and parseView accept valid payloads and reject malformed ones', () => {
    expect(parseAction({ t: 'choose', kind: 'truth' })).toEqual({ t: 'choose', kind: 'truth' });
    expect(parseAction({ t: 'heat', delta: -1 })).toEqual({ t: 'heat', delta: -1 });
    for (const bad of [null, 'done', {}, { t: 'choose', kind: 'other' }, { t: 'heat', delta: 2 }, { t: 'unknown' }]) {
      expect(parseAction(bad)).toBeNull();
    }

    let s = init(players, makeSettings(), 1, T0);
    s = must(s, 0, { t: 'choose', kind: 'dare' });
    const good = JSON.parse(JSON.stringify({ pub: publicView(s), priv: privateView(s, 0) }));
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
    reject((v) => (v.pub.card.id = 'nonexistent-card'));
    reject((v) => (v.pub.forfeits = [0]));
    reject((v) => (v.priv = { secret: 1 }));
    expect(parseView(null)).toBeNull();
  });

  it('plays full matches through MatchRunner in pass and online modes', () => {
    for (const mode of ['pass', 'online'] as const) {
      const settings = makeSettings({ rounds: 10, ramp: true }, { heat: 4 });
      const r = new MatchRunner(game, players, settings, { manual: true, now: () => T0, seed: 42, mode });
      let guard = 0;
      while (!r.over && guard++ < 100) {
        const pub = r.view(null).pub as ReturnType<typeof publicView>;
        expect(parseView(JSON.parse(JSON.stringify(r.view(0))))).not.toBeNull();
        if (pub.phase === 'pick') {
          expect(r.submit(pub.actor, { t: 'choose', kind: guard % 4 === 0 ? 'random' : 'dare' })).toBe(true);
        } else if (pub.phase === 'card') {
          expect(r.submit(pub.actor, guard % 5 === 0 ? { t: 'skip' } : { t: 'done' })).toBe(true);
        }
      }
      expect(r.over).toBe(true);
      const sum = r.summary();
      expect(sum.outcome).not.toBeNull();
      expect(sum.outcome!.winners).toEqual([0, 1]);
      r.stop();
    }
  });

  it('game definition flags match spec', () => {
    expect(game.id).toBe('truth-or-dare');
    expect(game.order).toBe(10);
    expect(game.minPlayers).toBe(2);
    expect(game.maxPlayers).toBe(2);
    expect(game.passAndPlay).toBe(true);
    expect(game.hiddenInfo).toBe(false);
    expect(game.settings.parse({ rounds: 99, ramp: 'nope', couple: null })).toEqual(game.settings.defaults);
  });
});

describe('truth-or-dare give/receive direction', () => {
  const DIR_TAG_LIST: DirTag[] = ['oral', 'anal', 'toys', 'restraint', 'spanking', 'dominance', 'dirty-talk'];
  const VALID: Dir[] = ['ab', 'ba', 'mutual', 'talk'];

  it('every directional tag has an explicit, valid dir', () => {
    for (const c of CARDS) {
      const dts = (c.tags ?? []).filter(isDirTag);
      for (const t of dts) expect(VALID, `${c.id} ${t}`).toContain(c.dir?.[t]);
      for (const k of Object.keys(c.dir ?? {})) expect(dts, `${c.id} dir for untagged ${k}`).toContain(k);
    }
  });

  it('truths are talk unless the talking is the act', () => {
    for (const c of TRUTHS) for (const t of (c.tags ?? []).filter(isDirTag)) {
      if (t !== 'dirty-talk') expect(c.dir?.[t], c.id).toBe('talk');
    }
  });

  function coupleWith(a: Pref, b: Pref, tag: DirTag, apart: boolean): CoupleSetup {
    return parseCouple({
      heat: 4,
      apart,
      props: [...PROPS],
      partners: [
        { ...DEFAULT_COUPLE.partners[0], prefs: { [tag]: a } },
        { ...DEFAULT_COUPLE.partners[1], prefs: { [tag]: b } },
      ],
    });
  }

  const scenarios: [Pref, Pref][] = [
    ['give', 'receive'],
    ['receive', 'give'],
    ['none', 'both'],
    ['both', 'none'],
    ['give', 'give'],
    ['receive', 'receive'],
  ];

  for (const tag of DIR_TAG_LIST) {
    it(`eligible and drawn cards respect ${tag} direction for the real actor`, () => {
      for (const apart of [false, true]) {
        for (const [pa, pb] of scenarios) {
          const couple = coupleWith(pa, pb, tag, apart);
          for (const actor of [0, 1] as const) {
            const a = couple.partners[actor];
            const b = couple.partners[actor === 0 ? 1 : 0];
            for (const c of eligible(CARDS, couple, actor)) {
              for (const t of (c.tags ?? []).filter(isDirTag)) {
                if (t === tag) expect(dirAllowed(t, c.dir?.[t] ?? 'ab', a, b), `${c.id} ${t} actor ${actor} ${pa}/${pb}`).toBe(true);
              }
            }
          }
          for (let seed = 1; seed <= 12; seed++) {
            let s = init(players, makeSettings({}, couple), seed, T0);
            for (let i = 0; i < 12 && s.phase === 'pick'; i++) {
              const n = apply(s, s.actor, { t: 'choose', kind: 'random' }, T0);
              if (!n || n.phase !== 'card') break;
              const card = CARD_BY_ID.get(n.card!.id)!;
              const a = n.settings.couple.partners[n.actor];
              const b = n.settings.couple.partners[n.actor === 0 ? 1 : 0];
              for (const t of (card.tags ?? []).filter(isDirTag)) {
                if (t === tag) expect(dirAllowed(t, card.dir?.[t] ?? 'ab', a, b), `${card.id} ${t} seed ${seed}`).toBe(true);
              }
              s = must(n, n.actor, { t: 'done' });
            }
          }
        }
      }
    });
  }
});

describe('truth-or-dare physical access', () => {
  const FLAGS = ACCESS_FLAGS;
  const accessCouple = (flagA: AccessFlag | null, flagB: AccessFlag | null, heat: Heat = 4, apart = false): CoupleSetup => ({
    ...DEFAULT_COUPLE,
    heat,
    apart,
    partners: [
      { ...DEFAULT_COUPLE.partners[0], access: flagA ? [flagA] : [] },
      { ...DEFAULT_COUPLE.partners[1], access: flagB ? [flagB] : [] },
    ],
  });

  it('every needs / forAccess value is valid', () => {
    for (const c of CARDS) {
      for (const role of ['a', 'b'] as const) {
        for (const n of c.needs?.[role] ?? []) expect(NEEDS, `${c.id} ${role}`).toContain(n);
        expect((c.needs?.[role] ?? []).length === 0 && c.needs?.[role] !== undefined, `${c.id} empty needs`).toBe(false);
        const f = c.forAccess?.[role];
        if (f) expect(FLAGS, `${c.id} forAccess ${role}`).toContain(f);
      }
    }
  });

  it('drawn cards never violate accessAllowed for the real actor, for each flag on each seat', () => {
    for (const flag of FLAGS) {
      for (const seat of [0, 1] as const) {
        for (const apart of [false, true]) {
          const couple = accessCouple(seat === 0 ? flag : null, seat === 1 ? flag : null, 4, apart);
          for (let seed = 1; seed <= 25; seed++) {
            let s = init(players, makeSettings({ rounds: 30 }, couple), seed, T0);
            while (s.phase === 'pick') {
              const n = apply(s, s.actor, { t: 'choose', kind: 'random' }, T0);
              if (!n || n.phase !== 'card') break;
              const card = CARD_BY_ID.get(n.card!.id)!;
              expect(accessAllowed(card, couple, n.actor), `${card.id} ${flag} seat ${seat} seed ${seed}`).toBe(true);
              s = must(n, n.actor, { t: 'done' });
            }
          }
        }
      }
    }
  });

  it('forAccess items only appear for the partner who has the flag, and exist for every flag', () => {
    for (const flag of FLAGS) {
      const written = CARDS.filter((c) => c.forAccess?.a === flag || c.forAccess?.b === flag);
      expect(written.length, flag).toBeGreaterThanOrEqual(5);
      for (const seat of [0, 1] as const) {
        const withFlag = accessCouple(seat === 0 ? flag : null, seat === 1 ? flag : null);
        const without = accessCouple(null, null);
        for (const actor of [0, 1] as const) {
          for (const c of eligible(CARDS, without, actor)) expect(c.forAccess, c.id).toBeUndefined();
          const pool = eligible(CARDS, withFlag, actor);
          for (const c of pool) {
            if (c.forAccess?.a) expect(hasAccess(withFlag.partners[actor], c.forAccess.a), c.id).toBe(true);
            if (c.forAccess?.b) expect(hasAccess(withFlag.partners[actor === 0 ? 1 : 0], c.forAccess.b), c.id).toBe(true);
          }
          expect(pool.some((c) => c.forAccess), `${flag} seat ${seat} actor ${actor}`).toBe(true);
        }
      }
    }
  });

  it('mobility on one partner leaves healthy pools at every heat', () => {
    const counts: string[] = [];
    for (const seat of [0, 1] as const) {
      for (const h of [1, 2, 3, 4] as const) {
        for (const apart of [false, true]) {
          const couple = accessCouple(seat === 0 ? 'mobility' : null, seat === 1 ? 'mobility' : null, h, apart);
          for (const actor of [0, 1] as const) {
            const d = eligible(DARES, couple, actor).filter((c) => c.heat === h).length;
            const t = eligible(TRUTHS, couple, actor).filter((c) => c.heat === h).length;
            const msg = `mob seat${seat} h${h} apart=${apart} actor${actor}: dares ${d} truths ${t}`;
            counts.push(msg);
            expect(t, msg).toBeGreaterThanOrEqual(70);
            expect(d, msg).toBeGreaterThanOrEqual(apart ? 30 : 40);
          }
        }
      }
    }
    console.log(counts.join('\n'));
  });

  it('shortens timers when someone has low stamina', () => {
    const couple = accessCouple('stamina', null, 4);
    for (let seed = 1; seed <= 20; seed++) {
      let s = init(players, makeSettings({}, couple), seed, T0);
      for (let i = 0; i < 10 && s.phase === 'pick'; i++) {
        const n = apply(s, s.actor, { t: 'choose', kind: 'dare' }, T0);
        if (!n || n.phase !== 'card') break;
        const base = CARD_BY_ID.get(n.card!.id)!.secs;
        if (base) expect(n.card!.secs).toBe(cardSecs(base, couple));
        s = must(n, n.actor, { t: 'done' });
      }
    }
  });
});

describe('truth-or-dare numb-below-the-waist coverage', () => {
  it('keeps enough dares at heats 3 and 4 for a partner with no lower-body feeling, none touching a numb zone', () => {
    const couple: CoupleSetup = {
      ...DEFAULT_COUPLE,
      heat: 4,
      partners: [
        { ...DEFAULT_COUPLE.partners[0]! },
        { ...DEFAULT_COUPLE.partners[1]!, access: ['mobility'], feel: { genitals: 'none', bum: 'none', thighs: 'none', legs: 'none', feet: 'none' } },
      ],
    };
    const numb = ['genitals', 'bum', 'thighs', 'legs', 'feet'] as const;
    for (const [heat, min] of [[3, 50], [4, 45]] as const) {
      const pool = eligible(DARES, couple, 0, { heat, minHeat: heat });
      expect(pool.length, `dares at heat ${heat}`).toBeGreaterThanOrEqual(min);
      for (const c of pool) {
        const z = touchedZones(c).b;
        for (const zone of numb) expect(z.has(zone), `${c.id} touches ${zone}`).toBe(false);
        for (const zone of z) expect(feelOf(couple.partners[1]!, zone), c.id).not.toBe('none');
      }
    }
  });
});

describe("Partner's choice tokens", () => {
  /** Seat 0 skips one card so seat 1 holds a token, and it is seat 1's turn... then back to seat 0's turn. */
  function withToken(mode: 'online' | 'pass' = 'online', couple?: any) {
    let s = init(players, makeSettings({}, couple ?? {}), 7, T0, mode);
    s = must(s, 0, { t: 'choose', kind: 'dare' });
    s = must(s, 0, { t: 'skip' }); // seat 1 earns a token; now seat 1's turn
    expect(s.forfeits).toEqual([0, 1]);
    s = must(s, 1, { t: 'choose', kind: 'truth' });
    s = must(s, 0, { t: 'done' }); // back to seat 0's turn, seat 1 still holds 1 token
    expect(s.actor).toBe(0);
    return s;
  }

  it('the partner spends a token on the other turn and picks one of 3 dares', () => {
    let s = withToken();
    expect(apply(s, 0, { t: 'spend' }, T0)).toBeNull(); // not on your own turn
    s = must(s, 1, { t: 'spend' });
    expect(s.phase).toBe('choosing');
    expect(s.forfeits).toEqual([0, 0]);
    expect(s.options).toHaveLength(CHOICE_OPTIONS);
    expect(new Set(s.options).size).toBe(CHOICE_OPTIONS);
    for (const id of s.options) expect(CARD_BY_ID.get(id)!.kind).toBe('dare');
    expect(apply(s, 0, { t: 'choose', kind: 'truth' }, T0)).toBeNull(); // actor can't dodge into a truth
    expect(apply(s, 0, { t: 'pickFor', id: s.options[0]! }, T0)).toBeNull(); // only the chooser picks
    expect(apply(s, 1, { t: 'pickFor', id: 'd1-01' }, T0)).toBeNull(); // must be one of the offered
    const pickId = s.options[1]!;
    s = must(s, 1, { t: 'pickFor', id: pickId });
    expect(s.phase).toBe('card');
    expect(s.card).toMatchObject({ id: pickId, kind: 'dare', chosenBy: 1 });
    expect(s.usedIds).toContain(pickId);
  });

  it('cannot spend without a token, twice, or after the card is drawn', () => {
    let s = init(players, makeSettings(), 3, T0);
    expect(apply(s, 1, { t: 'spend' }, T0)).toBeNull();
    s = withToken();
    const c = must(s, 1, { t: 'spend' });
    expect(apply(c, 1, { t: 'spend' }, T0)).toBeNull();
    const drawn = must(s, 0, { t: 'choose', kind: 'dare' });
    expect(apply(drawn, 1, { t: 'spend' }, T0)).toBeNull();
  });

  it('skipping a chosen dare gives the token back', () => {
    let s = must(withToken(), 1, { t: 'spend' });
    s = must(s, 1, { t: 'pickFor', id: s.options[0]! });
    s = must(s, 0, { t: 'skip' });
    expect(s.forfeits).toEqual([0, 1]);
  });

  it('online the options are private to the chooser; on one phone they are on the shared screen', () => {
    const on = must(withToken('online'), 1, { t: 'spend' });
    expect(publicView(on).options).toBeNull();
    expect(publicView(on).chooser).toBe(1);
    expect(privateView(on, 1)).toEqual({ options: on.options });
    expect(privateView(on, 0)).toBeNull();
    expect(JSON.stringify({ pub: publicView(on), priv: privateView(on, 0) })).not.toContain(on.options[0]!);
    const view = JSON.parse(JSON.stringify({ pub: publicView(on), priv: privateView(on, 1) }));
    expect(parseView(view)).toEqual(view);
    expect(summary(publicView(on)).toAct).toEqual([1]);
    expect(summary(publicView(on)).quiet).toBe(true); // the chooser just spent: no turn banner over the dares

    const pass = must(withToken('pass'), 1, { t: 'spend' });
    expect(publicView(pass).options).toEqual(pass.options);
    expect(privateView(pass, 1)).toBeNull();
    const pv = JSON.parse(JSON.stringify({ pub: publicView(pass), priv: null }));
    expect(parseView(pv)).toEqual(pv);
  });

  it('offered dares respect the actor filters and change with the heat', () => {
    const couple = parseCouple({
      heat: 4,
      partners: [
        { name: 'A', body: 'vulva', access: ['mobility'], feel: { genitals: 'none' } },
        { name: 'B', body: 'penis', prefs: { oral: 'none' } },
      ],
    });
    for (let seed = 1; seed <= 25; seed++) {
      let s = init(players, makeSettings({ ramp: false }, couple), seed, T0);
      s = must(s, 0, { t: 'choose', kind: 'dare' });
      s = must(s, 0, { t: 'skip' });
      s = must(s, 1, { t: 'choose', kind: 'truth' });
      s = must(s, 0, { t: 'done' });
      s = must(s, 1, { t: 'spend' });
      const allowed = new Set(eligible(DARES, couple, 0).map((c) => c.id));
      for (const id of s.options) expect(allowed.has(id), id).toBe(true);
      const cooler = apply(s, 0, { t: 'heat', delta: -1 }, T0)!;
      expect(cooler.phase).toBe('choosing');
      for (const id of cooler.options) expect(CARD_BY_ID.get(id)!.heat).toBeLessThanOrEqual(3);
    }
  });

  it('rejects malformed token actions and views', () => {
    expect(parseAction({ t: 'pickFor', id: 'nope' })).toBeNull();
    expect(parseAction({ t: 'pickFor' })).toBeNull();
    expect(parseAction({ t: 'spend' })).toEqual({ t: 'spend' });
    const on = must(withToken(), 1, { t: 'spend' });
    const v = JSON.parse(JSON.stringify({ pub: publicView(on), priv: { options: ['t1-01'] } }));
    expect(parseView(v)).toBeNull(); // options must be dares
    const w = JSON.parse(JSON.stringify({ pub: { ...publicView(on), chooser: null }, priv: null }));
    expect(parseView(w)).toBeNull(); // choosing needs a chooser
  });
});

describe('truth-or-dare polish: quiet turns and the "Tonight" results', () => {
  it('marks Done / Answered as quiet housekeeping, but not picking or choosing', () => {
    let s = init(players, makeSettings(), 4, T0);
    expect(summary(publicView(s)).quiet).toBeFalsy();
    s = must(s, 0, { t: 'choose', kind: 'truth' });
    const sum = summary(publicView(s));
    expect(sum.quiet).toBe(true);
    expect(sum.toAct).toEqual([0, 1]);
    s = must(s, 1, { t: 'done' });
    expect(summary(publicView(s)).quiet).toBeFalsy();
  });

  it('records completed cards (with Partner\'s choice picks) and reveals the night only when it is over', () => {
    let s = init(players, makeSettings({ rounds: 10 }, { heat: 4 }), 9, T0);
    s = must(s, 0, { t: 'choose', kind: 'dare' });
    s = must(s, 0, { t: 'skip' }); // seat 1 earns a ticket
    s = must(s, 1, { t: 'choose', kind: 'truth' });
    const truthId = s.card!.id;
    s = must(s, 0, { t: 'done' });
    s = must(s, 1, { t: 'spend' });
    const pick = s.options[0]!;
    s = must(s, 1, { t: 'pickFor', id: pick });
    s = must(s, 1, { t: 'done' });
    expect(s.history).toEqual([
      { id: truthId, actor: 1 },
      { id: pick, actor: 0, chosenBy: 1 },
    ]);
    expect(publicView(s).tonight).toBeNull();
    // a skipped card is not in the history
    s = must(s, 1, { t: 'choose', kind: 'dare' });
    s = must(s, 1, { t: 'skip' });
    expect(s.history).toHaveLength(2);
    s = must(s, 0, { t: 'end' });
    const t = publicView(s).tonight!;
    expect(t.truths).toEqual([0, 1]);
    expect(t.dares).toEqual([1, 0]);
    expect(t.picks.map((p) => p.id)).toEqual([truthId, pick]);
    expect(t.picks[1]!.chosenBy).toBe(1);
    const v = JSON.parse(JSON.stringify({ pub: publicView(s), priv: null }));
    expect(parseView(v)).toEqual(v);
  });

  it('picks the hottest cards for the spread, dares first, shown in play order, and keeps the view small', () => {
    const hot = DARES.filter((c) => c.heat === 4).slice(0, 3);
    const mild = TRUTHS.filter((c) => c.heat === 1).slice(0, 6);
    const history = [...mild.slice(0, 3), hot[0]!, ...mild.slice(3), hot[1]!, hot[2]!].map((c, i) => ({ id: c.id, actor: (i % 2) as 0 | 1 }));
    const t = tonightOf(history);
    expect(t.picks).toHaveLength(TONIGHT_PICKS);
    const ids = t.picks.map((p) => p.id);
    for (const c of hot) expect(ids).toContain(c.id);
    // play order preserved
    const order = ids.map((id) => history.findIndex((d) => d.id === id));
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(t.truths[0] + t.truths[1]).toBe(6);
    expect(t.dares[0] + t.dares[1]).toBe(3);

    // a long endless night still ends with a small view
    let s = init(players, makeSettings({ rounds: 'endless' }, { heat: 4 }), 11, T0);
    for (let i = 0; i < 120 && s.phase !== 'over'; i++) {
      s = must(s, s.actor, { t: 'choose', kind: i % 2 ? 'dare' : 'truth' });
      s = must(s, s.actor, { t: 'done' });
    }
    s = must(s, 0, { t: 'end' });
    expect(publicView(s).tonight!.picks.length).toBeLessThanOrEqual(TONIGHT_PICKS);
    expect(jsonSize(publicView(s))).toBeLessThan(2048);
  });

  it('rejects a malformed or premature "tonight" in views', () => {
    let s = init(players, makeSettings(), 2, T0);
    const live = JSON.parse(JSON.stringify({ pub: { ...publicView(s), tonight: { picks: [], truths: [0, 0], dares: [0, 0] } }, priv: null }));
    expect(parseView(live)).toBeNull(); // only once the match is over
    s = must(s, 0, { t: 'end' });
    const good = JSON.parse(JSON.stringify({ pub: publicView(s), priv: null }));
    expect(parseView(good)).toEqual(good);
    const bad = (mut: (t: any) => void) => {
      const v = structuredClone(good);
      mut(v.pub.tonight);
      expect(parseView(v)).toBeNull();
    };
    bad((t) => (t.picks = [{ id: 'nope', actor: 0 }]));
    bad((t) => (t.picks = [{ id: 'd1-01', actor: 3 }]));
    bad((t) => (t.picks = [{ id: 'd1-01', actor: 0, chosenBy: 7 }]));
    bad((t) => (t.truths = [1]));
    bad((t) => (t.picks = Array.from({ length: TONIGHT_PICKS + 1 }, () => ({ id: 'd1-01', actor: 0 }))));
  });
});
