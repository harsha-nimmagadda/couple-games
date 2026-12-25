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
import { makeRng } from '../src/games/rng';
import type { PlayerInfo } from '../src/games/types';
import { jsonSize } from '../src/games/util';
import game from '../src/games/closer';
import { CARD_BY_ID, CARDS, CARDS_BY_DECK, DECK_IDS, type DeckId } from '../src/games/closer/decks';
import {
  apply,
  buildCloserDeck,
  FINALE_SECS,
  init,
  leave,
  parseAction,
  parseSettings,
  parseView,
  privateView,
  publicView,
  summary,
  type CloserAction,
  type CloserSettings,
  type CloserState,
} from '../src/games/closer/engine';
import {
  clearSavedCards,
  loadSavedCards,
  parseSavedCards,
  removeSavedCard,
  saveCardLocally,
  SAVED_STORAGE_KEY,
} from '../src/games/closer/saved';
import { accessAllowed, dirAllowed, eligible, NEEDS } from '../src/couple/content';
import { ACCESS_FLAGS, DIR_TAGS, isDirTag, parseCouple, type AccessFlag, type DirTag } from '../src/couple/setup';
import { MatchRunner } from '../src/shell/runner';
import { fill } from '../src/couple/content';
import { savedPages } from '../src/games/closer/results';
import { ARC_LABEL } from '../src/games/closer/decks';

const T0 = 1_000_000;
const players: PlayerInfo[] = [
  { seat: 0, name: 'Alex', kind: 'human' },
  { seat: 1, name: 'Sam', kind: 'human' },
];

function must(s: CloserState, seat: number, a: CloserAction, now = T0): CloserState {
  const next = apply(s, seat, a, now);
  expect(next, `${JSON.stringify(a)} by ${seat} in ${s.phase}`).not.toBeNull();
  return next!;
}

function makeSettings(overrides: Partial<CloserSettings> = {}, coupleOverrides: Partial<CoupleSetup> = {}): CloserSettings {
  return {
    decks: [...DECK_IDS],
    length: 24,
    eyeContactFinale: true,
    ...overrides,
    couple: {
      ...DEFAULT_COUPLE,
      ...coupleOverrides,
    },
  };
}

describe('closer content sanity', () => {
  it('has unique ids and at least 80 cards in every standard deck', () => {
    const ids = CARDS.map((c) => c.id);
    expect(new Set(ids).size).toBe(CARDS.length);
    for (const deckId of DECK_IDS) {
      expect(CARDS_BY_DECK[deckId].length, `${deckId} count`).toBeGreaterThanOrEqual(deckId === 'tiny-acts' ? 50 : 80);
    }
  });

  it('keeps non-desire decks mostly heat 1 and desire cards strictly heat 2-4', () => {
    for (const deckId of DECK_IDS) {
      const cards = CARDS_BY_DECK[deckId];
      if (deckId === 'desire') {
        expect(cards.every((c) => c.heat >= 2 && c.heat <= 4)).toBe(true);
        for (const h of [2, 3, 4] as const) {
          expect(cards.filter((c) => c.heat === h).length, `desire heat ${h}`).toBeGreaterThanOrEqual(40);
        }
      } else {
        const heat1Count = cards.filter((c) => c.heat === 1).length;
        expect(heat1Count, `${deckId} heat 1 count`).toBeGreaterThanOrEqual(deckId === 'tiny-acts' ? 50 : 80);
      }
    }
  });

  it('has enough eligible cards per heat for a default couple, together and apart', () => {
    for (const apart of [false, true]) {
      const couple = { ...DEFAULT_COUPLE, apart, heat: 4 as Heat };
      const count = (deck: DeckId, heat: Heat) => eligible(CARDS_BY_DECK[deck], couple, 0).filter((c) => c.heat === heat).length;
      for (const deck of ['spark', 'us', 'deeper', 'future'] as const) {
        expect(count(deck, 1), `${deck} h1 apart=${apart}`).toBeGreaterThanOrEqual(80);
      }
      expect(count('tiny-acts', 1), `tiny-acts h1 apart=${apart}`).toBeGreaterThanOrEqual(apart ? 35 : 50);
      for (const h of [2, 3, 4] as const) {
        expect(count('desire', h), `desire h${h} apart=${apart}`).toBeGreaterThanOrEqual(40);
      }
    }
  });

  it('has together, apart, and timed cards in tiny-acts', () => {
    const ta = CARDS_BY_DECK['tiny-acts'];
    expect(ta.some((c) => c.where === 'together')).toBe(true);
    expect(ta.filter((c) => c.where === 'apart').length).toBeGreaterThanOrEqual(25);
    expect(ta.some((c) => typeof c.secs === 'number' && c.secs >= 120)).toBe(true);
    expect(ta.filter((c) => typeof c.secs === 'number').length).toBeGreaterThanOrEqual(10);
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

describe('closer arc ordering, deck selection, and heat filters', () => {
  it('orders cards in a gentle arc from light to deep to warm finish', () => {
    for (const length of [12, 24, 36] as const) {
      const deck = buildCloserDeck(makeRng(42), makeSettings({ length }, { heat: 4 }));
      expect(deck).toHaveLength(length);
      const arcs = deck.map((c) => c.arc);

      const firstDeep = arcs.indexOf('deep');
      const lastLight = arcs.lastIndexOf('light');
      const firstWarm = arcs.indexOf('warm');
      const lastDeep = arcs.lastIndexOf('deep');

      expect(arcs[0]).toBe('light');
      expect(arcs[arcs.length - 1]).toBe('warm');
      expect(lastLight).toBeLessThan(firstDeep);
      expect(lastDeep).toBeLessThan(firstWarm);
    }
  });

  it('respects multi-select deck choices and mixes selected decks', () => {
    const chosen: DeckId[] = ['spark', 'us', 'future'];
    const deck = buildCloserDeck(makeRng(17), makeSettings({ decks: chosen, length: 24 }));
    expect(deck).toHaveLength(24);
    const chosenSet = new Set(chosen);
    for (const c of deck) {
      expect(chosenSet.has(c.deck)).toBe(true);
    }
    const represented = new Set(deck.map((c) => c.deck));
    expect(represented).toEqual(chosenSet);
  });

  it('filters Desire cards strictly by couple heat', () => {
    const sHeat1 = init(players, makeSettings({ decks: ['desire'], length: 12 }, { heat: 1 }), 5, T0);
    expect(sHeat1.phase).toBe('over');
    expect(sHeat1.endReason).toBe('empty');
    expect(sHeat1.queue).toEqual([]);

    const deckHeat2 = buildCloserDeck(makeRng(5), makeSettings({ decks: ['desire'], length: 24 }, { heat: 2 }));
    expect(deckHeat2.length).toBeGreaterThan(0);
    expect(deckHeat2.every((c) => c.deck === 'desire' && c.heat === 2)).toBe(true);

    const deckHeat3 = buildCloserDeck(makeRng(5), makeSettings({ decks: ['desire'], length: 24 }, { heat: 3 }));
    expect(deckHeat3.length).toBe(24);
    expect(deckHeat3.every((c) => c.deck === 'desire' && c.heat <= 3)).toBe(true);
    expect(deckHeat3.some((c) => c.heat === 3)).toBe(true);
  });

  it('never violates couple filters over 200 random seeds and setups', () => {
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
      const decks = DECK_IDS.filter(() => r.int(2) === 0);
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

      const settings = makeSettings({ decks: decks.length ? decks : ['spark'], length: 24 }, couple);
      const built = buildCloserDeck(makeRng(seed), settings);
      const limitSet = new Set(limits);
      const propSet = new Set(props);

      expect(new Set(built.map((c) => c.id)).size).toBe(built.length);
      for (const card of built) {
        expect(card.heat).toBeLessThanOrEqual(maxHeat);
        for (const tag of card.tags ?? []) expect(limitSet.has(tag)).toBe(false);
        for (const prop of card.props ?? []) expect(propSet.has(prop)).toBe(true);
        if (apart) expect(card.where).not.toBe('together');
        else expect(card.where).not.toBe('apart');
        if (card.body?.a) {
          expect(card.body.a).toBe(couple.partners[0].body);
          expect(card.body.a).toBe(couple.partners[1].body);
        }
        if (card.body?.b) {
          expect(card.body.b).toBe(couple.partners[0].body);
          expect(card.body.b).toBe(couple.partners[1].body);
        }
      }
    }
  });
});

describe('closer rules, skip, save, and finale', () => {
  it('alternates who goes first, has no scores, and supports skip + save', () => {
    let s = init(players, makeSettings({ length: 12, eyeContactFinale: false }, { heat: 3 }), 11, T0);
    expect(s.phase).toBe('card');
    expect(s.firstActor).toBe(0);
    expect(summary(publicView(s)).scores).toBeUndefined();

    // Save first card (toggles on) and then unsave and re-save
    const firstId = s.queue[0]!;
    s = must(s, 0, { t: 'save' });
    expect(s.savedIds).toEqual([firstId]);
    s = must(s, 1, { t: 'save' });
    expect(s.savedIds).toEqual([]);
    s = must(s, 1, { t: 'save' });
    expect(s.savedIds).toEqual([firstId]);

    // Advance with next -> firstActor alternates to 1
    s = must(s, 0, { t: 'next' });
    expect(s.index).toBe(1);
    expect(s.firstActor).toBe(1);
    expect(s.completedCount).toBe(1);

    // Skip second card -> advances without penalty, alternates back to 0
    s = must(s, 1, { t: 'skip' });
    expect(s.index).toBe(2);
    expect(s.firstActor).toBe(0);
    expect(s.completedCount).toBe(1);
    expect(s.skippedCount).toBe(1);

    // Finish remaining cards
    while (s.phase === 'card') {
      s = must(s, s.firstActor, { t: 'next' });
    }
    expect(s.phase).toBe('over');
    expect(s.endReason).toBe('completed');
    expect(s.completedCount).toBe(11);
    expect(s.skippedCount).toBe(1);
    expect(s.savedIds).toEqual([firstId]);
    expect(summary(publicView(s)).scores).toBeUndefined();
  });

  it('runs a 4-minute eye contact finale when enabled', () => {
    let s = init(players, makeSettings({ length: 12, eyeContactFinale: true }), 22, T0);
    for (let i = 0; i < 12; i++) {
      expect(s.phase).toBe('card');
      s = must(s, i % 2, { t: 'next' });
    }
    expect(s.phase).toBe('finale');
    const pub = publicView(s);
    expect(pub.timer).not.toBeNull();
    expect(pub.timer!.limitMs).toBe(FINALE_SECS * 1000);
    expect(summary(pub).status).toContain('4 min');

    // Cannot call next or skip in finale
    expect(apply(s, 0, { t: 'next' }, T0)).toBeNull();
    expect(apply(s, 0, { t: 'skip' }, T0)).toBeNull();
    expect(apply(s, 0, { t: 'save' }, T0)).toBeNull();

    s = must(s, 1, { t: 'finishFinale' });
    expect(s.phase).toBe('over');
    expect(s.endReason).toBe('completed');
  });

  it('rejects illegal actions and handles leave() gracefully', () => {
    const s = init(players, makeSettings({ length: 12 }), 3, T0);
    expect(apply(s, 0, { t: 'finishFinale' }, T0)).toBeNull();
    expect(apply(s, 2, { t: 'next' }, T0)).toBeNull();

    const ended = must(s, 0, { t: 'end' });
    expect(ended.phase).toBe('over');
    expect(ended.endReason).toBe('ended');
    expect(apply(ended, 0, { t: 'next' }, T0)).toBeNull();

    const left = leave(s, 1, T0)!;
    expect(left.phase).toBe('over');
    expect(left.endReason).toBe('left');
    expect(left.gone).toEqual([false, true]);
    expect(leave(left, 1, T0)).toBeNull();
  });

  it('persists saved cards locally under ju.closer.v1 and handles corrupt storage safely', () => {
    const store = new Map<string, string>();
    const prevStorage = globalThis.localStorage;
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
        removeItem: (k: string) => store.delete(k),
      },
    });

    try {
      clearSavedCards();
      expect(loadSavedCards()).toEqual([]);

      saveCardLocally({ id: 'sp-01', deck: 'spark', text: 'Question 1' });
      saveCardLocally({ id: 'us-01', deck: 'us', text: 'Question 2' });
      expect(store.has(SAVED_STORAGE_KEY)).toBe(true);
      expect(loadSavedCards().map((e) => e.id)).toEqual(['us-01', 'sp-01']);

      removeSavedCard('sp-01');
      expect(loadSavedCards().map((e) => e.id)).toEqual(['us-01']);

      expect(parseSavedCards('not-json')).toEqual([]);
      expect(parseSavedCards(JSON.stringify([{ id: 'bad-id', deck: 'spark', text: 'x' }, { id: 'sp-01', deck: 'spark', text: 'ok' }]))).toEqual([
        { id: 'sp-01', deck: 'spark', text: 'ok' },
      ]);
    } finally {
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: prevStorage,
      });
    }
  });
});

describe('closer views, parsing, and runner', () => {
  it('parseAction, parseSettings, and parseView validate payloads strictly', () => {
    for (const t of ['next', 'skip', 'save', 'finishFinale', 'end'] as const) {
      expect(parseAction({ t })).toEqual({ t });
    }
    for (const bad of [null, 'next', {}, { t: 'bogus' }, { t: 123 }]) {
      expect(parseAction(bad)).toBeNull();
    }

    expect(parseSettings({ decks: ['bogus', 'us', 'us'], length: 99, eyeContactFinale: 'yes', couple: null })).toEqual({
      couple: DEFAULT_COUPLE,
      decks: ['us'],
      length: 24,
      eyeContactFinale: true,
    });
    expect(parseSettings({ decks: [] }).decks).toEqual([...DECK_IDS]);

    let s = init(players, makeSettings({ decks: ['tiny-acts'], length: 12 }), 9, T0);
    s = must(s, 0, { t: 'save' });
    const good = JSON.parse(JSON.stringify({ pub: publicView(s), priv: privateView() }));
    expect(parseView(good)).toEqual(good);
    expect(jsonSize(good.pub)).toBeLessThanOrEqual(24 * 1024);

    const reject = (mutate: (v: any) => void) => {
      const v = structuredClone(good);
      mutate(v);
      expect(parseView(v)).toBeNull();
    };
    reject((v) => (v.pub.phase = 'bogus'));
    reject((v) => (v.pub.firstActor = 2));
    reject((v) => (v.pub.total = 99));
    reject((v) => (v.pub.card.id = 'unknown-card'));
    reject((v) => (v.pub.card.heat = 4));
    reject((v) => (v.pub.savedIds = ['unknown-card']));
    reject((v) => (v.pub.gone = [false]));
    reject((v) => (v.priv = { secret: true }));
    expect(parseView(null)).toBeNull();
  });

  it('plays full matches through MatchRunner in pass and online modes', () => {
    for (const mode of ['pass', 'online'] as const) {
      for (const eyeContactFinale of [true, false]) {
        const settings = makeSettings({ length: 12, eyeContactFinale }, { heat: 4 });
        const r = new MatchRunner(game, players, settings, { manual: true, now: () => T0, seed: 42, mode });
        let guard = 0;
        while (!r.over && guard++ < 60) {
          const pub = r.view(null).pub as ReturnType<typeof publicView>;
          expect(parseView(JSON.parse(JSON.stringify(r.view(0))))).not.toBeNull();
          expect(CARD_BY_ID.has(pub.card?.id ?? 'sp-01')).toBe(true);
          if (pub.phase === 'card') {
            if (guard === 2) expect(r.submit(0, { t: 'save' })).toBe(true);
            expect(r.submit(guard % 2, guard % 5 === 0 ? { t: 'skip' } : { t: 'next' })).toBe(true);
          } else if (pub.phase === 'finale') {
            expect(r.submit(1, { t: 'finishFinale' })).toBe(true);
          }
        }
        expect(r.over).toBe(true);
        const sum = r.summary();
        expect(sum.outcome).not.toBeNull();
        expect(sum.outcome!.winners).toEqual([0, 1]);
        expect(sum.scores).toBeUndefined();
        r.stop();
      }
    }
  });

  it('game definition flags match spec', () => {
    expect(game.id).toBe('closer');
    expect(game.order).toBe(70);
    expect(game.minPlayers).toBe(2);
    expect(game.maxPlayers).toBe(2);
    expect(game.passAndPlay).toBe(true);
    expect(game.hiddenInfo).toBe(false);
  });
});

describe('closer give/receive dir', () => {
  it('every directional tag has an explicit valid dir', () => {
    for (const c of CARDS) {
      for (const t of c.tags ?? []) {
        if (!isDirTag(t)) continue;
        expect(['ab', 'ba', 'mutual', 'talk'], `${c.id} ${t}`).toContain(c.dir?.[t]);
      }
    }
  });

  it('drawn cards respect prefs for the real actor', () => {
    const mk = (p0: object, p1: object) =>
      parseCouple({
        ...DEFAULT_COUPLE,
        heat: 4,
        partners: [
          { name: 'A', body: 'penis', pronoun: 'he', prefs: p0 },
          { name: 'B', body: 'vulva', pronoun: 'she', prefs: p1 },
        ],
      });
    for (const t of DIR_TAGS as readonly DirTag[]) {
      const cases = [
        [{ [t]: 'give' }, { [t]: 'receive' }],
        [{ [t]: 'receive' }, { [t]: 'give' }],
        [{ [t]: 'none' }, {}],
        [{}, { [t]: 'none' }],
      ];
      for (const [p0, p1] of cases) {
        const couple = mk(p0!, p1!);
        for (const actor of [0, 1] as const) {
          const a = couple.partners[actor];
          const b = couple.partners[actor === 0 ? 1 : 0];
          for (const c of eligible(CARDS, couple, actor)) {
            if (!c.tags?.includes(t)) continue;
            expect(dirAllowed(t, c.dir?.[t] ?? 'ab', a, b), `${c.id} ${t}`).toBe(true);
          }
        }
        for (let seed = 1; seed <= 20; seed++) {
          const built = buildCloserDeck(makeRng(seed), makeSettings({ length: 36 }, couple));
          for (const c of built) {
            if (!c.tags?.includes(t)) continue;
            for (const actor of [0, 1] as const) {
              const a = couple.partners[actor];
              const b = couple.partners[actor === 0 ? 1 : 0];
              expect(dirAllowed(t, c.dir?.[t] ?? 'ab', a, b), `${c.id} ${t}`).toBe(true);
            }
          }
        }
      }
    }
  });
});

describe('closer physical access', () => {
  const withAccess = (f0: AccessFlag[], f1: AccessFlag[], heat: Heat = 4): CoupleSetup => ({
    ...DEFAULT_COUPLE,
    heat,
    partners: [
      { ...DEFAULT_COUPLE.partners[0], access: f0 },
      { ...DEFAULT_COUPLE.partners[1], access: f1 },
    ],
  });

  it('uses only valid needs and forAccess values', () => {
    for (const c of CARDS) {
      for (const role of ['a', 'b'] as const) {
        for (const n of c.needs?.[role] ?? []) expect(NEEDS, c.id).toContain(n);
        if (c.forAccess?.[role]) expect(ACCESS_FLAGS, c.id).toContain(c.forAccess[role]);
      }
    }
    expect(CARDS.filter((c) => c.forAccess).length).toBeGreaterThanOrEqual(40);
  });

  it('never draws an item the real actor cannot do, for every flag on every seat', () => {
    for (const flag of ACCESS_FLAGS) {
      for (const seat of [0, 1] as const) {
        const couple = withAccess(seat === 0 ? [flag] : [], seat === 1 ? [flag] : []);
        for (let seed = 1; seed <= 40; seed++) {
          let s = init(players, makeSettings({ length: 36 }, couple), seed, T0);
          while (s.phase === 'card') {
            const c = CARD_BY_ID.get(s.queue[s.index]!)!;
            expect(accessAllowed(c, couple, s.firstActor), `${c.id} ${flag} seat ${seat}`).toBe(true);
            expect(eligible([c], couple, s.firstActor).length, c.id).toBe(1);
            s = must(s, 0, { t: 'next' });
          }
        }
      }
    }
  });

  it('shows forAccess items only to the partner they are written for', () => {
    for (const flag of ACCESS_FLAGS) {
      const items = CARDS.filter((c) => c.forAccess && Object.values(c.forAccess).includes(flag));
      expect(items.length, flag).toBeGreaterThan(0);
      const none = withAccess([], []);
      for (const c of items) expect(eligible([c], none, 0).length + eligible([c], none, 1).length, c.id).toBe(0);
      const some = withAccess([flag], []);
      const seen = items.filter((c) => eligible([c], some, 0).length + eligible([c], some, 1).length > 0);
      expect(seen.length, flag).toBeGreaterThan(0);
      let drawn = 0;
      for (let seed = 1; seed <= 30; seed++) {
        drawn += buildCloserDeck(makeRng(seed), makeSettings({ length: 36 }, some)).filter((c) => c.forAccess).length;
      }
      expect(drawn, flag).toBeGreaterThan(0);
    }
  });

  it('orients access cards so the written-for partner is the actor', () => {
    const couple = withAccess([], ['mobility']);
    for (let seed = 1; seed <= 30; seed++) {
      const s = init(players, makeSettings({ length: 36 }, couple), seed, T0);
      let cur = s;
      while (cur.phase === 'card') {
        const c = CARD_BY_ID.get(cur.queue[cur.index]!)!;
        if (c.forAccess?.a === 'mobility') expect(cur.firstActor).toBe(1);
        if (c.forAccess?.b === 'mobility') expect(cur.firstActor).toBe(0);
        cur = must(cur, 0, { t: 'next' });
      }
    }
  });

  it('keeps healthy pools with mobility on either partner', () => {
    for (const seat of [0, 1] as const) {
      const couple = withAccess(seat === 0 ? ['mobility'] : [], seat === 1 ? ['mobility'] : []);
      const count = (deck: DeckId, h: Heat) =>
        CARDS_BY_DECK[deck].filter(
          (c) => c.heat === h && eligible([c], couple, 0).length > 0 && eligible([c], couple, 1).length > 0,
        ).length;
      const report: string[] = [];
      for (const deck of ['spark', 'us', 'deeper', 'future', 'tiny-acts'] as const) {
        expect(count(deck, 1), `${deck} h1`).toBeGreaterThanOrEqual(deck === 'tiny-acts' ? 45 : 80);
        report.push(`${deck}1=${count(deck, 1)}`);
      }
      for (const h of [2, 3, 4] as const) {
        expect(count('desire', h), `desire h${h}`).toBeGreaterThanOrEqual(40);
        report.push(`desire${h}=${count('desire', h)}`);
      }
      console.log(`mobility seat ${seat}: ${report.join(' ')}`);
    }
  });

  it('shortens timers for low stamina', () => {
    const couple = withAccess(['stamina'], []);
    for (let seed = 1; seed <= 10; seed++) {
      let s = init(players, makeSettings({ length: 36, decks: ['tiny-acts'] }, couple), seed, T0);
      while (s.phase === 'card') {
        const p = publicView(s).card!;
        if (p.secs) expect(p.secs).toBeLessThanOrEqual(45);
        s = must(s, 0, { t: 'next' });
      }
    }
  });
});

describe('closer polish: kept pages, labels and quiet turns', () => {
  it('fills each kept page with the seat that saw it, not seat 0', () => {
    const couple = { ...DEFAULT_COUPLE, partners: [{ ...DEFAULT_COUPLE.partners[0], name: 'Alex' }, { ...DEFAULT_COUPLE.partners[1], name: 'Sam' }] } as CoupleSetup;
    let s = init(players, { ...makeSettings({ length: 36, eyeContactFinale: false }), couple }, 7, T0);
    // Keep the first page seen by each seat whose text depends on who is reading it.
    const keptBy = new Map<number, string>();
    while (s.phase === 'card' && keptBy.size < 2) {
      const id = s.queue[s.index]!;
      const raw = CARD_BY_ID.get(id)!;
      if (!keptBy.has(s.firstActor) && fill(raw.text, couple, 0) !== fill(raw.text, couple, 1)) {
        keptBy.set(s.firstActor, id);
        s = must(s, 0, { t: 'save' }); // seat 0 taps Keep even on seat 1's page: the page still belongs to seat 1
      }
      s = must(s, 0, { t: 'next' });
    }
    expect(keptBy.size).toBe(2);
    const pub = publicView(s);
    expect(pub.savedBy).toHaveLength(pub.savedIds.length);
    const pages = savedPages(pub, couple);
    expect(pages).toHaveLength(2);
    for (const page of pages) {
      expect(keptBy.get(page.seat)).toBe(page.id);
      const raw = CARD_BY_ID.get(page.id)!;
      expect(page.text).toBe(fill(raw.text, couple, page.seat));
    }
    const seat1 = pages.find((p) => p.seat === 1)!;
    expect(seat1.text).not.toBe(fill(CARD_BY_ID.get(seat1.id)!.text, couple, 0));
  });

  it('keeps savedBy aligned with savedIds when a page is un-kept and kept again', () => {
    let s = init(players, makeSettings({ length: 12, eyeContactFinale: false }), 11, T0);
    s = must(s, 0, { t: 'save' });
    s = must(s, 0, { t: 'next' });
    expect(s.firstActor).toBe(1);
    s = must(s, 0, { t: 'save' });
    expect(s.savedBy).toEqual([0, 1]);
    s = must(s, 1, { t: 'save' });
    expect(s.savedBy).toEqual([0]);
    s = must(s, 1, { t: 'save' });
    expect(s.savedIds).toHaveLength(2);
    expect(s.savedBy).toEqual([0, 1]);
  });

  it('labels a page with its arc stage only and marks every phase quiet', () => {
    let s = init(players, makeSettings({ length: 12, eyeContactFinale: true }), 5, T0);
    while (s.phase === 'card') {
      const pub = publicView(s);
      const sum = summary(pub);
      expect(sum.quiet).toBe(true);
      expect(sum.status).toBe(`Page ${pub.index + 1} of ${pub.total} · ${ARC_LABEL[pub.card!.arc]}`);
      expect(pub.arcs[pub.index]).toBe(pub.card!.arc[0]);
      s = must(s, s.index % 2, { t: 'next' });
    }
    expect(summary(publicView(s)).quiet).toBe(true);
    expect(publicView(s).arcs).toMatch(/^l+[ldw]*w+$/);
  });

  it('parseView rejects a broken arc string or a savedBy list out of step', () => {
    let s = init(players, makeSettings({ length: 12 }), 9, T0);
    s = must(s, 0, { t: 'save' });
    const good = JSON.parse(JSON.stringify({ pub: publicView(s), priv: null }));
    expect(parseView(good)).toEqual(good);
    const reject = (mutate: (v: any) => void) => {
      const v = structuredClone(good);
      mutate(v);
      expect(parseView(v)).toBeNull();
    };
    reject((v) => (v.pub.savedBy = []));
    reject((v) => (v.pub.savedBy = [2]));
    reject((v) => (v.pub.arcs = 'x'.repeat(v.pub.total)));
    reject((v) => (v.pub.arcs = v.pub.arcs.slice(1)));
  });
});
