import { cardSecs, eligible, pickCard } from '../../couple/content';
import { DEFAULT_COUPLE, HEATS, parseCouple, type CoupleSetup, type Heat } from '../../couple/setup';
import { makeRng } from '../rng';
import type { GameEngine, Outcome, PartyView, PlayerInfo, PlayMode, Seat, ViewSummary } from '../types';
import { bool, isInt, isIntArray, isObj, isStr, pick } from '../util';
import { CARD_BY_ID, DECKS, FINALE_CARDS, type DeckKind, type LaneCard } from './cards';

// ---- settings ---------------------------------------------------------------------------------

export type BoardLen = 24 | 40;

export interface LoversLaneSettings {
  couple: CoupleSetup;
  boardLength: BoardLen;
  strip: boolean;
}

export const DEFAULT_SETTINGS: LoversLaneSettings = {
  couple: DEFAULT_COUPLE,
  boardLength: 40,
  strip: true,
};

export function parseSettings(x: unknown): LoversLaneSettings {
  const o = isObj(x) ? x : {};
  const couple = parseCouple(o.couple);
  const boardLength = pick(o.boardLength, [24, 40] as const, DEFAULT_SETTINGS.boardLength);
  const rawStrip = bool(o.strip, DEFAULT_SETTINGS.strip);
  return {
    couple,
    boardLength,
    strip: rawStrip && !couple.limits.includes('nudity'),
  };
}

// ---- board ------------------------------------------------------------------------------------

export type SquareKind =
  | 'start'
  | 'kiss'
  | 'tease'
  | 'truth'
  | 'strip'
  | 'wild'
  | 'swap'
  | 'rest'
  | 'shortcut'
  | 'slide'
  | 'choice'
  | 'bed';

export interface BoardSquare {
  index: number;
  kind: SquareKind;
  label: string;
  delta?: number;
}

type RawSquare = { kind: SquareKind; delta?: number };

const LABELS: Record<SquareKind, string> = {
  start: 'Start',
  kiss: 'Kiss',
  tease: 'Tease',
  truth: 'Truth',
  strip: 'Strip',
  wild: 'Wild',
  swap: 'Swap',
  rest: 'Rest',
  shortcut: 'Shortcut',
  slide: 'Slide',
  choice: 'Their pick',
  bed: 'Bed',
};

const BOARD_40: readonly RawSquare[] = [
  { kind: 'start' }, // 0
  { kind: 'kiss' }, // 1
  { kind: 'truth' }, // 2
  { kind: 'tease' }, // 3
  { kind: 'kiss' }, // 4
  { kind: 'shortcut', delta: 4 }, // 5 -> 9 (wild)
  { kind: 'truth' }, // 6
  { kind: 'rest' }, // 7
  { kind: 'tease' }, // 8
  { kind: 'wild' }, // 9
  { kind: 'choice' }, // 10
  { kind: 'strip' }, // 11
  { kind: 'kiss' }, // 12
  { kind: 'slide', delta: -4 }, // 13 -> 9 (wild)
  { kind: 'truth' }, // 14
  { kind: 'tease' }, // 15
  { kind: 'swap' }, // 16
  { kind: 'strip' }, // 17
  { kind: 'shortcut', delta: 5 }, // 18 -> 23 (kiss)
  { kind: 'rest' }, // 19
  { kind: 'wild' }, // 20
  { kind: 'choice' }, // 21
  { kind: 'truth' }, // 22
  { kind: 'kiss' }, // 23
  { kind: 'strip' }, // 24
  { kind: 'slide', delta: -5 }, // 25 -> 20 (wild)
  { kind: 'tease' }, // 26
  { kind: 'swap' }, // 27
  { kind: 'kiss' }, // 28
  { kind: 'shortcut', delta: 3 }, // 29 -> 32 (truth)
  { kind: 'rest' }, // 30
  { kind: 'strip' }, // 31
  { kind: 'truth' }, // 32
  { kind: 'tease' }, // 33
  { kind: 'wild' }, // 34
  { kind: 'slide', delta: -5 }, // 35 -> 30 (rest)
  { kind: 'choice' }, // 36
  { kind: 'strip' }, // 37
  { kind: 'kiss' }, // 38
  { kind: 'wild' }, // 39
  { kind: 'bed' }, // 40
];

const BOARD_24: readonly RawSquare[] = [
  { kind: 'start' }, // 0
  { kind: 'kiss' }, // 1
  { kind: 'truth' }, // 2
  { kind: 'tease' }, // 3
  { kind: 'shortcut', delta: 3 }, // 4 -> 7 (kiss)
  { kind: 'rest' }, // 5
  { kind: 'choice' }, // 6
  { kind: 'kiss' }, // 7
  { kind: 'strip' }, // 8
  { kind: 'wild' }, // 9
  { kind: 'slide', delta: -3 }, // 10 -> 7 (kiss)
  { kind: 'tease' }, // 11
  { kind: 'swap' }, // 12
  { kind: 'truth' }, // 13
  { kind: 'strip' }, // 14
  { kind: 'shortcut', delta: 4 }, // 15 -> 19 (kiss)
  { kind: 'rest' }, // 16
  { kind: 'choice' }, // 17
  { kind: 'wild' }, // 18
  { kind: 'kiss' }, // 19
  { kind: 'strip' }, // 20
  { kind: 'slide', delta: -5 }, // 21 -> 16 (rest)
  { kind: 'tease' }, // 22
  { kind: 'wild' }, // 23
  { kind: 'bed' }, // 24
];

/** Build the ordered squares [0..boardLength] with strip squares converted to tease when disabled. */
export function buildBoard(boardLength: BoardLen, stripEnabled: boolean): BoardSquare[] {
  const raw = boardLength === 24 ? BOARD_24 : BOARD_40;
  return raw.map((sq, index) => {
    const kind: SquareKind = sq.kind === 'strip' && !stripEnabled ? 'tease' : sq.kind;
    return {
      index,
      kind,
      label: LABELS[kind],
      ...(sq.delta !== undefined ? { delta: sq.delta } : {}),
    };
  });
}

/** Max allowed heat for a square's zone, clamped by couple.heat. */
export function squareZoneMaxHeat(pos: number, boardLength: BoardLen, coupleHeat: Heat): Heat {
  const z1End = boardLength === 24 ? 6 : 10;
  const z2End = boardLength === 24 ? 15 : 25;
  const zoneCap: Heat = pos <= z1End ? 2 : pos <= z2End ? 3 : 4;
  return Math.min(coupleHeat, zoneCap) as Heat;
}

/** Preferred target heat inside a square's zone, always <= squareZoneMaxHeat. */
export function squareTargetHeat(pos: number, boardLength: BoardLen, coupleHeat: Heat): Heat {
  const maxHeat = squareZoneMaxHeat(pos, boardLength, coupleHeat);
  const z1End = boardLength === 24 ? 6 : 10;
  const z2End = boardLength === 24 ? 15 : 25;
  let desired: Heat;
  if (pos <= Math.ceil(z1End / 2)) desired = 1;
  else if (pos <= z1End) desired = 2;
  else if (pos <= Math.ceil((z1End + z2End) / 2)) desired = 2;
  else if (pos <= z2End) desired = 3;
  else if (pos <= boardLength - 8) desired = 3;
  else desired = 4;
  return Math.min(maxHeat, desired) as Heat;
}

// ---- state & actions --------------------------------------------------------------------------

/** 'choosing' = the partner is spending a Partner's choice ticket to swap the actor's current card for one of 3 options. */
export type Phase = 'roll' | 'choice' | 'choosing' | 'card' | 'finale' | 'over';
/** How many alternative cards a Partner's choice ticket offers. */
export const CHOICE_OPTIONS = 3;
export type EndReason = 'bed' | 'ended' | 'left';
export type ChoiceDeck = 'kiss' | 'tease' | 'truth' | 'strip' | 'wild';
export type CardOrigin = ChoiceDeck | 'collision' | 'rest' | 'shortcut' | 'slide' | 'swap';

export interface ActiveCard {
  id: string;
  deck: DeckKind;
  heat: Heat;
  secs: number | null;
  /** Set when the partner picked this card with a Partner's choice ticket. */
  chosenBy?: 0 | 1;
}

export interface MoveInfo {
  seq: number;
  actor: 0 | 1;
  die: number;
  from: number;
  landed: number;
  to: number;
  event: 'none' | 'collision' | 'shortcut' | 'slide' | 'swap' | 'bed';
  delta?: number;
}

export interface LoversLaneState {
  rng: number;
  settings: LoversLaneSettings;
  turn: number;
  actor: 0 | 1;
  phase: Phase;
  pos: [number, number];
  origin: CardOrigin | null;
  card: ActiveCard | null;
  lastMove: MoveInfo | null;
  moveSeq: number;
  timerN: number;
  /** Timed card or Rest: the timer only runs after someone presses Start (a ticket can only be spent before it). */
  started: boolean;
  usedIds: string[];
  finaleChoices: ActiveCard[];
  chosenFinale: ActiveCard | null;
  winner: 0 | 1 | null;
  completed: [number, number];
  skipped: [number, number];
  gone: [boolean, boolean];
  endReason: EndReason | null;
  /** Partner's choice tickets held by each seat (earned when the other partner skips). */
  forfeits: [number, number];
  /** Partner's choice in progress: who is choosing and the card ids on offer. */
  chooser: 0 | 1 | null;
  options: string[];
  mode: PlayMode;
  /** Each partner's route from Start for the end-of-night map: `n` walked to square n, `-(n + 1)` jumped there. */
  trail: [number[], number[]];
}

/** Longest stored route per partner (a 40-square walk needs far fewer). */
export const TRAIL_MAX = 200;

export type LoversLaneAction =
  | { t: 'roll' }
  | { t: 'chooseKind'; kind: ChoiceDeck }
  | { t: 'done' }
  /** Start the timer of a timed card or Rest (either partner). */
  | { t: 'start' }
  | { t: 'skip' }
  | { t: 'pickFinale'; index: number }
  | { t: 'end' }
  /** Spend a Partner's choice ticket on the other partner's card square. */
  | { t: 'spend' }
  /** The ticket spender picks one of the offered cards for the actor. */
  | { t: 'pickFor'; id: string };

const CHOICE_DECKS: readonly ChoiceDeck[] = ['kiss', 'tease', 'truth', 'strip', 'wild'];

export function parseAction(x: unknown): LoversLaneAction | null {
  if (!isObj(x) || typeof x.t !== 'string') return null;
  switch (x.t) {
    case 'roll':
    case 'done':
    case 'start':
    case 'skip':
    case 'end':
    case 'spend':
      return { t: x.t };
    case 'pickFor':
      return isStr(x.id, 64) && CARD_BY_ID.has(x.id) ? { t: 'pickFor', id: x.id } : null;
    case 'chooseKind':
      return CHOICE_DECKS.includes(x.kind as ChoiceDeck) ? { t: 'chooseKind', kind: x.kind as ChoiceDeck } : null;
    case 'pickFinale':
      return isInt(x.index, 0, 2) ? { t: 'pickFinale', index: x.index } : null;
    default:
      return null;
  }
}

// ---- views ------------------------------------------------------------------------------------

export interface LoversLanePub {
  boardLength: BoardLen;
  stripEnabled: boolean;
  maxHeat: Heat;
  turn: number;
  actor: 0 | 1;
  phase: Phase;
  pos: [number, number];
  origin: CardOrigin | null;
  card: ActiveCard | null;
  lastMove: MoveInfo | null;
  /** Timed card or Rest whose timer has not started yet: shows the length, waits for Start. */
  timedMs: number;
  /** Running timer (only after Start). */
  timer: { n: number; limitMs: number } | null;
  started: boolean;
  finaleChoices: ActiveCard[];
  chosenFinale: ActiveCard | null;
  winner: 0 | 1 | null;
  completed: [number, number];
  skipped: [number, number];
  gone: [boolean, boolean];
  endReason: EndReason | null;
  forfeits: [number, number];
  /** Who is choosing with a ticket (phase 'choosing'). */
  chooser: 0 | 1 | null;
  /** Cards on offer: public only on one shared phone; online they are in the chooser's private view. */
  options: string[] | null;
  /** Each partner's route (squares after each move); only once the night is over. */
  trail: [number[], number[]] | null;
}

export type LoversLanePriv = { options: string[] } | null;
export type LoversLaneView = PartyView<LoversLanePub, LoversLanePriv>;

/** Length of the current card's timer in ms (0 = untimed). */
export function timedMsOf(s: Pick<LoversLaneState, 'phase' | 'origin' | 'card'>): number {
  if (s.phase !== 'card') return 0;
  if (s.origin === 'rest') return REST_MS;
  return s.card?.secs ? s.card.secs * 1000 : 0;
}

export const REST_MS = 30_000;

export function publicView(s: LoversLaneState): LoversLanePub {
  const timedMs = timedMsOf(s);
  const running = timedMs > 0 && s.started;

  return {
    boardLength: s.settings.boardLength,
    stripEnabled: s.settings.strip,
    maxHeat: s.settings.couple.heat,
    turn: s.turn,
    actor: s.actor,
    phase: s.phase,
    pos: [s.pos[0], s.pos[1]],
    origin: s.origin,
    card: s.card,
    lastMove: s.lastMove,
    timedMs,
    timer: running ? { n: s.timerN, limitMs: timedMs } : null,
    started: running,
    finaleChoices: s.finaleChoices,
    chosenFinale: s.chosenFinale,
    winner: s.winner,
    completed: [s.completed[0], s.completed[1]],
    skipped: [s.skipped[0], s.skipped[1]],
    gone: [s.gone[0], s.gone[1]],
    endReason: s.endReason,
    forfeits: [s.forfeits[0], s.forfeits[1]],
    chooser: s.phase === 'choosing' ? s.chooser : null,
    options: s.phase === 'choosing' && s.mode === 'pass' ? [...s.options] : null,
    trail: s.phase === 'over' ? [[...s.trail[0]], [...s.trail[1]]] : null,
  };
}

export function privateView(s: LoversLaneState, seat: Seat): LoversLanePriv {
  if (s.phase === 'choosing' && s.mode !== 'pass' && seat === s.chooser) return { options: [...s.options] };
  return null;
}

const PHASES: readonly Phase[] = ['roll', 'choice', 'choosing', 'card', 'finale', 'over'];
const ORIGINS: readonly CardOrigin[] = ['kiss', 'tease', 'truth', 'strip', 'wild', 'collision', 'rest', 'shortcut', 'slide', 'swap'];
const DECK_KINDS: readonly DeckKind[] = ['kiss', 'tease', 'truth', 'strip', 'wild', 'finale'];
const MOVE_EVENTS: readonly MoveInfo['event'][] = ['none', 'collision', 'shortcut', 'slide', 'swap', 'bed'];
const END_REASONS: readonly EndReason[] = ['bed', 'ended', 'left'];
const validOptionIds = (x: unknown): x is string[] =>
  Array.isArray(x) && x.length >= 1 && x.length <= CHOICE_OPTIONS && x.every((id) => typeof id === 'string' && CARD_BY_ID.has(id));

function parseActiveCard(x: unknown, maxHeat: number): ActiveCard | null {
  if (!isObj(x) || !isStr(x.id, 64)) return null;
  const card = CARD_BY_ID.get(x.id);
  if (!card) return null;
  if (!DECK_KINDS.includes(x.deck as DeckKind) || x.deck !== card.deck) return null;
  if (!isInt(x.heat, 1, maxHeat)) return null;
  if (!(x.secs === null || isInt(x.secs, 1, 3600))) return null;
  if (!(x.chosenBy === undefined || x.chosenBy === 0 || x.chosenBy === 1)) return null;
  const out: ActiveCard = { id: x.id, deck: x.deck as DeckKind, heat: x.heat as Heat, secs: x.secs as number | null };
  if (x.chosenBy !== undefined) out.chosenBy = x.chosenBy;
  return out;
}

function parseMoveInfo(x: unknown, boardLength: number): MoveInfo | null {
  if (!isObj(x)) return null;
  if (!isInt(x.seq, 1, 100_000)) return null;
  if (x.actor !== 0 && x.actor !== 1) return null;
  if (!isInt(x.die, 1, 6)) return null;
  if (!isInt(x.from, 0, boardLength) || !isInt(x.landed, 0, boardLength) || !isInt(x.to, 0, boardLength)) return null;
  if (!MOVE_EVENTS.includes(x.event as MoveInfo['event'])) return null;
  if (x.delta !== undefined && !isInt(x.delta, -10, 10)) return null;
  return {
    seq: x.seq,
    actor: x.actor,
    die: x.die,
    from: x.from,
    landed: x.landed,
    to: x.to,
    event: x.event as MoveInfo['event'],
    ...(x.delta !== undefined ? { delta: x.delta } : {}),
  };
}

export function parseView(x: unknown): LoversLaneView | null {
  if (!isObj(x) || !isObj(x.pub)) return null;
  let priv: LoversLanePriv = null;
  if (x.priv !== null && x.priv !== undefined) {
    if (!isObj(x.priv) || !validOptionIds(x.priv.options)) return null;
    priv = { options: [...x.priv.options] };
  }
  const p = x.pub;
  if (p.boardLength !== 24 && p.boardLength !== 40) return null;
  if (typeof p.stripEnabled !== 'boolean') return null;
  if (!isInt(p.maxHeat, 1, 4)) return null;
  if (!isInt(p.turn, 1, 100_000)) return null;
  if (p.actor !== 0 && p.actor !== 1) return null;
  if (!PHASES.includes(p.phase as Phase)) return null;
  if (!isIntArray(p.pos, 2, 0, p.boardLength)) return null;
  if (!(p.origin === null || ORIGINS.includes(p.origin as CardOrigin))) return null;

  let card: ActiveCard | null = null;
  if (p.card !== null) {
    card = parseActiveCard(p.card, p.maxHeat);
    if (!card) return null;
  }

  let lastMove: MoveInfo | null = null;
  if (p.lastMove !== null) {
    lastMove = parseMoveInfo(p.lastMove, p.boardLength);
    if (!lastMove) return null;
  }

  let timer: LoversLanePub['timer'] = null;
  if (p.timer !== null) {
    const t = p.timer;
    if (!isObj(t) || !isInt(t.n, 0, 1e9) || !isInt(t.limitMs, 1, 3_600_000)) return null;
    timer = { n: t.n, limitMs: t.limitMs };
  }
  if (!isInt(p.timedMs, 0, 3_600_000) || typeof p.started !== 'boolean') return null;
  // A timer only runs after Start, for a timed card, with the card's own length.
  if (p.started !== (timer !== null)) return null;
  if (timer && timer.limitMs !== p.timedMs) return null;
  if (p.timedMs > 0 && p.phase !== 'card') return null;

  let trail: [number[], number[]] | null = null;
  if (p.trail !== null && p.trail !== undefined) {
    if (p.phase !== 'over' || !Array.isArray(p.trail) || p.trail.length !== 2) return null;
    const [a, b] = p.trail as unknown[];
    if (!isIntArray(a, null, -p.boardLength - 1, p.boardLength) || !isIntArray(b, null, -p.boardLength - 1, p.boardLength)) return null;
    if ((a as number[]).length > TRAIL_MAX || (b as number[]).length > TRAIL_MAX) return null;
    trail = [[...(a as number[])], [...(b as number[])]];
  }

  if (!Array.isArray(p.finaleChoices) || p.finaleChoices.length > 3) return null;
  const finaleChoices: ActiveCard[] = [];
  for (const fc of p.finaleChoices) {
    const parsed = parseActiveCard(fc, p.maxHeat);
    if (!parsed) return null;
    finaleChoices.push(parsed);
  }

  let chosenFinale: ActiveCard | null = null;
  if (p.chosenFinale !== null) {
    chosenFinale = parseActiveCard(p.chosenFinale, p.maxHeat);
    if (!chosenFinale) return null;
  }

  if (!(p.winner === null || p.winner === 0 || p.winner === 1)) return null;
  if (!isIntArray(p.completed, 2, 0, 100_000)) return null;
  if (!isIntArray(p.skipped, 2, 0, 100_000)) return null;
  if (!Array.isArray(p.gone) || p.gone.length !== 2 || !p.gone.every((v) => typeof v === 'boolean')) return null;
  if (!(p.endReason === null || END_REASONS.includes(p.endReason as EndReason))) return null;
  if (!isIntArray(p.forfeits, 2, 0, 100_000)) return null;
  const chooser = p.chooser === undefined ? null : p.chooser;
  if (!(chooser === null || chooser === 0 || chooser === 1)) return null;
  if ((p.phase === 'choosing') !== (chooser !== null)) return null;
  const options = p.options === undefined ? null : p.options;
  if (!(options === null || validOptionIds(options))) return null;
  // Options (public or private) only exist while choosing, replace the current card's deck, and the chooser is the partner.
  if (p.phase === 'choosing') {
    if (!card || card.deck === 'finale' || chooser === p.actor) return null;
    const deck = card.deck;
    if (options && !options.every((id) => CARD_BY_ID.get(id)?.deck === deck)) return null;
    if (priv && !priv.options.every((id) => CARD_BY_ID.get(id)?.deck === deck)) return null;
  } else if (options || priv) return null;

  return {
    pub: {
      boardLength: p.boardLength,
      stripEnabled: p.stripEnabled,
      maxHeat: p.maxHeat as Heat,
      turn: p.turn,
      actor: p.actor,
      phase: p.phase as Phase,
      pos: [p.pos[0]!, p.pos[1]!],
      origin: p.origin as CardOrigin | null,
      card,
      lastMove,
      timedMs: p.timedMs,
      timer,
      started: p.started,
      finaleChoices,
      chosenFinale,
      winner: p.winner,
      completed: [p.completed[0]!, p.completed[1]!],
      skipped: [p.skipped[0]!, p.skipped[1]!],
      gone: [p.gone[0]!, p.gone[1]!],
      endReason: p.endReason as EndReason | null,
      forfeits: [p.forfeits[0]!, p.forfeits[1]!],
      chooser: chooser as 0 | 1 | null,
      options: options ? [...(options as string[])] : null,
      trail,
    },
    priv,
  };
}

// ---- card picking -----------------------------------------------------------------------------

function toActiveCard(c: LaneCard, couple: CoupleSetup): ActiveCard {
  return { id: c.id, deck: c.deck, heat: c.heat, secs: c.secs ? cardSecs(c.secs, couple) : null };
}

function drawFromDeck(
  deckKind: DeckKind,
  couple: CoupleSetup,
  actor: 0 | 1,
  targetHeat: Heat,
  maxHeat: Heat,
  usedIds: readonly string[],
  rng: ReturnType<typeof makeRng>,
  allowRepeats = true,
): LaneCard | undefined {
  const deck = DECKS[deckKind];
  const cap = Math.min(couple.heat, maxHeat) as Heat;
  const start = Math.min(targetHeat, cap) as Heat;

  const order: Heat[] = [start];
  for (let h = start - 1; h >= 1; h--) order.push(h as Heat);
  for (let h = start + 1; h <= cap; h++) order.push(h as Heat);

  // First pass: avoid already-used cards.
  for (const h of order) {
    const pool = eligible(deck, couple, actor, { minHeat: h, heat: h });
    const picked = pickCard(rng, pool, usedIds, { couple, actor });
    if (picked) return picked;
  }

  if (!allowRepeats) return undefined;

  // Second pass if deck was exhausted: allow repeats, still strictly respecting maxHeat and all filters.
  for (const h of order) {
    const pool = eligible(deck, couple, actor, { minHeat: h, heat: h });
    const picked = pickCard(rng, pool, [], { couple, actor });
    if (picked) return picked;
  }

  return undefined;
}

function drawFinaleChoices(
  couple: CoupleSetup,
  actor: 0 | 1,
  usedIds: readonly string[],
  rng: ReturnType<typeof makeRng>,
): ActiveCard[] {
  const picked: ActiveCard[] = [];
  const avoid = new Set<string>(usedIds);

  // Prefer max heat (couple.heat), step down only if fewer than 3 eligible cards exist at max heat.
  for (let h = couple.heat; h >= 1 && picked.length < 3; h--) {
    const pool = eligible(FINALE_CARDS, couple, actor, { minHeat: h as Heat, heat: h as Heat });
    while (picked.length < 3) {
      const card = pickCard(rng, pool, avoid, { couple, actor });
      if (!card) break;
      avoid.add(card.id);
      picked.push(toActiveCard(card, couple));
    }
  }

  // Fallback without usedIds exclusion if somehow still < 3.
  if (picked.length < 3) {
    const pickedIds = new Set(picked.map((c) => c.id));
    for (let h = couple.heat; h >= 1 && picked.length < 3; h--) {
      const pool = eligible(FINALE_CARDS, couple, actor, { minHeat: h as Heat, heat: h as Heat });
      while (picked.length < 3) {
        const card = pickCard(rng, pool, pickedIds, { couple, actor });
        if (!card) break;
        pickedIds.add(card.id);
        picked.push(toActiveCard(card, couple));
      }
    }
  }

  return picked;
}

// ---- engine -----------------------------------------------------------------------------------

function resolveCardForSquare(
  s: LoversLaneState,
  deckKind: ChoiceDeck,
  squarePos: number,
  origin: CardOrigin,
  pos: [number, number],
  lastMove: MoveInfo,
  rng: ReturnType<typeof makeRng>,
): LoversLaneState {
  const zoneMax = squareZoneMaxHeat(squarePos, s.settings.boardLength, s.settings.couple.heat);
  const target = squareTargetHeat(squarePos, s.settings.boardLength, s.settings.couple.heat);
  const drawn = drawFromDeck(deckKind, s.settings.couple, s.actor, target, zoneMax, s.usedIds, rng);
  const active = drawn ? toActiveCard(drawn, s.settings.couple) : null;
  const usedIds = drawn ? [...s.usedIds, drawn.id] : s.usedIds;

  return {
    ...s,
    rng: rng.state(),
    phase: 'card',
    pos,
    origin,
    card: active,
    lastMove,
    moveSeq: lastMove.seq,
    started: false,
    usedIds,
    trail: walked(s, lastMove),
  };
}

/** Up to CHOICE_OPTIONS distinct unused alternatives from the current card's deck, at the square's heat. */
function drawOptions(s: LoversLaneState, rng: ReturnType<typeof makeRng>): string[] {
  const card = s.card;
  if (!card || card.deck === 'finale') return [];
  const pos = s.pos[s.actor];
  const zoneMax = squareZoneMaxHeat(pos, s.settings.boardLength, s.settings.couple.heat);
  const target = squareTargetHeat(pos, s.settings.boardLength, s.settings.couple.heat);
  const avoid = [...s.usedIds, card.id];
  const out: string[] = [];
  for (let i = 0; i < CHOICE_OPTIONS; i++) {
    const d = drawFromDeck(card.deck, s.settings.couple, s.actor, target, zoneMax, avoid, rng, false);
    if (!d) break;
    out.push(d.id);
    avoid.push(d.id);
  }
  return out;
}

function advanceTurn(s: LoversLaneState): LoversLaneState {
  return {
    ...s,
    turn: s.turn + 1,
    actor: s.actor === 0 ? 1 : 0,
    phase: 'roll',
    origin: null,
    card: null,
    started: false,
    chooser: null,
    options: [],
  };
}

/** Square of a route entry (see `trail`). */
export const trailSquare = (v: number): number => (v < 0 ? -v - 1 : v);

/**
 * Add a roll to both routes. Entries: `n` = walked along the lane to square n; `-(n + 1)` = jumped to square n
 * (glowing alley, steps down, or a swap). Ignores a move already recorded (Their pick re-uses the roll).
 */
function walked(s: LoversLaneState, mv: MoveInfo): [number[], number[]] {
  if (mv.seq <= s.moveSeq) return s.trail;
  const out: [number[], number[]] = [[...s.trail[0]], [...s.trail[1]]];
  const push = (seat: 0 | 1, v: number) => {
    if (out[seat].length < TRAIL_MAX) out[seat].push(v);
  };
  push(mv.actor, mv.landed);
  if (mv.event === 'swap') {
    push(mv.actor, -(mv.to + 1));
    push(mv.actor === 0 ? 1 : 0, -(mv.landed + 1));
  } else if (mv.to !== mv.landed) push(mv.actor, -(mv.to + 1));
  return out;
}

export function init(
  _players: PlayerInfo[],
  rawSettings: LoversLaneSettings,
  seed: number,
  _now: number,
  mode: PlayMode = 'online',
): LoversLaneState {
  const settings = parseSettings(rawSettings);
  return {
    rng: seed >>> 0,
    settings,
    turn: 1,
    actor: 0,
    phase: 'roll',
    pos: [0, 0],
    origin: null,
    card: null,
    lastMove: null,
    moveSeq: 0,
    timerN: 0,
    started: false,
    usedIds: [],
    finaleChoices: [],
    chosenFinale: null,
    winner: null,
    completed: [0, 0],
    skipped: [0, 0],
    gone: [false, false],
    endReason: null,
    forfeits: [0, 0],
    chooser: null,
    options: [],
    mode,
    trail: [[0], [0]],
  };
}

export function apply(s: LoversLaneState, seat: Seat, a: LoversLaneAction, _now: number): LoversLaneState | null {
  if ((seat !== 0 && seat !== 1) || s.gone[seat] || s.phase === 'over') return null;
  const partner: 0 | 1 = s.actor === 0 ? 1 : 0;

  switch (a.t) {
    case 'roll': {
      if (s.phase !== 'roll' || seat !== s.actor) return null;
      const rng = makeRng(s.rng);
      const die = 1 + rng.int(6);
      const from = s.pos[s.actor];
      const boardLen = s.settings.boardLength;
      const landed = Math.min(boardLen, from + die);
      const nextPos: [number, number] = [s.pos[0], s.pos[1]];
      const partnerPos = s.pos[partner];
      const seq = s.moveSeq + 1;

      // 1. Reached Bed (exact roll not needed)
      if (landed >= boardLen) {
        nextPos[s.actor] = boardLen;
        const finaleChoices = drawFinaleChoices(s.settings.couple, s.actor, s.usedIds, rng);
        const lastMove: MoveInfo = { seq, actor: s.actor, die, from, landed: boardLen, to: boardLen, event: 'bed' };
        return {
          ...s,
          rng: rng.state(),
          phase: 'finale',
          pos: nextPos,
          origin: null,
          card: null,
          lastMove,
          moveSeq: seq,
          finaleChoices,
          winner: s.actor,
          trail: walked(s, lastMove),
        };
      }

      // 2. Direct Collision on partner's square -> Kiss card for both
      if (landed === partnerPos) {
        nextPos[s.actor] = landed;
        const lastMove: MoveInfo = { seq, actor: s.actor, die, from, landed, to: landed, event: 'collision' };
        return resolveCardForSquare(s, 'kiss', landed, 'collision', nextPos, lastMove, rng);
      }

      const board = buildBoard(boardLen, s.settings.strip);
      const sq = board[landed]!;

      // 3. Shortcut / Slide (forward/back 3-5)
      if (sq.kind === 'shortcut' || sq.kind === 'slide') {
        const delta = sq.delta!;
        const to = Math.max(1, Math.min(boardLen - 1, landed + delta));
        nextPos[s.actor] = to;

        // If shortcut/slide lands on partner's square -> Collision!
        if (to === partnerPos) {
          const lastMove: MoveInfo = { seq, actor: s.actor, die, from, landed, to, event: 'collision', delta };
          return resolveCardForSquare(s, 'kiss', to, 'collision', nextPos, lastMove, rng);
        }

        const lastMove: MoveInfo = { seq, actor: s.actor, die, from, landed, to, event: sq.kind, delta };
        return {
          ...s,
          rng: rng.state(),
          phase: 'card',
          pos: nextPos,
          origin: sq.kind,
          card: null,
          lastMove,
          moveSeq: seq,
          started: false,
          trail: walked(s, lastMove),
        };
      }

      // 4. Swap places with partner
      if (sq.kind === 'swap') {
        nextPos[s.actor] = partnerPos;
        nextPos[partner] = landed;
        const lastMove: MoveInfo = { seq, actor: s.actor, die, from, landed, to: partnerPos, event: 'swap' };
        return {
          ...s,
          rng: rng.state(),
          phase: 'card',
          pos: nextPos,
          origin: 'swap',
          card: null,
          lastMove,
          moveSeq: seq,
          started: false,
          trail: walked(s, lastMove),
        };
      }

      // 5. Rest (cuddle 30s, no card)
      if (sq.kind === 'rest') {
        nextPos[s.actor] = landed;
        const lastMove: MoveInfo = { seq, actor: s.actor, die, from, landed, to: landed, event: 'none' };
        return {
          ...s,
          rng: rng.state(),
          phase: 'card',
          pos: nextPos,
          origin: 'rest',
          card: null,
          lastMove,
          moveSeq: seq,
          started: false,
          trail: walked(s, lastMove),
        };
      }

      // 6. Partner's choice
      if (sq.kind === 'choice') {
        nextPos[s.actor] = landed;
        const lastMove: MoveInfo = { seq, actor: s.actor, die, from, landed, to: landed, event: 'none' };
        return {
          ...s,
          rng: rng.state(),
          phase: 'choice',
          pos: nextPos,
          origin: null,
          card: null,
          lastMove,
          moveSeq: seq,
          started: false,
          trail: walked(s, lastMove),
        };
      }

      // 7. Standard card square (kiss, tease, truth, strip, wild)
      nextPos[s.actor] = landed;
      const deckKind = sq.kind as ChoiceDeck;
      const lastMove: MoveInfo = { seq, actor: s.actor, die, from, landed, to: landed, event: 'none' };
      return resolveCardForSquare(s, deckKind, landed, deckKind, nextPos, lastMove, rng);
    }

    case 'chooseKind': {
      if (s.phase !== 'choice' || seat !== partner) return null;
      if (a.kind === 'strip' && !s.settings.strip) return null;
      const rng = makeRng(s.rng);
      const pos = s.pos[s.actor];
      const lastMove = s.lastMove!;
      return resolveCardForSquare(s, a.kind, pos, a.kind, [s.pos[0], s.pos[1]], lastMove, rng);
    }

    case 'start': {
      // Either partner starts the timer of a timed card or Rest, once.
      if (s.phase !== 'card' || s.started || timedMsOf(s) === 0) return null;
      return { ...s, started: true, timerN: s.timerN + 1 };
    }

    case 'done': {
      if (s.phase !== 'card') return null;
      const completed: [number, number] = [s.completed[0], s.completed[1]];
      if (s.card !== null || s.origin === 'rest') completed[s.actor]++;
      return advanceTurn({ ...s, completed });
    }

    case 'skip': {
      if (s.phase !== 'card' || seat !== s.actor) return null;
      if (s.card === null && s.origin !== 'rest') return null;
      const skipped: [number, number] = [s.skipped[0], s.skipped[1]];
      skipped[s.actor]++;
      // The partner earns a Partner's choice ticket (a chosen card skipped refunds the chooser the same way).
      const forfeits: [number, number] = [s.forfeits[0], s.forfeits[1]];
      forfeits[partner]++;
      return advanceTurn({ ...s, skipped, forfeits });
    }

    case 'spend': {
      // The partner, on a card square whose card is showing, once per card, holding a ticket.
      if (s.phase !== 'card' || seat !== partner || s.forfeits[seat] < 1) return null;
      if (!s.card || s.origin === 'rest' || s.card.chosenBy !== undefined) return null;
      // Only before the card's timer has started: a ticket cannot swap a card mid-timer.
      if (s.started) return null;
      const rng = makeRng(s.rng);
      const options = drawOptions(s, rng);
      if (!options.length) return null;
      const forfeits: [number, number] = [s.forfeits[0], s.forfeits[1]];
      forfeits[seat]--;
      return { ...s, rng: rng.state(), phase: 'choosing', chooser: seat, options, forfeits };
    }

    case 'pickFor': {
      if (s.phase !== 'choosing' || seat !== s.chooser || !s.card || !s.options.includes(a.id)) return null;
      const drawn = CARD_BY_ID.get(a.id)!;
      const secs = drawn.secs ? cardSecs(drawn.secs, s.settings.couple) : null;
      return {
        ...s,
        phase: 'card',
        card: { id: drawn.id, deck: drawn.deck, heat: drawn.heat, secs, chosenBy: seat },
        started: false,
        usedIds: [...s.usedIds, drawn.id],
        chooser: null,
        options: [],
      };
    }

    case 'pickFinale': {
      if (s.phase !== 'finale' || seat !== s.winner) return null;
      const chosen = s.finaleChoices[a.index];
      if (!chosen) return null;
      const completed: [number, number] = [s.completed[0], s.completed[1]];
      completed[s.winner]++;
      return {
        ...s,
        phase: 'over',
        chosenFinale: chosen,
        completed,
        usedIds: [...s.usedIds, chosen.id],
        endReason: 'bed',
      };
    }

    case 'end': {
      return {
        ...s,
        phase: 'over',
        endReason: 'ended',
      };
    }
  }
}

export function leave(s: LoversLaneState, seat: Seat, _now: number): LoversLaneState | null {
  if ((seat !== 0 && seat !== 1) || s.gone[seat]) return null;
  const gone: [boolean, boolean] = [s.gone[0], s.gone[1]];
  gone[seat] = true;
  if (s.phase === 'over') return { ...s, gone };
  return { ...s, gone, phase: 'over', endReason: 'left' };
}

/** Top bar status words: at most 16 characters so the phone title bar never cuts them off (the turn number is on the play screen). */
const STATUS_WORD: Record<CardOrigin, string> = {
  kiss: 'Kiss card',
  tease: 'Tease card',
  truth: 'Truth card',
  strip: 'Strip card',
  wild: 'Wild card',
  collision: 'Collision!',
  rest: 'Rest stop',
  shortcut: 'Glowing alley',
  slide: 'Steps down',
  swap: 'Swap places',
};

export function summary(p: LoversLanePub): ViewSummary {
  const live = [0, 1].filter((i) => !p.gone[i]);
  const scores = p.pos.map((pos, i) => `${pos}/${p.boardLength}${p.forfeits[i]! > 0 ? ` · ${p.forfeits[i]} 🎟️` : ''}`);

  if (p.phase === 'over') {
    const winners =
      p.endReason === 'bed' && p.winner !== null && !p.gone[p.winner]
        ? [p.winner]
        : live;
    const text =
      p.endReason === 'bed' && p.chosenFinale
        ? `Reached Bed! Chosen finale: ${HEATS[p.chosenFinale.heat].label} finale`
        : `${p.completed[0] + p.completed[1]} moments shared along the lane`;
    const leftover = p.forfeits[0] + p.forfeits[1] > 0 ? ' · leftover tokens become favours to claim tonight' : '';
    const outcome: Outcome = { winners, text: text + leftover };
    return { toAct: [], passTo: null, status: 'Game over', scores, outcome };
  }

  const partner: 0 | 1 = p.actor === 0 ? 1 : 0;
  let toAct: Seat[];
  let status: string;
  let quiet = false;

  if (p.phase === 'roll') {
    toAct = [p.actor];
    status = 'Roll the die';
  } else if (p.phase === 'choice') {
    toAct = [partner];
    status = 'Their pick';
  } else if (p.phase === 'choosing') {
    toAct = p.chooser !== null ? [p.chooser] : [];
    status = "Partner's choice";
  } else if (p.phase === 'finale') {
    toAct = p.winner !== null ? [p.winner] : [];
    status = 'Bed! Finale';
  } else {
    // Done / Answered / Start / Continue: housekeeping either partner may tap, so no "X's turn!" banner.
    toAct = live;
    quiet = true;
    status = STATUS_WORD[p.origin ?? 'kiss'];
  }

  return { toAct, passTo: null, status, scores, outcome: null, quiet };
}

export const engine: GameEngine<LoversLaneState, LoversLaneAction, LoversLanePub, LoversLanePriv, LoversLaneSettings> = {
  init,
  parseAction,
  apply,
  publicView,
  privateView,
  parseView,
  summary,
  leave,
};
