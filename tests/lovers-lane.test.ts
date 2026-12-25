import { describe, expect, it } from 'vitest';
import {
  ACCESS_FLAGS,
  DEFAULT_COUPLE,
  NEEDS,
  accessAllowed,
  DIR_TAGS,
  LIMITS,
  PROPS,
  TOKENS,
  eligible,
  feelOf,
  touchedZones,
  isDirTag,
  parseCouple,
  tagsAllowed,
  type AccessFlag,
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
import game from '../src/games/lovers-lane';
import {
  CARD_BY_ID,
  CARDS,
  DECKS,
  FINALE_CARDS,
  KISS_CARDS,
  STRIP_CARDS,
  TEASE_CARDS,
  TRUTH_CARDS,
  WILD_CARDS,
  type DeckKind,
} from '../src/games/lovers-lane/cards';
import {
  apply,
  buildBoard,
  CHOICE_OPTIONS,
  init,
  leave,
  parseAction,
  parseSettings,
  parseView,
  privateView,
  publicView,
  squareZoneMaxHeat,
  summary,
  trailSquare,
  type BoardLen,
  type LoversLaneAction,
  type LoversLaneSettings,
  type LoversLaneState,
} from '../src/games/lovers-lane/engine';
import { MatchRunner } from '../src/shell/runner';

const T0 = 1_000_000;
const players: PlayerInfo[] = [
  { seat: 0, name: 'Alex', kind: 'human' },
  { seat: 1, name: 'Sam', kind: 'human' },
];

function must(s: LoversLaneState, seat: number, a: LoversLaneAction, now = T0): LoversLaneState {
  const next = apply(s, seat, a, now);
  expect(next, `${JSON.stringify(a)} by ${seat} in ${s.phase}`).not.toBeNull();
  return next!;
}

function makeSettings(
  overrides: Partial<LoversLaneSettings> = {},
  coupleOverrides: Partial<CoupleSetup> = {},
): LoversLaneSettings {
  return {
    boardLength: 40,
    strip: true,
    ...overrides,
    couple: {
      ...DEFAULT_COUPLE,
      ...coupleOverrides,
    },
  };
}

/** Find a seed where the very next roll produces `wantedDie`. */
function seedForDie(wantedDie: number): number {
  for (let seed = 1; seed < 5000; seed++) {
    const d = 1 + makeRng(seed).int(6);
    if (d === wantedDie) return seed;
  }
  throw new Error(`No seed found for die ${wantedDie}`);
}

function withSeed(s: LoversLaneState, seed: number): LoversLaneState {
  return { ...s, rng: seed >>> 0 };
}

describe('lovers-lane content sanity', () => {
  it('has unique ids and meets minimum card counts per deck and heat level', () => {
    const ids = CARDS.map((c) => c.id);
    expect(new Set(ids).size).toBe(CARDS.length);

    const boardDecks: DeckKind[] = ['kiss', 'tease', 'truth', 'strip', 'wild'];
    for (const deck of boardDecks) {
      for (const h of [1, 2, 3, 4] as const) {
        expect(
          DECKS[deck].filter((c) => c.heat === h).length,
          `${deck} heat ${h}`,
        ).toBeGreaterThanOrEqual(45);
      }
    }

    for (const h of [1, 2, 3, 4] as const) {
      expect(FINALE_CARDS.filter((c) => c.heat === h).length, `finale heat ${h}`).toBeGreaterThanOrEqual(30);
    }
  });

  it('has enough cards eligible for a default couple (no limits, no props) per heat, deck and mode', () => {
    const targets: Record<DeckKind, { together: number; apart: number }> = {
      kiss: { together: 35, apart: 20 },
      tease: { together: 35, apart: 20 },
      strip: { together: 35, apart: 20 },
      wild: { together: 35, apart: 20 },
      truth: { together: 40, apart: 40 },
      finale: { together: 18, apart: 12 },
    };
    for (const deck of Object.keys(targets) as DeckKind[]) {
      for (const h of [1, 2, 3, 4] as const) {
        for (const apart of [false, true]) {
          const couple: CoupleSetup = { ...DEFAULT_COUPLE, heat: h, limits: [], props: [], apart };
          const n = eligible(DECKS[deck], couple, 0, { minHeat: h }).length;
          const min = apart ? targets[deck].apart : targets[deck].together;
          expect(n, `${deck} heat ${h} ${apart ? 'apart' : 'together'}`).toBeGreaterThanOrEqual(min);
        }
      }
    }
  });

  it('has both together and apart coverage at every heat level in every deck', () => {
    const allDecks: DeckKind[] = ['kiss', 'tease', 'truth', 'strip', 'wild', 'finale'];
    for (const deck of allDecks) {
      for (const h of [1, 2, 3, 4] as const) {
        const atHeat = DECKS[deck].filter((c) => c.heat === h);
        const apartReady = atHeat.filter((c) => c.where === 'apart' || c.where === undefined);
        const togetherReady = atHeat.filter((c) => c.where === 'together' || c.where === undefined);
        const minApart = deck === 'finale' ? 4 : 8;
        expect(apartReady.length, `${deck} heat ${h} apart`).toBeGreaterThanOrEqual(minApart);
        expect(togetherReady.length, `${deck} heat ${h} together`).toBeGreaterThanOrEqual(minApart);
      }
    }
  });

  it('uses only known template tokens, enforces clit body tags, and has safe original writing', () => {
    const known = new Set<string>(TOKENS);
    const forbidden = /\b(underage|minor|minors|chok(?:e|ing)|strangl|non-?consent|drunk|intoxicat)\b/i;

    for (const c of CARDS) {
      const matches = [...c.text.matchAll(/\{([^}]+)\}/g)];
      for (const m of matches) {
        const tok = m[1]!;
        expect(known.has(tok), `Unknown token {${tok}} in ${c.id}`).toBe(true);
        if (tok === 'a:clit') expect(c.body?.a, `${c.id} uses {a:clit} without body.a === 'vulva'`).toBe('vulva');
        if (tok === 'b:clit') expect(c.body?.b, `${c.id} uses {b:clit} without body.b === 'vulva'`).toBe('vulva');
      }
      expect(c.text.trim().length, `${c.id} too short`).toBeGreaterThan(12);
      expect(forbidden.test(c.text), `${c.id} contains forbidden content`).toBe(false);
    }
  });

  it('still yields eligible cards even under heavy limits and no props', () => {
    const allLimits = LIMITS.map((l) => l.id);
    for (const apart of [false, true]) {
      const heavyCouple: CoupleSetup = {
        ...DEFAULT_COUPLE,
        heat: 4,
        limits: allLimits,
        props: [],
        apart,
      };
      for (const deck of [KISS_CARDS, TEASE_CARDS, TRUTH_CARDS, WILD_CARDS, FINALE_CARDS]) {
        expect(eligible(deck, heavyCouple, 0).length).toBeGreaterThan(0);
      }
      const noNudityCouple: CoupleSetup = {
        ...heavyCouple,
        limits: allLimits.filter((l) => l !== 'nudity'),
      };
      expect(eligible(STRIP_CARDS, noNudityCouple, 0).length).toBeGreaterThan(0);
    }
  });
});

describe('lovers-lane movement and special squares', () => {
  it('moves tokens by die roll (1-6), alternates turns, and resolves standard card squares', () => {
    let s = init(players, makeSettings({ boardLength: 40 }, { heat: 4 }), 10, T0);
    expect(s.pos).toEqual([0, 0]);
    expect(s.actor).toBe(0);

    // Seat 0 rolls 1 -> Kiss square #1
    s = withSeed(s, seedForDie(1));
    s = must(s, 0, { t: 'roll' });
    expect(s.pos[0]).toBe(1);
    expect(s.phase).toBe('card');
    expect(s.origin).toBe('kiss');
    expect(s.card?.deck).toBe('kiss');
    expect(s.lastMove).toMatchObject({ actor: 0, die: 1, from: 0, landed: 1, to: 1, event: 'none' });

    s = must(s, 1, { t: 'done' });
    expect(s.phase).toBe('roll');
    expect(s.actor).toBe(1);
    expect(s.turn).toBe(2);

    // Seat 1 rolls 2 -> Truth square #2
    s = withSeed(s, seedForDie(2));
    s = must(s, 1, { t: 'roll' });
    expect(s.pos[1]).toBe(2);
    expect(s.origin).toBe('truth');
    expect(s.card?.deck).toBe('truth');
  });

  it('triggers Shortcut (+3..+5), Slide (-3..-5), Rest (30s no card), Swap, and Partner choice', () => {
    let s = init(players, makeSettings({ boardLength: 40 }, { heat: 4 }), 1, T0);

    // Seat 0 rolls 5 -> Shortcut (+4 -> 9)
    s = withSeed(s, seedForDie(5));
    s = must(s, 0, { t: 'roll' });
    expect(s.origin).toBe('shortcut');
    expect(s.card).toBeNull();
    expect(s.pos[0]).toBe(9);
    expect(s.lastMove).toMatchObject({ from: 0, landed: 5, to: 9, event: 'shortcut', delta: 4 });
    // Cannot skip a shortcut move, must tap done
    expect(apply(s, 0, { t: 'skip' }, T0)).toBeNull();
    s = must(s, 0, { t: 'done' });

    // Seat 1 moves to 7 (Rest -> 30s timer, no card)
    s = { ...s, pos: [9, 4] };
    s = withSeed(s, seedForDie(3));
    s = must(s, 1, { t: 'roll' });
    expect(s.pos[1]).toBe(7);
    expect(s.origin).toBe('rest');
    expect(s.card).toBeNull();
    expect(publicView(s).timedMs).toBe(30_000);
    expect(publicView(s).timer).toBeNull(); // waits for Start
    s = must(s, 0, { t: 'start' }); // either partner may start it
    expect(publicView(s).timer?.limitMs).toBe(30_000);
    s = must(s, 1, { t: 'done' });

    // Seat 0 is at 9, rolls 4 -> lands on 13 (Slide -4 -> 9), partner is at 7 -> lands at 9
    s = withSeed(s, seedForDie(4));
    s = must(s, 0, { t: 'roll' });
    expect(s.origin).toBe('slide');
    expect(s.pos[0]).toBe(9);
    expect(s.lastMove).toMatchObject({ landed: 13, to: 9, event: 'slide', delta: -4 });
    s = must(s, 0, { t: 'done' });

    // Seat 1 rolls from 10 onto 16 (Swap!)
    s = { ...s, pos: [9, 10] };
    s = withSeed(s, seedForDie(6));
    s = must(s, 1, { t: 'roll' });
    expect(s.origin).toBe('swap');
    expect(s.pos).toEqual([16, 9]); // Seat 1 moved to 16 and swapped with seat 0 at 9!
    s = must(s, 1, { t: 'done' });

    // Seat 0 at 16 rolls 5 -> 21 (Partner's choice!)
    s = withSeed(s, seedForDie(5));
    s = must(s, 0, { t: 'roll' });
    expect(s.phase).toBe('choice');
    expect(s.pos[0]).toBe(21);
    expect(summary(publicView(s)).toAct).toEqual([1]); // Partner (seat 1) chooses!
    // Actor cannot choose for themselves
    expect(apply(s, 0, { t: 'chooseKind', kind: 'wild' }, T0)).toBeNull();
    // Partner picks wild
    s = must(s, 1, { t: 'chooseKind', kind: 'wild' });
    expect(s.phase).toBe('card');
    expect(s.origin).toBe('wild');
    expect(s.card?.deck).toBe('wild');
  });

  it('triggers Collision (a Kiss card for both) when landing on partner square directly or via slide', () => {
    let s = init(players, makeSettings({ boardLength: 40 }, { heat: 4 }), 2, T0);
    s = { ...s, actor: 1, pos: [8, 4] };
    s = withSeed(s, seedForDie(4));
    s = must(s, 1, { t: 'roll' });
    expect(s.pos).toEqual([8, 8]);
    expect(s.phase).toBe('card');
    expect(s.origin).toBe('collision');
    expect(s.card?.deck).toBe('kiss');
    expect(s.lastMove?.event).toBe('collision');
    s = must(s, 1, { t: 'done' });

    // Slide onto partner square (partner at 9, actor at 10 rolls 3 -> 13 slides -4 -> 9 -> Collision!)
    s = { ...s, actor: 0, pos: [10, 9] };
    s = withSeed(s, seedForDie(3));
    s = must(s, 0, { t: 'roll' });
    expect(s.pos).toEqual([9, 9]);
    expect(s.origin).toBe('collision');
    expect(s.card?.deck).toBe('kiss');
    expect(s.lastMove?.event).toBe('collision');
  });

  it('reaches Bed without exact roll, draws 3 max-heat Finale cards, and ends match when winner picks one', () => {
    let s = init(players, makeSettings({ boardLength: 40 }, { heat: 3 }), 5, T0);
    s = { ...s, actor: 0, pos: [38, 30] };
    // Roll 5 -> 38 + 5 = 43 -> clamped to 40 (Bed!)
    s = withSeed(s, seedForDie(5));
    s = must(s, 0, { t: 'roll' });
    expect(s.pos[0]).toBe(40);
    expect(s.phase).toBe('finale');
    expect(s.winner).toBe(0);
    expect(s.finaleChoices.length).toBe(3);
    expect(new Set(s.finaleChoices.map((c) => c.id)).size).toBe(3);
    for (const fc of s.finaleChoices) {
      expect(fc.deck).toBe('finale');
      expect(fc.heat).toBe(3); // max heat
    }

    // Non-winner cannot pick finale
    expect(apply(s, 1, { t: 'pickFinale', index: 0 }, T0)).toBeNull();
    // Winner picks option 2
    s = must(s, 0, { t: 'pickFinale', index: 1 });
    expect(s.phase).toBe('over');
    expect(s.endReason).toBe('bed');
    expect(s.chosenFinale?.id).toBe(s.finaleChoices[1]!.id);
    const sum = summary(publicView(s));
    expect(sum.outcome?.winners).toEqual([0]);
  });

  it('clamps heat zones strictly (1-10 Sweet/Flirty, 11-25 Steamy, 26-40 up to couple.heat)', () => {
    expect(squareZoneMaxHeat(1, 40, 4)).toBe(2);
    expect(squareZoneMaxHeat(10, 40, 4)).toBe(2);
    expect(squareZoneMaxHeat(11, 40, 4)).toBe(3);
    expect(squareZoneMaxHeat(25, 40, 4)).toBe(3);
    expect(squareZoneMaxHeat(26, 40, 4)).toBe(4);
    expect(squareZoneMaxHeat(40, 40, 4)).toBe(4);

    // Clamped by couple.heat = 1 or 2
    expect(squareZoneMaxHeat(20, 40, 1)).toBe(1);
    expect(squareZoneMaxHeat(35, 40, 2)).toBe(2);

    // Verify in actual gameplay across zones with couple.heat = 4
    let s = init(players, makeSettings({ boardLength: 40 }, { heat: 4 }), 77, T0);
    // Square 1 (Zone 1) -> heat <= 2
    s = withSeed(s, seedForDie(1));
    s = must(s, 0, { t: 'roll' });
    expect(s.card!.heat).toBeLessThanOrEqual(2);
    s = must(s, 0, { t: 'done' });

    // Square 12 (Zone 2) -> heat <= 3
    s = { ...s, actor: 0, pos: [10, 0] };
    s = withSeed(s, seedForDie(2));
    s = must(s, 0, { t: 'roll' });
    expect(s.pos[0]).toBe(12);
    expect(s.card!.heat).toBeLessThanOrEqual(3);
  });

  it('disables strip squares when strip setting is off OR when nudity is a limit', () => {
    const boardOff = buildBoard(40, false);
    expect(boardOff.some((sq) => sq.kind === 'strip')).toBe(false);
    expect(boardOff[11]!.kind).toBe('tease');

    const parsed = parseSettings({ boardLength: 40, strip: true, couple: { ...DEFAULT_COUPLE, limits: ['nudity'] } });
    expect(parsed.strip).toBe(false);

    let s = init(players, makeSettings({ boardLength: 40, strip: true }, { heat: 4, limits: ['nudity'] }), 1, T0);
    expect(s.settings.strip).toBe(false);

    // Square 11 (normally strip) draws from tease deck instead!
    s = { ...s, actor: 0, pos: [9, 0] };
    s = withSeed(s, seedForDie(2));
    s = must(s, 0, { t: 'roll' });
    expect(s.pos[0]).toBe(11);
    expect(s.origin).toBe('tease');
    expect(s.card?.deck).toBe('tease');

    // On Partner's choice, strip cannot be chosen when strip is off
    s = { ...s, phase: 'choice', actor: 0, pos: [21, 0] };
    expect(apply(s, 1, { t: 'chooseKind', kind: 'strip' }, T0)).toBeNull();
  });

  it('includes every square type and safe shortcut/slide targets on both 24 and 40 boards', () => {
    const required = ['start', 'kiss', 'tease', 'truth', 'strip', 'wild', 'swap', 'rest', 'shortcut', 'slide', 'choice', 'bed'] as const;
    for (const len of [24, 40] as const) {
      const board = buildBoard(len, true);
      expect(board.length).toBe(len + 1);
      for (const kind of required) {
        expect(board.some((sq) => sq.kind === kind), `board ${len} missing ${kind}`).toBe(true);
      }
      for (const sq of board) {
        if (sq.kind === 'shortcut' || sq.kind === 'slide') {
          expect(Math.abs(sq.delta!)).toBeGreaterThanOrEqual(3);
          expect(Math.abs(sq.delta!)).toBeLessThanOrEqual(5);
          const target = sq.index + sq.delta!;
          expect(target).toBeGreaterThanOrEqual(1);
          expect(target).toBeLessThan(len);
          expect(['shortcut', 'slide', 'swap']).not.toContain(board[target]!.kind);
        }
      }
    }
  });
});

describe('lovers-lane filters, validation, and MatchRunner', () => {
  it('never violates couple filters over 200 seeds with random setups and finishes matches', () => {
    const allLimits = LIMITS.map((l) => l.id);
    const allProps = PROPS.map((p) => p.id);
    const bodies: Body[] = ['penis', 'vulva'];
    const pronouns: Pronoun[] = ['he', 'she', 'they'];
    const deckChoices = ['kiss', 'tease', 'truth', 'wild'] as const;

    for (let seed = 1; seed <= 200; seed++) {
      const r = makeRng(seed * 997);
      const limits: LimitTag[] = allLimits.filter(() => r.int(3) === 0);
      const props: PropTag[] = allProps.filter(() => r.int(2) === 0);
      const maxHeat = (1 + r.int(4)) as Heat;
      const apart = r.int(2) === 0;
      const boardLength: BoardLen = r.int(2) === 0 ? 24 : 40;
      const strip = r.int(2) === 0;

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
      let s = init(players, makeSettings({ boardLength, strip }, couple), seed, T0);
      let guard = 0;

      while (s.phase !== 'over' && guard++ < 250) {
        if (s.phase === 'roll') {
          s = must(s, s.actor, { t: 'roll' });
        } else if (s.phase === 'choice') {
          const partner = s.actor === 0 ? 1 : 0;
          const kind = deckChoices[r.int(deckChoices.length)]!;
          s = must(s, partner, { t: 'chooseKind', kind });
        } else if (s.phase === 'card') {
          if (s.card) {
            const card = CARD_BY_ID.get(s.card.id)!;
            const zoneCap = squareZoneMaxHeat(s.pos[s.actor], boardLength, maxHeat);
            expect(card.heat).toBeLessThanOrEqual(zoneCap);
            expect(card.heat).toBeLessThanOrEqual(maxHeat);
            for (const tag of card.tags ?? []) expect(limitSet.has(tag)).toBe(false);
            for (const prop of card.props ?? []) expect(propSet.has(prop)).toBe(true);
            if (apart) expect(card.where).not.toBe('together');
            else expect(card.where).not.toBe('apart');
            if (card.body?.a) expect(card.body.a).toBe(couple.partners[s.actor].body);
            if (card.body?.b) expect(card.body.b).toBe(couple.partners[s.actor === 0 ? 1 : 0].body);
          }
          const doSkip = (s.card !== null || s.origin === 'rest') && r.int(8) === 0;
          s = must(s, s.actor, doSkip ? { t: 'skip' } : { t: 'done' });
        } else if (s.phase === 'finale') {
          for (const fc of s.finaleChoices) {
            const card = CARD_BY_ID.get(fc.id)!;
            expect(card.heat).toBeLessThanOrEqual(maxHeat);
            for (const tag of card.tags ?? []) expect(limitSet.has(tag)).toBe(false);
            for (const prop of card.props ?? []) expect(propSet.has(prop)).toBe(true);
            if (apart) expect(card.where).not.toBe('together');
            else expect(card.where).not.toBe('apart');
            if (card.body?.a) expect(card.body.a).toBe(couple.partners[s.winner!].body);
            if (card.body?.b) expect(card.body.b).toBe(couple.partners[s.winner! === 0 ? 1 : 0].body);
          }
          s = must(s, s.winner!, { t: 'pickFinale', index: r.int(s.finaleChoices.length) });
        }
      }

      expect(s.phase).toBe('over');
      expect(s.endReason).toBe('bed');
    }
  });

  it('rejects illegal actions and handles leave() gracefully', () => {
    const s = init(players, makeSettings(), 3, T0);
    expect(apply(s, 1, { t: 'roll' }, T0)).toBeNull();
    expect(apply(s, 0, { t: 'done' }, T0)).toBeNull();
    expect(apply(s, 0, { t: 'skip' }, T0)).toBeNull();
    expect(apply(s, 0, { t: 'pickFinale', index: 0 }, T0)).toBeNull();
    expect(apply(s, 2, { t: 'roll' }, T0)).toBeNull();

    const left = leave(s, 1, T0)!;
    expect(left.phase).toBe('over');
    expect(left.endReason).toBe('left');
    expect(left.gone).toEqual([false, true]);
    expect(apply(left, 0, { t: 'roll' }, T0)).toBeNull();
  });

  it('parseAction and parseView accept valid payloads and reject malformed ones', () => {
    expect(parseAction({ t: 'roll' })).toEqual({ t: 'roll' });
    expect(parseAction({ t: 'chooseKind', kind: 'kiss' })).toEqual({ t: 'chooseKind', kind: 'kiss' });
    expect(parseAction({ t: 'pickFinale', index: 2 })).toEqual({ t: 'pickFinale', index: 2 });
    for (const bad of [null, 'roll', {}, { t: 'chooseKind', kind: 'finale' }, { t: 'pickFinale', index: 3 }, { t: 'unknown' }]) {
      expect(parseAction(bad)).toBeNull();
    }

    let s = init(players, makeSettings({ boardLength: 40 }, { heat: 4 }), 4, T0);
    s = must(s, 0, { t: 'roll' });
    const good = JSON.parse(JSON.stringify({ pub: publicView(s), priv: privateView(s, 0) }));
    expect(parseView(good)).toEqual(good);
    expect(jsonSize(good.pub)).toBeLessThanOrEqual(24 * 1024);

    const reject = (mutate: (v: any) => void) => {
      const v = structuredClone(good);
      mutate(v);
      expect(parseView(v)).toBeNull();
    };
    reject((v) => (v.pub.phase = 'bogus'));
    reject((v) => (v.pub.boardLength = 30));
    reject((v) => (v.pub.actor = 2));
    reject((v) => (v.pub.pos = [0]));
    reject((v) => (v.pub.pos = [0, 99]));
    reject((v) => (v.pub.maxHeat = 5));
    reject((v) => (v.pub.lastMove.die = 7));
    reject((v) => (v.priv = { secret: 1 }));
    expect(parseView(null)).toBeNull();
  });

  it('plays full matches through MatchRunner in pass and online modes on short and normal boards', () => {
    for (const mode of ['pass', 'online'] as const) {
      for (const boardLength of [24, 40] as const) {
        const settings = makeSettings({ boardLength, strip: true }, { heat: 4 });
        const r = new MatchRunner(game, players, settings, { manual: true, now: () => T0, seed: 42 + boardLength, mode });
        let guard = 0;

        while (!r.over && guard++ < 300) {
          const pub = r.view(null).pub as ReturnType<typeof publicView>;
          expect(parseView(JSON.parse(JSON.stringify(r.view(0))))).not.toBeNull();
          if (pub.phase === 'roll') {
            expect(r.submit(pub.actor, { t: 'roll' })).toBe(true);
          } else if (pub.phase === 'choice') {
            const partner = pub.actor === 0 ? 1 : 0;
            expect(r.submit(partner, { t: 'chooseKind', kind: 'kiss' })).toBe(true);
          } else if (pub.phase === 'card') {
            expect(r.submit(pub.actor, { t: 'done' })).toBe(true);
          } else if (pub.phase === 'finale') {
            expect(r.submit(pub.winner!, { t: 'pickFinale', index: 0 })).toBe(true);
          }
        }

        expect(r.over).toBe(true);
        const sum = r.summary();
        expect(sum.outcome).not.toBeNull();
        expect(sum.outcome!.winners.length).toBe(1);
        r.stop();
      }
    }
  });

  it('game definition flags match spec', () => {
    expect(game.id).toBe('lovers-lane');
    expect(game.order).toBe(30);
    expect(game.minPlayers).toBe(2);
    expect(game.maxPlayers).toBe(2);
    expect(game.passAndPlay).toBe(true);
    expect(game.hiddenInfo).toBe(false);
    expect(game.settings.parse({ boardLength: 99, strip: 'nope', couple: null })).toEqual(game.settings.defaults);
  });
});

describe('give / receive directions', () => {
  const VALID = ['ab', 'ba', 'mutual', 'talk'];

  it('every directional tag on every card has an explicit, valid dir', () => {
    for (const c of CARDS) {
      for (const t of c.tags ?? []) {
        if (!isDirTag(t)) continue;
        expect(VALID, `${c.id} ${t}`).toContain(c.dir?.[t]);
      }
      for (const t of Object.keys(c.dir ?? {})) expect(c.tags, `${c.id} dir without tag ${t}`).toContain(t);
    }
  });

  const mkCouple = (prefs0: Record<string, string>, prefs1: Record<string, string>): CoupleSetup =>
    parseCouple({
      ...DEFAULT_COUPLE,
      heat: 4,
      limits: [],
      props: [...PROPS],
      partners: [
        { ...DEFAULT_COUPLE.partners[0], prefs: prefs0 },
        { ...DEFAULT_COUPLE.partners[1], prefs: prefs1 },
      ],
    });

  const combos = (t: string) => {
    const out: [Record<string, string>, Record<string, string>][] = [];
    for (const x of ['give', 'receive', 'none', 'both']) for (const y of ['give', 'receive', 'none', 'both']) out.push([{ [t]: x }, { [t]: y }]);
    return out;
  };

  it('eligible cards and engine draws respect give/receive for the real actor', () => {
    for (const t of DIR_TAGS) {
      for (const [p0, p1] of combos(t)) {
        const couple = mkCouple(p0, p1);
        for (const apart of [false, true]) {
          const cp = { ...couple, apart };
          for (const actor of [0, 1] as const) {
            for (const c of eligible(CARDS, cp, actor)) expect(tagsAllowed(c.tags, c.dir, cp, actor), c.id).toBe(true);
          }
          for (let seed = 1; seed <= 12; seed++) {
            const players: PlayerInfo[] = [
              { seat: 0, name: 'A' },
              { seat: 1, name: 'B' },
            ] as unknown as PlayerInfo[];
            let s = init(players, { couple: cp, boardLength: 24, strip: true }, seed, 0);
            for (let i = 0; i < 400 && s.phase !== 'over'; i++) {
              let next: typeof s | null = null;
              if (s.phase === 'roll') next = apply(s, s.actor, { t: 'roll' }, 0);
              else if (s.phase === 'choice') next = apply(s, s.actor === 0 ? 1 : 0, { t: 'chooseKind', kind: (['kiss', 'tease', 'truth', 'strip', 'wild'] as const)[i % 5]! }, 0);
              else if (s.phase === 'card') {
                const c = s.card ? CARD_BY_ID.get(s.card.id) : null;
                if (c) expect(tagsAllowed(c.tags, c.dir, cp, s.actor), `${c.id} actor ${s.actor}`).toBe(true);
                next = apply(s, s.actor, { t: 'done' }, 0);
              } else if (s.phase === 'finale') {
                for (const fc of s.finaleChoices) {
                  const c = CARD_BY_ID.get(fc.id)!;
                  expect(tagsAllowed(c.tags, c.dir, cp, s.winner!), `${c.id} winner ${s.winner}`).toBe(true);
                }
                next = apply(s, s.winner!, { t: 'pickFinale', index: 0 }, 0);
                if (!next) next = apply(s, s.winner!, { t: 'end' }, 0);
              }
              if (!next) break;
              s = next;
            }
          }
        }
      }
    }
  });
});

describe('physical access', () => {
  const flags = ACCESS_FLAGS;
  const mkAccess = (flag: AccessFlag | null, seat: 0 | 1, extra: Partial<CoupleSetup> = {}): CoupleSetup => ({
    ...DEFAULT_COUPLE,
    heat: 4,
    ...extra,
    partners: [
      { ...DEFAULT_COUPLE.partners[0], ...(flag && seat === 0 ? { access: [flag] } : {}) },
      { ...DEFAULT_COUPLE.partners[1], ...(flag && seat === 1 ? { access: [flag] } : {}) },
    ],
  });
  const allProps = PROPS.map((p) => p.id);

  it('every needs / forAccess value is valid', () => {
    for (const c of CARDS) {
      for (const role of ['a', 'b'] as const) {
        for (const n of c.needs?.[role] ?? []) expect(NEEDS, `${c.id} ${role}`).toContain(n);
        if (c.needs?.[role]) expect(c.needs[role]!.length, c.id).toBeGreaterThan(0);
      }
      for (const role of ['a', 'b'] as const) {
        const f = c.forAccess?.[role];
        if (f) expect(flags, c.id).toContain(f);
      }
    }
  });

  it('no drawn card violates accessAllowed for the real actor, over full matches', () => {
    for (const flag of flags) {
      for (const seat of [0, 1] as const) {
        for (const apart of [false, true]) {
          const cp = mkAccess(flag, seat, { apart, props: allProps });
          for (let seed = 1; seed <= 15; seed++) {
            let s = init(players, makeSettings({ boardLength: 24, strip: true }, cp), seed, T0);
            for (let i = 0; i < 400 && s.phase !== 'over'; i++) {
              let next: LoversLaneState | null = null;
              if (s.phase === 'roll') next = apply(s, s.actor, { t: 'roll' }, T0);
              else if (s.phase === 'choice') {
                const kinds = ['kiss', 'tease', 'truth', 'strip', 'wild'] as const;
                next = apply(s, s.actor === 0 ? 1 : 0, { t: 'chooseKind', kind: kinds[i % 5]! }, T0);
              } else if (s.phase === 'card') {
                const c = s.card ? CARD_BY_ID.get(s.card.id) : null;
                if (c) expect(accessAllowed(c, cp, s.actor), `${flag} seat ${seat} ${c.id}`).toBe(true);
                next = apply(s, s.actor, { t: 'done' }, T0);
              } else if (s.phase === 'finale') {
                for (const fc of s.finaleChoices) {
                  expect(accessAllowed(CARD_BY_ID.get(fc.id)!, cp, s.winner!), `${flag} finale ${fc.id}`).toBe(true);
                }
                next = apply(s, s.winner!, { t: 'pickFinale', index: 0 }, T0) ?? apply(s, s.winner!, { t: 'end' }, T0);
              }
              if (!next) break;
              s = next;
            }
          }
        }
      }
    }
  });

  it('forAccess cards only show when the partner has the flag, and exist for every flag', () => {
    const access = CARDS.filter((c) => c.forAccess);
    expect(access.length).toBeGreaterThanOrEqual(40);
    for (const flag of flags) {
      for (const role of ['a', 'b'] as const) {
        const mine = access.filter((c) => c.forAccess?.[role] === flag);
        expect(mine.length, `${flag} ${role}`).toBeGreaterThan(0);
        for (const actor of [0, 1] as const) {
          const holder = role === 'a' ? actor : actor === 0 ? 1 : 0;
          for (const apart of [false, true]) {
            const without = mkAccess(null, 0, { apart, props: allProps });
            expect(eligible(mine, without, actor).length).toBe(0);
            const withF = mkAccess(flag, holder as 0 | 1, { apart, props: allProps });
            for (const c of eligible(mine, withF, actor)) expect(accessAllowed(c, withF, actor)).toBe(true);
          }
        }
      }
      // some access card for this flag is drawable in each mode
      for (const apart of [false, true]) {
        const cp = mkAccess(flag, 0, { apart, props: allProps });
        const n = eligible(access, cp, 0).length + eligible(access, cp, 1).length;
        expect(n, `${flag} ${apart ? 'apart' : 'together'}`).toBeGreaterThan(0);
      }
    }
  });

  it('every deck stays healthy with mobility on either partner', () => {
    const counts: string[] = [];
    for (const seat of [0, 1] as const) {
      for (const deck of Object.keys(DECKS) as DeckKind[]) {
        for (const h of [1, 2, 3, 4] as const) {
          for (const apart of [false, true]) {
            const cp = mkAccess('mobility', seat, { heat: h, apart });
            const n = eligible(DECKS[deck], cp, 0, { minHeat: h }).length;
            const n1 = eligible(DECKS[deck], cp, 1, { minHeat: h }).length;
            counts.push(`seat${seat} ${deck} h${h} ${apart ? 'apart' : 'tog'}: ${n}/${n1}`);
            const min = deck === 'finale' ? 8 : deck === 'truth' ? 30 : apart ? 15 : 20;
            expect(Math.min(n, n1), `${deck} h${h} ${apart} seat${seat}`).toBeGreaterThanOrEqual(min);
          }
        }
      }
    }
    if (process.env.ACCESS_COUNTS) console.log(counts.join('\n'));
  });

  it('strip deck stays usable when the actor has limited hands', () => {
    for (const seat of [0, 1] as const) {
      for (const h of [1, 2, 3, 4] as const) {
        for (const apart of [false, true]) {
          const cp = mkAccess('hands', seat, { heat: h, apart });
          const n = eligible(STRIP_CARDS, cp, seat, { minHeat: h }).length;
          expect(n, `strip h${h} ${apart ? 'apart' : 'together'} seat${seat}`).toBeGreaterThanOrEqual(apart ? 12 : 20);
        }
      }
    }
  });

  it('timers shrink for low stamina', () => {
    const cp = mkAccess('stamina', 0, { props: allProps });
    let s = init(players, makeSettings({ boardLength: 24, strip: true }, cp), 3, T0);
    for (let i = 0; i < 300 && s.phase !== 'over'; i++) {
      if (s.phase === 'card' && s.card?.secs) expect(s.card.secs).toBeLessThanOrEqual(45);
      const a = s.phase === 'roll' ? apply(s, s.actor, { t: 'roll' }, T0)
        : s.phase === 'choice' ? apply(s, s.actor === 0 ? 1 : 0, { t: 'chooseKind', kind: 'kiss' }, T0)
        : s.phase === 'card' ? apply(s, s.actor, { t: 'done' }, T0)
        : s.phase === 'finale' ? apply(s, s.winner!, { t: 'pickFinale', index: 0 }, T0) : null;
      if (!a) break;
      s = a;
    }
  });
});

describe('lovers-lane numb-below-the-waist coverage', () => {
  it('keeps enough kiss, tease and wild cards at heat 4 for a partner with no lower-body feeling, none touching a numb zone', () => {
    const couple: CoupleSetup = {
      ...DEFAULT_COUPLE,
      heat: 4,
      partners: [
        { ...DEFAULT_COUPLE.partners[0]! },
        { ...DEFAULT_COUPLE.partners[1]!, access: ['mobility'], feel: { genitals: 'none', bum: 'none', thighs: 'none', legs: 'none', feet: 'none' } },
      ],
    };
    const numb = ['genitals', 'bum', 'thighs', 'legs', 'feet'] as const;
    for (const [deck, cards] of [['kiss', KISS_CARDS], ['tease', TEASE_CARDS], ['wild', WILD_CARDS]] as const) {
      const pool = eligible(cards, couple, 0, { heat: 4, minHeat: 4 });
      expect(pool.length, `${deck} at heat 4`).toBeGreaterThanOrEqual(25);
      for (const c of pool) {
        const z = touchedZones(c).b;
        for (const zone of numb) expect(z.has(zone), `${c.id} touches ${zone}`).toBe(false);
        for (const zone of z) expect(feelOf(couple.partners[1]!, zone), c.id).not.toBe('none');
      }
    }
  });
});

describe("Partner's choice tokens (forfeits)", () => {
  /** Drive the match with harmless moves until `stop` holds (or the game ends). */
  function drive(s: LoversLaneState, stop: (s: LoversLaneState) => boolean): LoversLaneState {
    for (let i = 0; i < 400 && !stop(s) && s.phase !== 'finale' && s.phase !== 'over'; i++) {
      const partner = s.actor === 0 ? 1 : 0;
      if (s.phase === 'roll') s = must(s, s.actor, { t: 'roll' });
      else if (s.phase === 'choice') s = must(s, partner, { t: 'chooseKind', kind: 'kiss' });
      else s = must(s, s.actor, { t: 'done' });
    }
    return s;
  }
  const onCard = (s: LoversLaneState) => s.phase === 'card' && s.card !== null && s.origin !== 'rest';

  /** Seat 0 skips a card so seat 1 holds a token; returns with seat 0 showing a fresh card square card. */
  function withToken(mode: 'online' | 'pass' = 'online', couple?: Partial<CoupleSetup>, seed = 7): LoversLaneState {
    let s = init(players, makeSettings({}, couple ?? {}), seed, T0, mode);
    s = drive(s, (x) => onCard(x) && x.actor === 0);
    s = must(s, 0, { t: 'skip' });
    expect(s.forfeits).toEqual([0, 1]);
    s = drive(s, (x) => onCard(x) && x.actor === 0);
    expect(s.forfeits).toEqual([0, 1]);
    expect(onCard(s) && s.actor === 0).toBe(true);
    return s;
  }

  it('skipping earns the partner a token', () => {
    let s = init(players, makeSettings(), 5, T0);
    s = drive(s, onCard);
    const actor = s.actor;
    s = must(s, actor, { t: 'skip' });
    expect(s.forfeits[actor === 0 ? 1 : 0]).toBe(1);
    expect(s.forfeits[actor]).toBe(0);
    expect(publicView(s).forfeits).toEqual(s.forfeits);
  });

  it('the partner spends a token on a showing card and picks one of 3 same-deck alternatives', () => {
    let s = withToken();
    const cur = s.card!;
    expect(apply(s, 0, { t: 'spend' }, T0)).toBeNull(); // not on your own turn
    s = must(s, 1, { t: 'spend' });
    expect(s.phase).toBe('choosing');
    expect(s.forfeits).toEqual([0, 0]);
    expect(s.options).toHaveLength(CHOICE_OPTIONS);
    expect(new Set(s.options).size).toBe(CHOICE_OPTIONS);
    for (const id of s.options) {
      expect(CARD_BY_ID.get(id)!.deck).toBe(cur.deck);
      expect(id).not.toBe(cur.id);
      expect(s.usedIds).not.toContain(id);
    }
    expect(apply(s, 0, { t: 'done' }, T0)).toBeNull();
    expect(apply(s, 0, { t: 'skip' }, T0)).toBeNull();
    expect(apply(s, 0, { t: 'roll' }, T0)).toBeNull();
    expect(apply(s, 0, { t: 'pickFor', id: s.options[0]! }, T0)).toBeNull(); // only the chooser picks
    expect(apply(s, 1, { t: 'pickFor', id: cur.id }, T0)).toBeNull(); // must be offered
    const pickId = s.options[1]!;
    s = must(s, 1, { t: 'pickFor', id: pickId });
    expect(s.phase).toBe('card');
    expect(s.card).toMatchObject({ id: pickId, deck: cur.deck, chosenBy: 1 });
    expect(s.usedIds).toContain(pickId);
    expect(apply(s, 1, { t: 'spend' }, T0)).toBeNull(); // no second spend on one card
  });

  it('rejects illegal spends: no token, own turn, twice, rest/non-card squares, other phases', () => {
    let s = init(players, makeSettings(), 3, T0);
    expect(apply(s, 1, { t: 'spend' }, T0)).toBeNull(); // roll phase
    s = drive(s, onCard);
    expect(apply(s, s.actor === 0 ? 1 : 0, { t: 'spend' }, T0)).toBeNull(); // no token
    expect(apply(s, s.actor, { t: 'spend' }, T0)).toBeNull();

    const w = withToken();
    const c = must(w, 1, { t: 'spend' });
    expect(apply(c, 1, { t: 'spend' }, T0)).toBeNull(); // already choosing
    // Rest square (no card) cannot take a token.
    const rest = { ...w, origin: 'rest' as const, card: null };
    expect(apply(rest, 1, { t: 'spend' }, T0)).toBeNull();
    // A finished turn / roll phase cannot.
    const next = must(w, 0, { t: 'done' });
    expect(apply(next, 1, { t: 'spend' }, T0)).toBeNull();
    // Finale choices are not spendable.
    let f = withToken();
    f = { ...f, phase: 'finale', card: null, origin: null, winner: 0, finaleChoices: [] };
    expect(apply(f, 1, { t: 'spend' }, T0)).toBeNull();
    expect(apply({ ...w, phase: 'over' }, 1, { t: 'spend' }, T0)).toBeNull();
    // Nothing to offer -> nothing is spent.
    expect(apply(w, 1, { t: 'pickFor', id: w.card!.id }, T0)).toBeNull();
  });

  it('skipping a chosen card gives the token back; board state is untouched', () => {
    const w = withToken();
    let s = must(w, 1, { t: 'spend' });
    s = must(s, 1, { t: 'pickFor', id: s.options[0]! });
    expect(s.pos).toEqual(w.pos);
    expect(s.origin).toBe(w.origin);
    s = must(s, 0, { t: 'skip' });
    expect(s.forfeits).toEqual([0, 1]);
    expect(s.phase).toBe('roll');
  });

  it('online the options are private to the chooser; on one phone they are on the shared screen', () => {
    const on = must(withToken('online'), 1, { t: 'spend' });
    expect(publicView(on).options).toBeNull();
    expect(publicView(on).chooser).toBe(1);
    expect(privateView(on, 1)).toEqual({ options: on.options });
    expect(privateView(on, 0)).toBeNull();
    const actorJson = JSON.stringify({ pub: publicView(on), priv: privateView(on, 0) });
    for (const id of on.options) expect(actorJson).not.toContain(id);
    const view = JSON.parse(JSON.stringify({ pub: publicView(on), priv: privateView(on, 1) }));
    expect(parseView(view)).toEqual(view);
    expect(summary(publicView(on)).toAct).toEqual([1]);

    const pass = must(withToken('pass'), 1, { t: 'spend' });
    expect(publicView(pass).options).toEqual(pass.options);
    expect(privateView(pass, 1)).toBeNull();
    const pv = JSON.parse(JSON.stringify({ pub: publicView(pass), priv: null }));
    expect(parseView(pv)).toEqual(pv);
  });

  it('offered options respect the actor filters (limits, prefs, access, body map)', () => {
    const couple = parseCouple({
      heat: 4,
      limits: ['nudity'],
      partners: [
        { name: 'A', body: 'vulva', access: ['mobility'], feel: { genitals: 'none' } },
        { name: 'B', body: 'penis', prefs: { oral: 'none' } },
      ],
    });
    let offered = 0;
    for (let seed = 1; seed <= 25; seed++) {
      const s = must(withToken('online', couple, seed), 1, { t: 'spend' });
      const deck = DECKS[s.card!.deck];
      const allowed = new Set(eligible(deck, couple, 0).map((c) => c.id));
      for (const id of s.options) {
        offered++;
        expect(allowed.has(id), id).toBe(true);
        expect(CARD_BY_ID.get(id)!.heat).toBeLessThanOrEqual(squareZoneMaxHeat(s.pos[0], s.settings.boardLength, couple.heat));
      }
    }
    expect(offered).toBeGreaterThan(0);
  });

  it('rejects malformed token actions and views', () => {
    expect(parseAction({ t: 'pickFor', id: 'nope' })).toBeNull();
    expect(parseAction({ t: 'pickFor' })).toBeNull();
    expect(parseAction({ t: 'spend' })).toEqual({ t: 'spend' });
    const on = must(withToken(), 1, { t: 'spend' });
    const other = [...CARD_BY_ID.values()].find((c) => c.deck !== on.card!.deck)!.id;
    expect(parseView(JSON.parse(JSON.stringify({ pub: publicView(on), priv: { options: [other] } })))).toBeNull(); // wrong deck
    expect(parseView(JSON.parse(JSON.stringify({ pub: publicView(on), priv: { options: ['zz'] } })))).toBeNull();
    expect(parseView(JSON.parse(JSON.stringify({ pub: { ...publicView(on), chooser: null }, priv: null })))).toBeNull(); // choosing needs a chooser
    expect(parseView(JSON.parse(JSON.stringify({ pub: { ...publicView(on), chooser: 0 }, priv: null })))).toBeNull(); // chooser is the actor
    expect(parseView(JSON.parse(JSON.stringify({ pub: { ...publicView(on), card: null }, priv: null })))).toBeNull();
    expect(parseView(JSON.parse(JSON.stringify({ pub: { ...publicView(on), forfeits: [0] }, priv: null })))).toBeNull();
    const w = withToken();
    expect(parseView(JSON.parse(JSON.stringify({ pub: publicView(w), priv: { options: [other] } })))).toBeNull(); // priv only while choosing
    expect(parseView(JSON.parse(JSON.stringify({ pub: { ...publicView(w), chooser: 1 }, priv: null })))).toBeNull();
    const bad = JSON.parse(JSON.stringify({ pub: publicView(w), priv: null }));
    bad.pub.card.chosenBy = 2;
    expect(parseView(bad)).toBeNull();
  });

  it('summary shows leftover tickets as favours at the end', () => {
    let s = withToken();
    s = { ...s, phase: 'over', endReason: 'ended' };
    const sum = summary(publicView(s));
    expect(sum.outcome!.text).toContain('favours');
    expect(sum.scores![1]).toContain('🎟️');
  });

  it('full simulated matches with tokens earned and spent stay valid', () => {
    for (const mode of ['pass', 'online'] as const) {
      const settings = makeSettings({ boardLength: 24 }, { heat: 4 });
      const r = new MatchRunner(game, players, settings, { manual: true, now: () => T0, seed: 99, mode });
      let guard = 0;
      let spent = 0;
      while (!r.over && guard++ < 800) {
        const pub = r.view(null).pub as ReturnType<typeof publicView>;
        const partner = pub.actor === 0 ? 1 : 0;
        expect(parseView(JSON.parse(JSON.stringify(r.view(0))))).not.toBeNull();
        expect(parseView(JSON.parse(JSON.stringify(r.view(1))))).not.toBeNull();
        if (pub.phase === 'roll') expect(r.submit(pub.actor, { t: 'roll' })).toBe(true);
        else if (pub.phase === 'choice') expect(r.submit(partner, { t: 'chooseKind', kind: 'kiss' })).toBe(true);
        else if (pub.phase === 'choosing') {
          const opts = pub.options ?? (r.view(pub.chooser!).priv as { options: string[] }).options;
          expect(r.submit(pub.chooser!, { t: 'pickFor', id: opts[0]! })).toBe(true);
        } else if (pub.phase === 'card') {
          if (pub.card && pub.card.chosenBy === undefined && pub.forfeits[partner]! > 0 && pub.origin !== 'rest') {
            expect(r.submit(partner, { t: 'spend' })).toBe(true);
            spent++;
          } else if (pub.card && pub.forfeits[0] + pub.forfeits[1] === 0 && pub.card.chosenBy === undefined) {
            expect(r.submit(pub.actor, { t: 'skip' })).toBe(true);
          } else expect(r.submit(pub.actor, { t: 'done' })).toBe(true);
        } else if (pub.phase === 'finale') expect(r.submit(pub.winner!, { t: 'pickFinale', index: 0 })).toBe(true);
      }
      expect(r.over).toBe(true);
      expect(spent).toBeGreaterThan(0);
      r.stop();
    }
  });
});

describe('timed cards wait for Start', () => {
  /** Play harmless moves until a card square shows a timed card (not Rest). */
  function toTimedCard(seed: number, mode: 'online' | 'pass' = 'online'): LoversLaneState {
    let s = init(players, makeSettings({ boardLength: 40 }, { heat: 4 }), seed, T0, mode);
    for (let i = 0; i < 400; i++) {
      if (s.phase === 'card' && s.card?.secs && s.origin !== 'rest') return s;
      if (s.phase === 'finale' || s.phase === 'over') break;
      const partner = s.actor === 0 ? 1 : 0;
      if (s.phase === 'roll') s = must(s, s.actor, { t: 'roll' });
      else if (s.phase === 'choice') s = must(s, partner, { t: 'chooseKind', kind: 'kiss' });
      else s = must(s, s.actor, { t: 'done' });
    }
    throw new Error('no timed card');
  }

  it('a timed card shows its length but no running timer until Start; Start is once and either partner may press it', () => {
    let s = toTimedCard(11);
    const pub = publicView(s);
    expect(pub.timedMs).toBe(s.card!.secs! * 1000);
    expect(pub.timer).toBeNull();
    expect(pub.started).toBe(false);
    const n0 = s.timerN;
    const partner = s.actor === 0 ? 1 : 0;
    s = must(s, partner, { t: 'start' });
    expect(s.started).toBe(true);
    expect(s.timerN).toBe(n0 + 1);
    expect(publicView(s).timer).toEqual({ n: n0 + 1, limitMs: s.card!.secs! * 1000 });
    expect(apply(s, s.actor, { t: 'start' }, T0)).toBeNull(); // only once
    s = must(s, s.actor, { t: 'done' });
    expect(s.started).toBe(false);
    expect(publicView(s).timer).toBeNull();
  });

  it('Start is refused for untimed cards, board moves and other phases', () => {
    let s = init(players, makeSettings({ boardLength: 40 }, { heat: 4 }), 1, T0);
    expect(apply(s, 0, { t: 'start' }, T0)).toBeNull(); // roll phase
    s = withSeed(s, seedForDie(5));
    s = must(s, 0, { t: 'roll' }); // shortcut, no card
    expect(s.origin).toBe('shortcut');
    expect(apply(s, 0, { t: 'start' }, T0)).toBeNull();
    const untimed = { ...toTimedCard(11) };
    untimed.card = { ...untimed.card!, secs: null };
    expect(apply(untimed, 0, { t: 'start' }, T0)).toBeNull();
    expect(parseAction({ t: 'start' })).toEqual({ t: 'start' });
  });

  it('a Partner\'s choice ticket can be spent only before the timer starts, and the chosen card waits for its own Start', () => {
    let found = 0;
    for (let seed = 1; seed <= 60 && found < 3; seed++) {
      let s = toTimedCard(seed);
      const partner: 0 | 1 = s.actor === 0 ? 1 : 0;
      s = { ...s, forfeits: partner === 0 ? [1, 0] : [0, 1] };
      const started = must(s, partner, { t: 'start' });
      expect(apply(started, partner, { t: 'spend' }, T0)).toBeNull(); // mid-timer: refused
      const spent = apply(s, partner, { t: 'spend' }, T0);
      if (!spent) continue; // no alternatives in this deck
      found++;
      expect(apply(spent, partner, { t: 'start' }, T0)).toBeNull(); // nothing to start while choosing
      const picked = must(spent, partner, { t: 'pickFor', id: spent.options[0]! });
      expect(picked.started).toBe(false);
      expect(publicView(picked).timer).toBeNull();
    }
    expect(found).toBeGreaterThan(0);
  });

  it('views keep the timer consistent with Start', () => {
    let s = toTimedCard(11);
    const before = JSON.parse(JSON.stringify({ pub: publicView(s), priv: null }));
    expect(parseView(before)).toEqual(before);
    expect(parseView({ ...before, pub: { ...before.pub, started: true } })).toBeNull(); // started without a timer
    expect(parseView({ ...before, pub: { ...before.pub, timer: { n: 1, limitMs: before.pub.timedMs } } })).toBeNull();
    s = must(s, s.actor, { t: 'start' });
    const after = JSON.parse(JSON.stringify({ pub: publicView(s), priv: null }));
    expect(parseView(after)).toEqual(after);
    expect(parseView({ ...after, pub: { ...after.pub, timer: { n: 1, limitMs: 999 } } })).toBeNull(); // wrong length
    expect(parseView({ ...after, pub: { ...after.pub, timedMs: undefined } })).toBeNull();
  });

  it('card squares are quiet housekeeping; roll, picks and the finale are real turns', () => {
    let s = toTimedCard(11);
    expect(summary(publicView(s)).quiet).toBe(true);
    expect(summary(publicView(s)).toAct).toEqual([0, 1]);
    s = must(s, s.actor, { t: 'done' });
    expect(s.phase).toBe('roll');
    expect(summary(publicView(s)).quiet).toBeFalsy();
    const st = summary(publicView(s)).status!;
    expect(st.length).toBeLessThanOrEqual(16); // short enough not to truncate on a 360 px phone
    for (let seed = 1; seed <= 30; seed++) {
      let x = init(players, makeSettings({ boardLength: 24 }, { heat: 4 }), seed, T0);
      for (let i = 0; i < 120 && x.phase !== 'over'; i++) {
        expect(summary(publicView(x)).status!.length, summary(publicView(x)).status).toBeLessThanOrEqual(16);
        const partner = x.actor === 0 ? 1 : 0;
        if (x.phase === 'roll') x = must(x, x.actor, { t: 'roll' });
        else if (x.phase === 'choice') x = must(x, partner, { t: 'chooseKind', kind: 'kiss' });
        else if (x.phase === 'finale') x = must(x, x.winner!, { t: 'pickFinale', index: 0 });
        else x = must(x, x.actor, { t: 'done' });
      }
    }
  });

  it('records each partner\'s route and reveals it only at the end', () => {
    const r = new MatchRunner(game, players, makeSettings({ boardLength: 24 }, { heat: 4 }), { manual: true, now: () => T0, seed: 5, mode: 'pass' });
    let guard = 0;
    while (!r.over && guard++ < 400) {
      const pub = r.view(null).pub as ReturnType<typeof publicView>;
      expect(pub.trail).toBeNull();
      const partner = pub.actor === 0 ? 1 : 0;
      if (pub.phase === 'roll') r.submit(pub.actor, { t: 'roll' });
      else if (pub.phase === 'choice') r.submit(partner, { t: 'chooseKind', kind: 'tease' });
      else if (pub.phase === 'card') {
        if (pub.timedMs > 0 && !pub.started) r.submit(partner, { t: 'start' });
        else r.submit(pub.actor, { t: 'done' });
      } else if (pub.phase === 'finale') r.submit(pub.winner!, { t: 'pickFinale', index: 0 });
    }
    expect(r.over).toBe(true);
    const end = r.view(null) as ReturnType<typeof r.view>;
    const pub = end.pub as ReturnType<typeof publicView>;
    expect(pub.trail).not.toBeNull();
    for (const seat of [0, 1] as const) {
      const t = pub.trail![seat];
      expect(t[0]).toBe(0);
      expect(trailSquare(t[t.length - 1]!)).toBe(pub.pos[seat]);
      // A walk only ever goes forward 1-6 squares; everything else is marked as a jump.
      for (let i = 1; i < t.length; i++) {
        if (t[i]! >= 0) {
          const d = t[i]! - trailSquare(t[i - 1]!);
          expect(d).toBeGreaterThanOrEqual(1);
          expect(d).toBeLessThanOrEqual(6);
        }
      }
    }
    const wt = pub.trail![pub.winner!];
    expect(wt[wt.length - 1]).toBe(24);
    expect(parseView(JSON.parse(JSON.stringify(end)))).not.toBeNull();
    expect(jsonSize(pub)).toBeLessThanOrEqual(24 * 1024);
    r.stop();
  });

  it('marks alleys, steps and swaps as jumps in the route', () => {
    let s = init(players, makeSettings({ boardLength: 40 }, { heat: 4 }), 1, T0);
    s = withSeed(s, seedForDie(5));
    s = must(s, 0, { t: 'roll' }); // 0 -> 5, alley to 9
    expect(s.trail[0]).toEqual([0, 5, -10]);
    s = must(s, 0, { t: 'done' });
    s = { ...s, pos: [9, 10] };
    s = withSeed(s, seedForDie(6));
    s = must(s, 1, { t: 'roll' }); // 10 -> 16 swap with seat 0 at 9
    expect(s.trail[1]).toEqual([0, 16, -10]);
    expect(s.trail[0]).toEqual([0, 5, -10, -17]);
  });
});
