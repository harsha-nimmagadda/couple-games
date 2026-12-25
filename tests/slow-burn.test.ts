import { describe, expect, it } from 'vitest';
import {
  ACCESS_FLAGS,
  DEFAULT_COUPLE,
  DIR_TAGS,
  NEEDS,
  accessAllowed,
  type AccessFlag,
  dirAllowed,
  eligible,
  isDirTag,
  parseCouple,
  touchedZones,
  feelOf,
  type Pref,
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
import game from '../src/games/slow-burn';
import {
  ALL_ROUND_TYPES,
  CARD_BY_ID,
  CARDS,
  DECKS,
  REWARD_CARDS,
  type RoundType,
} from '../src/games/slow-burn/cards';
import {
  CHOICE_OPTIONS,
  apply,
  init,
  leave,
  parseAction,
  parseView,
  privateView,
  publicView,
  scheduledHeat,
  summary,
  tick,
  type SlowBurnAction,
  type SlowBurnSettings,
  type SlowBurnState,
} from '../src/games/slow-burn/engine';
import { holdouts, longestHold, resultsTitle } from '../src/games/slow-burn/results';
import { requestText } from '../src/games/slow-burn/cards';
import { MatchRunner } from '../src/shell/runner';

const T0 = 1_000_000;
const players: PlayerInfo[] = [
  { seat: 0, name: 'Alex', kind: 'human' },
  { seat: 1, name: 'Sam', kind: 'human' },
];

function must(s: SlowBurnState, seat: number, a: SlowBurnAction, now = T0): SlowBurnState {
  const next = apply(s, seat, a, now);
  expect(next, `${JSON.stringify(a)} by ${seat} in ${s.phase}`).not.toBeNull();
  return next!;
}

function makeSettings(
  overrides: Partial<SlowBurnSettings> = {},
  coupleOverrides: Partial<CoupleSetup> = {},
): SlowBurnSettings {
  return {
    rounds: 10,
    roundTypes: [...ALL_ROUND_TYPES],
    ramp: true,
    ...overrides,
    couple: {
      ...DEFAULT_COUPLE,
      ...coupleOverrides,
    },
  };
}

describe('slow-burn content sanity', () => {
  it('has deep pools for a default couple (no limits, no props) at every exact heat, together and apart', () => {
    for (const apart of [false, true]) {
      for (const h of [1, 2, 3, 4] as const) {
        const couple = { ...DEFAULT_COUPLE, apart, heat: h };
        const min = (rt: RoundType | 'reward') => (rt === 'reward' ? (apart ? 10 : 15) : apart ? 18 : 30);
        for (const rt of ALL_ROUND_TYPES) {
          const n = eligible(DECKS[rt], couple, 0, { minHeat: h }).length;
          expect(n, `${rt} heat ${h} ${apart ? 'apart' : 'together'}`).toBeGreaterThanOrEqual(min(rt));
        }
        const r = eligible(REWARD_CARDS, couple, 0, { minHeat: h }).length;
        expect(r, `reward heat ${h} ${apart ? 'apart' : 'together'}`).toBeGreaterThanOrEqual(min('reward'));
      }
    }
  });

  it('has unique ids and at least 40 cards per heat level in every round-type deck', () => {
    const ids = CARDS.map((c) => c.id);
    expect(new Set(ids).size).toBe(CARDS.length);

    for (const rt of ALL_ROUND_TYPES) {
      const deck = DECKS[rt];
      for (const h of [1, 2, 3, 4] as const) {
        const count = deck.filter((c) => c.heat === h).length;
        expect(count, `${rt} heat ${h}`).toBeGreaterThanOrEqual(40);
      }
    }

    for (const h of [1, 2, 3, 4] as const) {
      expect(REWARD_CARDS.filter((c) => c.heat === h).length, `rewards heat ${h}`).toBeGreaterThanOrEqual(15);
    }
  });

  it('has where:"apart" coverage for at least a third of cards at every heat level of each deck', () => {
    for (const rt of ALL_ROUND_TYPES) {
      const deck = DECKS[rt];
      for (const h of [1, 2, 3, 4] as const) {
        const cards = deck.filter((c) => c.heat === h);
        const apart = cards.filter((c) => c.where === 'apart');
        expect(apart.length, `${rt} heat ${h} apart`).toBeGreaterThanOrEqual(Math.ceil(cards.length / 3));
      }
    }
    for (const h of [1, 2, 3, 4] as const) {
      const cards = REWARD_CARDS.filter((c) => c.heat === h);
      const apart = cards.filter((c) => c.where === 'apart');
      expect(apart.length, `reward heat ${h} apart`).toBeGreaterThanOrEqual(Math.ceil(cards.length / 3));
    }
  });

  it('validates deck-specific fields (steps for massage & countdown-tease, 60s + followUp for look-only)', () => {
    for (const c of DECKS.massage) {
      expect(c.secs).toBeGreaterThanOrEqual(45);
      expect(c.steps?.length, `${c.id} steps`).toBeGreaterThanOrEqual(3);
    }
    for (const c of DECKS['countdown-tease']) {
      expect(c.secs).toBeGreaterThanOrEqual(120);
      expect(c.secs).toBeLessThanOrEqual(300);
      expect(c.secs % 30).toBe(0);
      expect(c.steps?.length, `${c.id} 30s steps`).toBe(c.secs / 30);
    }
    for (const c of DECKS['look-only']) {
      expect(c.secs).toBe(60);
      expect(c.followUp && c.followUp.trim().length > 10, `${c.id} followUp`).toBe(true);
    }
  });

  it('uses only known template tokens and enforces body constraints for clit tokens', () => {
    const known = new Set<string>(TOKENS);
    for (const c of CARDS) {
      const texts = [c.text, ...(c.steps ?? []), ...(c.followUp ? [c.followUp] : [])];
      for (const str of texts) {
        const matches = [...str.matchAll(/\{([^}]+)\}/g)];
        for (const m of matches) {
          const tok = m[1]!;
          expect(known.has(tok), `Unknown token {${tok}} in ${c.id}`).toBe(true);
          if (tok === 'a:clit') expect(c.body?.a, `${c.id} uses {a:clit} without body.a === 'vulva'`).toBe('vulva');
          if (tok === 'b:clit') expect(c.body?.b, `${c.id} uses {b:clit} without body.b === 'vulva'`).toBe('vulva');
        }
      }
      expect(c.text.trim().length).toBeGreaterThan(10);
    }
  });
});

describe('slow-burn rules, scoring, and timers', () => {
  it('alternates roles every round, never repeats cards, and finishes with Winner\'s Request', () => {
    let s = init(players, makeSettings({ rounds: 6, ramp: true }, { heat: 4 }), 17, T0);
    const seen = new Set<string>();
    let now = T0;

    for (let r = 1; r <= 6; r++) {
      expect(s.round).toBe(r);
      expect(s.actor).toBe((r - 1) % 2);
      expect(s.phase).toBe('ready');
      expect(s.card).not.toBeNull();
      expect(seen.has(s.card!.id)).toBe(false);
      seen.add(s.card!.id);

      s = must(s, 0, { t: 'start' }, now);
      expect(s.phase).toBe('active');

      // Seat 0 holds on rounds 1..6 except let's make seat 0 win more points:
      // On odd rounds actor=0, resister=1; on even rounds actor=1, resister=0.
      const resister = s.actor === 0 ? 1 : 0;
      if (r % 2 === 1) {
        // Resister (1) breaks -> teaser (0) gets +1
        s = must(s, resister, { t: 'broke' }, now + 5000);
        expect(s.roundOutcome).toBe('broke');
      } else {
        // Resister (0) holds full duration -> resister (0) gets +1
        now += s.durationMs;
        s = tick(s, now)!;
        expect(s).not.toBeNull();
        expect(s.roundOutcome).toBe('held');
      }
      expect(s.phase).toBe('resolved');
      s = must(s, 0, { t: 'next' }, now);
    }

    // Seat 0 won all 6 points (3 as teaser on odd rounds + 3 as holder on even rounds)
    expect(s.scores).toEqual([6, 0]);
    expect(s.phase).toBe('reward');
    expect(s.rewardActor).toBe(0);
    expect(s.rewardCard).not.toBeNull();
    expect(s.rewardCard!.heat).toBe(4); // max heat

    s = must(s, 0, { t: 'done' }, now);
    expect(s.phase).toBe('over');
    expect(s.endReason).toBe('rounds');
    expect(summary(publicView(s)).outcome?.winners).toEqual([0]);
  });

  it('scores both outcomes properly (timer complete -> holder, I broke -> teaser, skip -> neither)', () => {
    let s = init(players, makeSettings({ rounds: 6, ramp: false }, { heat: 2 }), 42, T0);
    // Round 1: actor 0, resister 1 -> timer expires -> resister (1) scores
    s = must(s, 0, { t: 'start' }, T0);
    expect(tick(s, T0 + 1000)).toBeNull(); // still running (assuming >= 30s)
    const afterTimer = tick(s, T0 + s.durationMs);
    expect(afterTimer).not.toBeNull();
    expect(afterTimer!.scores).toEqual([0, 1]);
    expect(afterTimer!.roundOutcome).toBe('held');

    s = must(afterTimer!, 1, { t: 'next' }, T0 + s.durationMs);
    // Round 2: actor 1, resister 0 -> resister 0 breaks -> teaser (1) scores
    s = must(s, 1, { t: 'start' }, T0 + 100_000);
    s = must(s, 0, { t: 'broke' }, T0 + 105_000);
    expect(s.scores).toEqual([0, 2]);
    expect(s.roundOutcome).toBe('broke');

    s = must(s, 0, { t: 'next' }, T0 + 105_000);
    // Round 3: skip -> no score added
    s = must(s, 0, { t: 'skip' }, T0 + 106_000);
    expect(s.scores).toEqual([0, 2]);
    expect(s.skipped).toEqual([1, 0]);
    expect(s.round).toBe(4);
  });

  it('advances steps via tick() for massage and countdown-tease rounds', () => {
    // Massage only
    let s = init(players, makeSettings({ rounds: 6, roundTypes: ['massage'], ramp: false }, { heat: 2 }), 5, T0);
    expect(s.card?.deck).toBe('massage');
    const steps = s.card!.stepsCount;
    expect(steps).toBeGreaterThanOrEqual(3);

    s = must(s, 0, { t: 'start' }, T0);
    expect(s.stepIndex).toBe(0);

    // Early tick stays at step 0
    expect(tick(s, T0 + 500)).toBeNull();

    // Advance into each step boundary
    const stepMs = s.durationMs / steps;
    for (let i = 1; i < steps; i++) {
      const next = tick(s, T0 + Math.floor(stepMs * i) + 10);
      expect(next, `step ${i}`).not.toBeNull();
      expect(next!.stepIndex).toBe(i);
      s = next!;
      // Calling tick again inside same step returns null
      expect(tick(s, T0 + Math.floor(stepMs * i) + 50)).toBeNull();
    }

    // Complete timer -> resolved
    const done = tick(s, T0 + s.durationMs);
    expect(done).not.toBeNull();
    expect(done!.phase).toBe('resolved');
    expect(done!.roundOutcome).toBe('held');

    // Countdown tease: escalates every 30s
    let ct = init(
      players,
      makeSettings({ rounds: 6, roundTypes: ['countdown-tease'], ramp: false }, { heat: 3 }),
      8,
      T0,
    );
    expect(ct.card?.deck).toBe('countdown-tease');
    ct = must(ct, 0, { t: 'start' }, T0);
    expect(ct.stepIndex).toBe(0);
    ct = tick(ct, T0 + 30_000)!;
    expect(ct).not.toBeNull();
    expect(ct.stepIndex).toBe(1);
    ct = tick(ct, T0 + 60_000)!;
    expect(ct).not.toBeNull();
    expect(ct.stepIndex).toBe(2);
  });

  it('ramps heat when ramp is on, stays at max heat when off, and allows heat nudges', () => {
    expect(scheduledHeat(1, 10, 4, true)).toBe(1);
    expect(scheduledHeat(10, 10, 4, true)).toBe(4);
    expect(scheduledHeat(1, 10, 4, false)).toBe(4);

    let s = init(players, makeSettings({ rounds: 10, ramp: true }, { heat: 3 }), 3, T0);
    expect(s.heat).toBe(1);
    expect(apply(s, 0, { t: 'heat', delta: -1 }, T0)).toBeNull();
    s = must(s, 1, { t: 'heat', delta: 1 });
    expect(s.heat).toBe(2);
    s = must(s, 0, { t: 'heat', delta: 1 });
    expect(s.heat).toBe(3);
    expect(apply(s, 0, { t: 'heat', delta: 1 }, T0)).toBeNull();
  });

  it('rejects illegal actions and supports leave()', () => {
    const sReady = init(players, makeSettings(), 11, T0);
    // Cannot broke, next, or done in ready
    expect(apply(sReady, 1, { t: 'broke' }, T0)).toBeNull();
    expect(apply(sReady, 0, { t: 'next' }, T0)).toBeNull();
    expect(apply(sReady, 0, { t: 'done' }, T0)).toBeNull();
    // Invalid seat
    expect(apply(sReady, 2, { t: 'start' }, T0)).toBeNull();
    expect(apply(sReady, -1, { t: 'start' }, T0)).toBeNull();

    const sActive = must(sReady, 0, { t: 'start' }, T0);
    // Cannot start again in active
    expect(apply(sActive, 0, { t: 'start' }, T0)).toBeNull();
    // Teaser (actor 0) CANNOT tap 'broke' (only resister 1 may)
    expect(apply(sActive, 0, { t: 'broke' }, T0 + 1000)).toBeNull();
    // Resister (1) CAN tap 'broke'
    const sRes = must(sActive, 1, { t: 'broke' }, T0 + 1000);
    // Cannot skip in resolved
    expect(apply(sRes, 0, { t: 'skip' }, T0 + 1000)).toBeNull();

    const ended = must(sRes, 0, { t: 'end' }, T0 + 1000);
    expect(ended.phase).toBe('over');
    expect(ended.endReason).toBe('ended');
    expect(apply(ended, 0, { t: 'next' }, T0 + 1000)).toBeNull();

    const left = leave(sActive, 1, T0 + 500)!;
    expect(left.phase).toBe('over');
    expect(left.endReason).toBe('left');
    expect(left.gone).toEqual([false, true]);
    expect(summary(publicView(left)).outcome?.winners).toEqual([0]);
  });

  it('never violates couple filters or selected round types over 200 seeds', () => {
    const allLimits = LIMITS.map((l) => l.id);
    const allProps = PROPS.map((p) => p.id);
    const bodies: Body[] = ['penis', 'vulva'];
    const pronouns: Pronoun[] = ['he', 'she', 'they'];

    for (let seed = 1; seed <= 200; seed++) {
      const r = makeRng(seed * 7919);
      const limits: LimitTag[] = allLimits.filter(() => r.int(3) === 0);
      const props: PropTag[] = allProps.filter(() => r.int(2) === 0);
      const maxHeat = (1 + r.int(4)) as Heat;
      const apart = r.int(2) === 0;
      const pickedTypes: RoundType[] = ALL_ROUND_TYPES.filter(() => r.int(2) === 0);
      const roundTypes = pickedTypes.length > 0 ? pickedTypes : [ALL_ROUND_TYPES[r.int(ALL_ROUND_TYPES.length)]!];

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

      const allowedTypes = new Set(roundTypes);
      const limitSet = new Set(limits);
      const propSet = new Set(props);
      let s = init(players, makeSettings({ rounds: 10, roundTypes, ramp: r.int(2) === 0 }, couple), seed, T0);
      let now = T0;
      let guard = 0;

      const checkCard = (cardId: string, actor: 0 | 1) => {
        const card = CARD_BY_ID.get(cardId)!;
        expect(card.heat).toBeLessThanOrEqual(maxHeat);
        for (const tag of card.tags ?? []) expect(limitSet.has(tag)).toBe(false);
        for (const prop of card.props ?? []) expect(propSet.has(prop)).toBe(true);
        if (apart) expect(card.where).not.toBe('together');
        else expect(card.where).not.toBe('apart');
        if (card.body?.a) expect(card.body.a).toBe(couple.partners[actor].body);
        if (card.body?.b) expect(card.body.b).toBe(couple.partners[actor === 0 ? 1 : 0].body);
      };

      while (s.phase !== 'over' && guard++ < 50) {
        if (s.phase === 'ready') {
          expect(allowedTypes.has(s.card!.deck)).toBe(true);
          checkCard(s.card!.id, s.actor);
          s = must(s, 0, { t: 'start' }, now);
        } else if (s.phase === 'active') {
          if (r.int(3) === 0) {
            s = must(s, s.actor === 0 ? 1 : 0, { t: 'broke' }, now + 5000);
          } else {
            now += s.durationMs;
            s = tick(s, now)!;
          }
        } else if (s.phase === 'resolved') {
          s = must(s, 0, { t: 'next' }, now);
        } else if (s.phase === 'reward') {
          if (s.rewardCard) checkCard(s.rewardCard.id, s.rewardActor);
          s = must(s, 0, { t: 'done' }, now);
        }
      }
    }
  });
});

describe('slow-burn views, parsing, and runner', () => {
  it('parseAction and parseView accept valid payloads and reject malformed ones', () => {
    expect(parseAction({ t: 'start' })).toEqual({ t: 'start' });
    expect(parseAction({ t: 'broke' })).toEqual({ t: 'broke' });
    expect(parseAction({ t: 'next' })).toEqual({ t: 'next' });
    expect(parseAction({ t: 'heat', delta: 1 })).toEqual({ t: 'heat', delta: 1 });
    for (const bad of [null, 'start', {}, { t: 'heat', delta: 2 }, { t: 'unknown' }]) {
      expect(parseAction(bad)).toBeNull();
    }

    let s = init(players, makeSettings({ roundTypes: ['massage'] }), 1, T0);
    s = must(s, 0, { t: 'start' }, T0);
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
    reject((v) => (v.pub.rounds = 12));
    reject((v) => (v.pub.heat = 9));
    reject((v) => (v.pub.card.id = 'nonexistent-card'));
    reject((v) => (v.pub.card.deck = 'statue'));
    reject((v) => (v.pub.stepIndex = 99));
    reject((v) => (v.pub.scores = [0]));
    reject((v) => (v.priv = { secret: 1 }));
    expect(parseView(null)).toBeNull();
  });

  it('plays full matches through MatchRunner in pass and online modes', () => {
    for (const mode of ['pass', 'online'] as const) {
      let now = T0;
      const settings = makeSettings({ rounds: 6, ramp: true }, { heat: 4 });
      const r = new MatchRunner(game, players, settings, {
        manual: true,
        now: () => now,
        seed: 99,
        mode,
      });
      let guard = 0;
      while (!r.over && guard++ < 100) {
        const pub = r.view(null).pub as ReturnType<typeof publicView>;
        expect(parseView(JSON.parse(JSON.stringify(r.view(0))))).not.toBeNull();
        if (pub.phase === 'ready') {
          expect(r.submit(0, { t: 'start' })).toBe(true);
        } else if (pub.phase === 'active') {
          const resister = pub.actor === 0 ? 1 : 0;
          if (guard % 5 === 0) {
            expect(r.submit(resister, { t: 'broke' })).toBe(true);
          } else if (guard % 7 === 0) {
            expect(r.submit(resister, { t: 'skip' })).toBe(true);
          } else {
            now += pub.timer!.limitMs;
            r.tick();
          }
        } else if (pub.phase === 'resolved') {
          expect(r.submit(0, { t: 'next' })).toBe(true);
        } else if (pub.phase === 'reward') {
          expect(r.submit(0, { t: 'done' })).toBe(true);
        }
      }
      expect(r.over).toBe(true);
      const sum = r.summary();
      expect(sum.outcome).not.toBeNull();
      expect(sum.outcome!.winners.length).toBeGreaterThanOrEqual(1);
      r.stop();
    }
  });

  it('game definition flags and settings parser match spec', () => {
    expect(game.id).toBe('slow-burn');
    expect(game.order).toBe(40);
    expect(game.minPlayers).toBe(2);
    expect(game.maxPlayers).toBe(2);
    expect(game.passAndPlay).toBe(true);
    expect(game.hiddenInfo).toBe(false);
    expect(game.settings.defaults.rounds).toBe(10);
    expect(game.settings.defaults.roundTypes).toEqual(ALL_ROUND_TYPES);
    expect(game.settings.parse({ rounds: 99, roundTypes: ['bad'], ramp: 'nope', couple: null })).toEqual(
      game.settings.defaults,
    );
    expect(game.settings.parse({ rounds: 16, roundTypes: ['statue', 'massage', 'statue'], ramp: false })).toEqual({
      couple: DEFAULT_COUPLE,
      rounds: 16,
      roundTypes: ['statue', 'massage'],
      ramp: false,
    });
  });
});

// ---- give / receive direction tags -------------------------------------------------------------

describe('direction tags', () => {
  const VALID_DIRS = ['ab', 'ba', 'mutual', 'talk'];

  it('every directional tag on every card has an explicit, valid dir', () => {
    for (const c of CARDS) {
      for (const t of (c.tags ?? []).filter(isDirTag)) {
        expect(VALID_DIRS, `${c.id} dir for ${t}`).toContain(c.dir?.[t]);
      }
      for (const k of Object.keys(c.dir ?? {})) {
        expect(c.tags ?? [], `${c.id} has dir for untagged ${k}`).toContain(k);
      }
    }
  });

  function coupleWith(t: (typeof DIR_TAGS)[number], p0: Pref, p1: Pref): CoupleSetup {
    return parseCouple({
      ...DEFAULT_COUPLE,
      heat: 4,
      partners: [
        { ...DEFAULT_COUPLE.partners[0], prefs: { [t]: p0 } },
        { ...DEFAULT_COUPLE.partners[1], prefs: { [t]: p1 } },
      ],
    });
  }

  const PREF_PAIRS: [Pref, Pref][] = [
    ['give', 'receive'],
    ['receive', 'give'],
    ['none', 'both'],
    ['both', 'none'],
  ];

  it('eligible cards pass dirAllowed for the real actor, for both seats', () => {
    for (const t of DIR_TAGS) {
      for (const [p0, p1] of PREF_PAIRS) {
        const couple = coupleWith(t, p0, p1);
        for (const actor of [0, 1] as const) {
          const a = couple.partners[actor];
          const b = couple.partners[actor === 0 ? 1 : 0];
          for (const c of eligible(CARDS, couple, actor)) {
            for (const tag of (c.tags ?? []).filter(isDirTag)) {
              if (tag !== t) continue;
              expect(dirAllowed(tag, c.dir?.[tag] ?? 'ab', a, b), `${c.id} ${t} ${p0}/${p1} actor ${actor}`).toBe(true);
            }
          }
        }
      }
    }
  });

  it('drawn round and reward cards respect directions for the teaser / the winner', () => {
    for (const t of DIR_TAGS) {
      for (const [p0, p1] of PREF_PAIRS) {
        const couple = coupleWith(t, p0, p1);
        for (let seed = 1; seed <= 12; seed++) {
          let st = init(players, makeSettings({ rounds: 6 }, couple), seed, T0);
          const check = (id: string, actor: 0 | 1) => {
            const c = CARD_BY_ID.get(id)!;
            const a = couple.partners[actor];
            const b = couple.partners[actor === 0 ? 1 : 0];
            for (const tag of (c.tags ?? []).filter(isDirTag)) {
              expect(dirAllowed(tag, c.dir?.[tag] ?? 'ab', a, b), `${id} ${t} ${p0}/${p1} actor ${actor} seed ${seed}`).toBe(true);
            }
          };
          for (let guard = 0; guard < 40 && st.phase !== 'over' && st.phase !== 'reward'; guard++) {
            if (st.card) check(st.card.id, st.actor);
            if (st.phase === 'ready') st = must(st, 0, { t: 'start' });
            else if (st.phase === 'active') st = must(st, st.actor === 0 ? 1 : 0, { t: 'broke' });
            else if (st.phase === 'resolved') st = must(st, 0, { t: 'next' });
          }
          if (st.phase === 'reward' && st.rewardCard) check(st.rewardCard.id, st.rewardActor);
        }
      }
    }
  });
});

describe('physical access', () => {
  const withAccess = (flags: [AccessFlag[], AccessFlag[]], over: Partial<CoupleSetup> = {}): CoupleSetup =>
    parseCouple({
      ...DEFAULT_COUPLE,
      heat: 4,
      ...over,
      partners: [
        { ...DEFAULT_COUPLE.partners[0], ...(flags[0].length ? { access: flags[0] } : {}) },
        { ...DEFAULT_COUPLE.partners[1], ...(flags[1].length ? { access: flags[1] } : {}) },
      ],
    });

  it('every needs / forAccess value is valid', () => {
    for (const c of CARDS) {
      for (const role of ['a', 'b'] as const) {
        for (const n of c.needs?.[role] ?? []) expect(NEEDS, `${c.id} needs.${role}`).toContain(n);
        const f = c.forAccess?.[role];
        if (f) expect(ACCESS_FLAGS, `${c.id} forAccess.${role}`).toContain(f);
      }
    }
  });

  it('tags needs on the physical decks and ships access cards for every flag', () => {
    expect(CARDS.filter((c) => c.needs).length).toBeGreaterThan(300);
    for (const f of ACCESS_FLAGS.filter((x) => x !== 'noPenetration')) {
      expect(CARDS.filter((c) => c.forAccess?.a === f || c.forAccess?.b === f).length, f).toBeGreaterThanOrEqual(5);
    }
    expect(CARDS.filter((c) => c.forAccess).length).toBeGreaterThanOrEqual(40);
  });

  it('drawn round and reward cards satisfy accessAllowed for the real actor, per flag and seat', () => {
    for (const flag of ACCESS_FLAGS) {
      for (const seat of [0, 1] as const) {
        for (let seed = 1; seed <= 40; seed++) {
          const flags: [AccessFlag[], AccessFlag[]] = seat === 0 ? [[flag], []] : [[], [flag]];
          const couple = withAccess(flags, { apart: seed % 3 === 0 });
          let st = init(players, makeSettings({ rounds: 10 }, couple), seed, T0);
          const check = (id: string, actor: 0 | 1) => {
            const c = CARD_BY_ID.get(id)!;
            expect(accessAllowed(c, couple, actor), `${id} ${flag} seat ${seat} actor ${actor}`).toBe(true);
          };
          for (let guard = 0; guard < 80 && st.phase !== 'over'; guard++) {
            if (st.card) check(st.card.id, st.actor);
            if (st.phase === 'ready') st = must(st, 0, { t: 'start' });
            else if (st.phase === 'active') st = must(st, st.actor === 0 ? 1 : 0, { t: 'broke' });
            else if (st.phase === 'resolved') st = must(st, 0, { t: 'next' });
            else if (st.phase === 'reward') {
              if (st.rewardCard) check(st.rewardCard.id, st.rewardActor);
              st = must(st, 0, { t: 'done' });
            }
          }
        }
      }
    }
  });

  it('forAccess cards only appear when their partner has the flag, and exist when they do', () => {
    for (const flag of ACCESS_FLAGS) {
      const plain = withAccess([[], []]);
      for (const actor of [0, 1] as const) {
        expect(eligible(CARDS, plain, actor).some((c) => c.forAccess), `${flag} none`).toBe(false);
        const flags: [AccessFlag[], AccessFlag[]] = [[], []];
        flags[actor === 0 ? 1 : 0] = [flag]; // the partner (b) has it
        const hasB = withAccess(flags);
        for (const c of eligible(CARDS, hasB, actor)) {
          if (c.forAccess?.b) expect(c.forAccess.b).toBe(flag);
          expect(c.forAccess?.a).toBeUndefined();
        }
        if (flag !== 'noPenetration') {
          expect(eligible(CARDS, hasB, actor).some((c) => c.forAccess?.b === flag), `${flag} b actor ${actor}`).toBe(true);
        }
      }
      for (const actor of [0, 1] as const) {
        const flags: [AccessFlag[], AccessFlag[]] = [[], []];
        flags[actor] = [flag]; // the actor (a) has it
        const hasA = withAccess(flags);
        expect(eligible(CARDS, hasA, actor).some((c) => c.forAccess?.a === flag), `${flag} a actor ${actor}`).toBe(true);
      }
    }
  });

  it('mobility on one partner still leaves healthy pools at every heat', () => {
    const rows: string[] = [];
    for (const seat of [0, 1] as const) {
      for (const apart of [false, true]) {
        for (const h of [1, 2, 3, 4] as const) {
          const couple = withAccess(seat === 0 ? [['mobility'], []] : [[], ['mobility']], { apart, heat: h });
          for (const actor of [0, 1] as const) {
            const counts = ALL_ROUND_TYPES.map((rt) => `${rt}=${eligible(DECKS[rt], couple, actor, { minHeat: h }).length}`);
            const rw = eligible(REWARD_CARDS, couple, actor, { minHeat: h }).length;
            rows.push(`mobility seat ${seat} ${apart ? 'apart' : 'together'} heat ${h} actor ${actor}: ${counts.join(' ')} reward=${rw}`);
            for (const rt of ALL_ROUND_TYPES) {
              expect(eligible(DECKS[rt], couple, actor, { minHeat: h }).length, `${rt} h${h} ${apart}`).toBeGreaterThanOrEqual(12);
            }
            expect(rw, `reward h${h}`).toBeGreaterThanOrEqual(6);
          }
        }
      }
    }
    console.log(rows.join('\n'));
  });

  it('hands or stamina on a partner still leaves every deck well stocked at every heat', () => {
    for (const flag of ['hands', 'stamina'] as const) {
      for (const seat of [0, 1] as const) {
        for (const actor of [0, 1] as const) {
          for (const apart of [false, true]) {
            for (const h of [1, 2, 3, 4] as const) {
              const couple = withAccess(seat === 0 ? [[flag], []] : [[], [flag]], { apart, heat: h });
              const min = apart ? 4 : flag === 'hands' ? 10 : 15;
              for (const rt of ALL_ROUND_TYPES) {
                expect(
                  eligible(DECKS[rt], couple, actor, { minHeat: h }).length,
                  `${flag} seat ${seat} actor ${actor} ${rt} h${h} ${apart ? 'apart' : 'together'}`,
                ).toBeGreaterThanOrEqual(min);
              }
            }
          }
        }
      }
    }
  });

  it('low stamina shortens the timer through cardSecs', () => {
    const plain = init(players, makeSettings({ roundTypes: ['countdown-tease'] }, withAccess([[], []], { heat: 2 })), 3, T0);
    const tired = init(players, makeSettings({ roundTypes: ['countdown-tease'] }, withAccess([[], ['stamina']], { heat: 2 })), 3, T0);
    expect(plain.card!.secs).toBeGreaterThan(60);
    expect(tired.card!.secs).toBeLessThanOrEqual(45);
    expect(tired.durationMs).toBe(tired.card!.secs * 1000);
  });
});

describe('numb below the waist (feel map)', () => {
  it('every round-type deck keeps at least 15 eligible cards at heats 3 and 4, none touching a numb zone', () => {
    const numb = { genitals: 'none', bum: 'none', thighs: 'none', legs: 'none', feet: 'none' } as const;
    const base = parseCouple({ ...DEFAULT_COUPLE, heat: 4 });
    const couple: CoupleSetup = {
      ...base,
      partners: [base.partners[0], { ...base.partners[1], access: ['mobility'], feel: { ...numb } }],
    };
    const rows: string[] = [];
    for (const rt of ALL_ROUND_TYPES) {
      for (const h of [3, 4] as const) {
        const pool = eligible(DECKS[rt], couple, 0, { minHeat: h, heat: h });
        rows.push(`${rt} h${h}=${pool.length}`);
        for (const c of pool) {
          for (const z of touchedZones(c).b) expect(feelOf(couple.partners[1], z), `${c.id} touches ${z}`).not.toBe('none');
        }
      }
    }
    for (const h of [3, 4] as const) {
      const n = eligible(REWARD_CARDS, couple, 0, { minHeat: h, heat: h }).length;
      rows.push(`reward h${h}=${n}`);
      expect(n, `reward h${h}`).toBeGreaterThanOrEqual(5);
    }
    console.log(rows.join(' '));
    for (const r of rows) if (!r.startsWith('reward')) expect(Number(r.split('=')[1]), r).toBeGreaterThanOrEqual(15);
  });
});

describe("Partner's choice tokens", () => {
  /** Seat 0 (teaser) skips round 1, so seat 1 holds a token; round 2 has seat 1 as teaser, then seat 0 is teaser in round 3. */
  function withToken(mode: 'online' | 'pass' = 'online', couple: Partial<CoupleSetup> = {}, seed = 7) {
    let s = init(players, makeSettings({}, couple), seed, T0, mode);
    s = must(s, 0, { t: 'skip' });
    expect(s.forfeits).toEqual([0, 1]);
    expect(s.actor).toBe(1);
    // seat 1 is now the teaser; seat 1 holds the token, so go on until seat 0 is the teaser again
    s = must(s, 1, { t: 'start' });
    s = must(s, 0, { t: 'broke' });
    s = must(s, 0, { t: 'next' });
    expect(s.actor).toBe(0);
    expect(s.phase).toBe('ready');
    expect(s.forfeits).toEqual([0, 1]);
    return s;
  }

  it('skipping earns the other partner a token and leaves willpower scores alone', () => {
    let s = init(players, makeSettings(), 5, T0);
    s = must(s, 0, { t: 'skip' });
    expect(s.forfeits).toEqual([0, 1]);
    expect(s.scores).toEqual([0, 0]);
    s = must(s, 1, { t: 'start' });
    s = must(s, 1, { t: 'skip' }); // teaser skipping mid-timer gives the resister the token
    expect(s.forfeits).toEqual([1, 1]);
    expect(s.scores).toEqual([0, 0]);
  });

  it('the resister spends a token while the card shows and picks one of 3 same-type cards', () => {
    let s = withToken();
    const before = s.card!;
    expect(apply(s, 0, { t: 'spend' }, T0)).toBeNull(); // the teacher cannot spend on their own card
    s = must(s, 1, { t: 'spend' });
    expect(s.phase).toBe('choosing');
    expect(s.forfeits).toEqual([0, 0]);
    expect(s.options).toHaveLength(CHOICE_OPTIONS);
    expect(new Set(s.options).size).toBe(CHOICE_OPTIONS);
    for (const id of s.options) {
      expect(CARD_BY_ID.get(id)!.deck).toBe(before.deck);
      expect(id).not.toBe(before.id);
    }
    expect(apply(s, 0, { t: 'start' }, T0)).toBeNull(); // no starting while choosing
    expect(apply(s, 0, { t: 'skip' }, T0)).toBeNull();
    expect(apply(s, 0, { t: 'pickFor', id: s.options[0]! }, T0)).toBeNull(); // only the chooser picks
    expect(apply(s, 1, { t: 'pickFor', id: before.id }, T0)).toBeNull(); // must be one of the offered
    const pickId = s.options[1]!;
    s = must(s, 1, { t: 'pickFor', id: pickId });
    expect(s.phase).toBe('ready');
    expect(s.card).toMatchObject({ id: pickId, deck: before.deck, chosenBy: 1 });
    expect(s.usedIds).toContain(pickId);
    expect(s.durationMs).toBe(s.card!.secs * 1000);
    expect(must(s, 0, { t: 'start' }).phase).toBe('active');
  });

  it('cannot spend without a token, twice, once the timer runs, or on the reward card', () => {
    const none = init(players, makeSettings(), 3, T0);
    expect(apply(none, 1, { t: 'spend' }, T0)).toBeNull();
    const s = withToken();
    const c = must(s, 1, { t: 'spend' });
    expect(apply(c, 1, { t: 'spend' }, T0)).toBeNull();
    const started = must(s, 0, { t: 'start' });
    expect(apply(started, 1, { t: 'spend' }, T0)).toBeNull();
    const resolved = must(started, 1, { t: 'broke' });
    expect(apply(resolved, 1, { t: 'spend' }, T0)).toBeNull();
    const reward = { ...resolved, phase: 'reward' as const, card: null };
    expect(apply(reward, 1, { t: 'spend' }, T0)).toBeNull();
    // after a pick the token is gone, so a second spend on the same card fails
    const picked = must(c, 1, { t: 'pickFor', id: c.options[0]! });
    expect(apply(picked, 1, { t: 'spend' }, T0)).toBeNull();
  });

  it('skipping a chosen card gives the token back', () => {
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

    const pass = must(withToken('pass'), 1, { t: 'spend' });
    expect(publicView(pass).options).toEqual(pass.options);
    expect(privateView(pass, 1)).toBeNull();
    const pv = JSON.parse(JSON.stringify({ pub: publicView(pass), priv: null }));
    expect(parseView(pv)).toEqual(pv);
  });

  it('offered cards respect the teaser filters and change with the heat', () => {
    const couple = parseCouple({
      heat: 4,
      partners: [
        { name: 'A', body: 'vulva', access: ['mobility'], feel: { genitals: 'none' }, prefs: { oral: 'none' } },
        { name: 'B', body: 'penis', limits: ['anal'] },
      ],
    });
    for (let seed = 1; seed <= 25; seed++) {
      let s = init(players, makeSettings({ ramp: false }, couple), seed, T0);
      s = must(s, 0, { t: 'skip' });
      s = must(s, 1, { t: 'skip' });
      s = must(s, 0, { t: 'skip' });
      const resister: 0 | 1 = s.actor === 0 ? 1 : 0;
      expect(s.forfeits[resister]).toBeGreaterThan(0);
      s = must(s, resister, { t: 'spend' });
      const allowed = new Set(eligible(DECKS[s.card!.deck], s.settings.couple, s.actor).map((c) => c.id));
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
    const rewardId = REWARD_CARDS[0]!.id;
    const v = JSON.parse(JSON.stringify({ pub: publicView(on), priv: { options: [rewardId] } }));
    expect(parseView(v)).toBeNull(); // options must be round cards
    const other = ALL_ROUND_TYPES.find((t) => t !== on.card!.deck)!;
    const w = JSON.parse(JSON.stringify({ pub: publicView(on), priv: { options: [DECKS[other][0]!.id] } }));
    expect(parseView(w)).toBeNull(); // and of the card's round type
    const x = JSON.parse(JSON.stringify({ pub: { ...publicView(on), chooser: null }, priv: null }));
    expect(parseView(x)).toBeNull(); // choosing needs a chooser
    const y = JSON.parse(JSON.stringify({ pub: { ...publicView(withToken()), forfeits: [0] }, priv: null }));
    expect(parseView(y)).toBeNull();
  });

  it('leftover tokens show as favours in the final summary', () => {
    let s = init(players, makeSettings(), 9, T0);
    s = must(s, 0, { t: 'skip' });
    const over = must(s, 0, { t: 'end' });
    expect(summary(publicView(over)).outcome?.text).toContain('favours');
  });

  it('plays full matches through MatchRunner with tokens spent', () => {
    for (const mode of ['pass', 'online'] as const) {
      let now = T0;
      const settings = makeSettings({ rounds: 6, ramp: true }, { heat: 4 });
      const r = new MatchRunner(game, players, settings, { manual: true, now: () => now, seed: 21, mode });
      let guard = 0;
      let spent = 0;
      let picked = 0;
      while (!r.over && guard++ < 200) {
        const pub = r.view(null).pub as ReturnType<typeof publicView>;
        const resister = pub.actor === 0 ? 1 : 0;
        expect(parseView(JSON.parse(JSON.stringify(r.view(0))))).not.toBeNull();
        expect(parseView(JSON.parse(JSON.stringify(r.view(1))))).not.toBeNull();
        if (pub.phase === 'ready') {
          if (guard === 1) {
            expect(r.submit(pub.actor, { t: 'skip' })).toBe(true);
          } else if (pub.forfeits[resister] > 0 && !pub.card!.chosenBy && spent < 2) {
            expect(r.submit(resister, { t: 'spend' })).toBe(true);
            spent++;
          } else {
            expect(r.submit(0, { t: 'start' })).toBe(true);
          }
        } else if (pub.phase === 'choosing') {
          const opts = pub.options ?? (r.view(pub.chooser!).priv as { options: string[] }).options;
          expect(r.submit(pub.chooser!, { t: 'pickFor', id: opts[0]! })).toBe(true);
          picked++;
        } else if (pub.phase === 'active') {
          now += pub.timer!.limitMs;
          r.tick();
        } else if (pub.phase === 'resolved') {
          expect(r.submit(0, { t: 'next' })).toBe(true);
        } else if (pub.phase === 'reward') {
          expect(r.submit(0, { t: 'done' })).toBe(true);
        }
      }
      expect(r.over).toBe(true);
      expect(spent).toBeGreaterThan(0);
      expect(picked).toBe(spent);
      r.stop();
    }
  });
});

describe('polish: skip rule, round log, quiet', () => {
  it('a resister who skips mid-round earns the teaser a token, not a willpower drop (skip is never a free escape)', () => {
    let s = init(players, makeSettings({ ramp: false }), 21, T0);
    expect(s.actor).toBe(0);
    s = must(s, 0, { t: 'start' }, T0);
    s = must(s, 1, { t: 'skip' }, T0 + 12_400); // seat 1 (resister) stops after 12 s
    expect(s.scores).toEqual([0, 0]);
    expect(s.forfeits).toEqual([1, 0]);
    expect(s.skipped).toEqual([0, 1]);
    expect(s.log).toHaveLength(1);
    expect(s.log[0]).toMatchObject({ a: 0, o: 'skip', s: 12 });
    // The teaser stopping instead gives the resister the token.
    let t = init(players, makeSettings({ ramp: false }), 21, T0);
    t = must(t, 0, { t: 'start' }, T0);
    t = must(t, 0, { t: 'skip' }, T0 + 5_000);
    expect(t.forfeits).toEqual([0, 1]);
    expect(t.scores).toEqual([0, 0]);
  });

  it('logs held and broken rounds with how long the resister lasted', () => {
    let s = init(players, makeSettings({ ramp: false, roundTypes: ['no-hands'] }), 4, T0);
    const secs = s.card!.secs;
    s = must(s, 0, { t: 'start' }, T0);
    s = must(s, 1, { t: 'broke' }, T0 + 7_900);
    expect(s.log).toEqual([{ d: 'no-hands', a: 0, o: 'broke', s: 7 }]);
    s = must(s, 0, { t: 'next' }, T0 + 9_000);
    const secs2 = s.card!.secs;
    s = must(s, 1, { t: 'start' }, T0 + 10_000);
    s = tick(s, T0 + 10_000 + secs2 * 1000)!;
    expect(s.phase).toBe('resolved');
    expect(s.log[1]).toEqual({ d: 'no-hands', a: 1, o: 'held', s: secs2 });
    expect(secs).toBeGreaterThan(0);
    // skipping before the timer starts logs 0 s
    s = must(s, 0, { t: 'next' });
    s = must(s, 0, { t: 'skip' });
    expect(s.log[2]).toMatchObject({ o: 'skip', s: 0 });

    const st = holdouts(s.log);
    expect(st[1]).toEqual({ held: 0, broke: 1, made: 0, secs: 7 });
    expect(st[0]).toEqual({ held: 1, broke: 0, made: 1, secs: secs2 });
    expect(longestHold(s.log)).toEqual(secs2 > 7 ? s.log[1] : s.log[0]);
  });

  it('the log travels in the public view and parseView rejects a malformed one', () => {
    let s = init(players, makeSettings(), 8, T0);
    s = must(s, 0, { t: 'start' }, T0);
    s = must(s, 1, { t: 'broke' }, T0 + 3_000);
    const pub = publicView(s);
    expect(pub.log).toHaveLength(1);
    expect(parseView({ pub, priv: null })?.pub.log).toEqual(pub.log);
    expect(parseView({ pub: { ...pub, log: [{ d: 'nope', a: 0, o: 'held', s: 1 }] }, priv: null })).toBeNull();
    expect(parseView({ pub: { ...pub, log: [{ d: 'statue', a: 2, o: 'held', s: 1 }] }, priv: null })).toBeNull();
    expect(parseView({ pub: { ...pub, log: [{ d: 'statue', a: 0, o: 'won', s: 1 }] }, priv: null })).toBeNull();
    expect(parseView({ pub: { ...pub, log: [{ d: 'statue', a: 0, o: 'held', s: -1 }] }, priv: null })).toBeNull();
    expect(parseView({ pub: { ...pub, log: 'x' }, priv: null })).toBeNull();
    expect(parseView({ pub: { ...pub, log: new Array(17).fill(pub.log[0]) }, priv: null })).toBeNull();
  });

  it('a full 16-round public view with the log stays small', () => {
    let s = init(players, makeSettings({ rounds: 16 }), 2, T0);
    let now = T0;
    while (s.phase !== 'reward' && s.phase !== 'over') {
      if (s.phase === 'ready') s = must(s, 0, { t: 'start' }, (now += 1000));
      else if (s.phase === 'active') s = must(s, s.actor === 0 ? 1 : 0, { t: 'broke' }, (now += 30_000));
      else if (s.phase === 'resolved') s = must(s, 0, { t: 'next' }, (now += 1000));
    }
    expect(s.log).toHaveLength(16);
    expect(jsonSize(publicView(s))).toBeLessThan(4096);
  });

  it('only a Partner\'s choice pick is a real turn; everything else is quiet (no turn banner)', () => {
    let s = init(players, makeSettings(), 7, T0);
    expect(summary(publicView(s)).quiet).toBe(true); // ready: either partner lights the candle
    s = must(s, 0, { t: 'start' });
    const active = summary(publicView(s));
    expect(active.toAct).toEqual([1]);
    expect(active.quiet).toBe(true); // the candle is burning: no banner over the card
    s = must(s, 1, { t: 'broke' });
    expect(summary(publicView(s)).quiet).toBe(true); // resolved: Next is for either partner
    // a token pick is a real turn
    let c = init(players, makeSettings(), 7, T0);
    c = must(c, 0, { t: 'skip' });
    c = must(c, 1, { t: 'start' });
    c = must(c, 0, { t: 'broke' });
    c = must(c, 0, { t: 'next' });
    c = must(c, 1, { t: 'spend' });
    const choosing = summary(publicView(c));
    expect(choosing.toAct).toEqual([1]);
    expect(choosing.quiet).toBe(false);
  });
});

describe('polish: results title and request wording', () => {
  it('strips the "Winner\'s request:" lead-in from every reward card', () => {
    for (const c of REWARD_CARDS) {
      const t = requestText(c.text);
      expect(t.startsWith("Winner's request"), c.id).toBe(false);
      expect(t.charAt(0), c.id).toBe(t.charAt(0).toUpperCase());
    }
    expect(requestText("Winner's request: {b} kisses {a}.")).toBe('{b} kisses {a}.');
  });

  it('titles the results with the winner and score, or a tie', () => {
    const pub = (scores: [number, number]) => ({ ...publicView(init(players, makeSettings(), 1, T0)), scores });
    const ctx = (scores: [number, number], winners: number[]) => ({ pub: pub(scores), outcome: { winners }, players, localSeats: [0, 1] });
    expect(resultsTitle(ctx([6, 4], [0]))).toBe('Alex wins 6–4');
    expect(resultsTitle(ctx([2, 5], [1]))).toBe('Sam wins 5–2');
    expect(resultsTitle(ctx([5, 5], [0, 1]))).toBe('A tie, 5–5');
    expect(game.resultsTitle).toBe(resultsTitle);
  });
});
