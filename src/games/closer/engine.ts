import { accessWeight, cardSecs, eligible } from '../../couple/content';
import { DEFAULT_COUPLE, parseCouple, type CoupleSetup, type Heat } from '../../couple/setup';
import { makeRng, shuffle } from '../rng';
import type { GameEngine, Outcome, PartyView, PlayerInfo, PlayMode, Rng, Seat, ViewSummary } from '../types';
import { bool, isInt, isObj, isStr, pick } from '../util';
import {
  ARC_LABEL,
  CARD_BY_ID,
  CARDS,
  DECK_IDS,
  type ArcStage,
  type CloserCard,
  type DeckId,
} from './decks';

// ---- settings ---------------------------------------------------------------------------------

export type LengthOpt = 12 | 24 | 36;
export const LENGTH_OPTIONS: readonly LengthOpt[] = [12, 24, 36];
export const FINALE_SECS = 240;

export interface CloserSettings {
  couple: CoupleSetup;
  decks: DeckId[];
  length: LengthOpt;
  eyeContactFinale: boolean;
}

export const DEFAULT_SETTINGS: CloserSettings = {
  couple: DEFAULT_COUPLE,
  decks: [...DECK_IDS],
  length: 24,
  eyeContactFinale: true,
};

const DECK_SET = new Set<string>(DECK_IDS);

export function parseDecks(raw: unknown, fallback: readonly DeckId[] = DEFAULT_SETTINGS.decks): DeckId[] {
  if (!Array.isArray(raw)) return [...fallback];
  const seen = new Set<DeckId>();
  const out: DeckId[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && DECK_SET.has(item) && !seen.has(item as DeckId)) {
      seen.add(item as DeckId);
      out.push(item as DeckId);
    }
  }
  return out.length > 0 ? out : [...fallback];
}

export function parseSettings(x: unknown): CloserSettings {
  const o = isObj(x) ? x : {};
  return {
    couple: parseCouple(o.couple),
    decks: parseDecks(o.decks),
    length: pick(o.length, LENGTH_OPTIONS, DEFAULT_SETTINGS.length),
    eyeContactFinale: bool(o.eyeContactFinale, DEFAULT_SETTINGS.eyeContactFinale),
  };
}

// ---- arc deck builder -------------------------------------------------------------------------

/** Shuffle, biasing by access weight (rarer reduced-sensation cards, more access-written cards) when any weight differs from 1. */
function weightedShuffle(cards: readonly CloserCard[], rng: Rng, couple: CoupleSetup): CloserCard[] {
  const w = (c: CloserCard) => Math.min(accessWeight(c, couple, 0), accessWeight(c, couple, 1));
  if (cards.every((c) => w(c) === 1)) return shuffle(cards, rng);
  const keyed = cards.map((c) => ({ c, k: -Math.log(1 - rng.next()) / w(c) }));
  keyed.sort((x, y) => x.k - y.k);
  return keyed.map((x) => x.c);
}

/** Seats from which the card is playable for the real actor. */
function playableSeats(c: CloserCard, couple: CoupleSetup): (0 | 1)[] {
  return ([0, 1] as const).filter((seat) => eligible([c], couple, seat).length > 0);
}

/**
 * Who acts on this card. Cards written for a partner's access need are oriented so that the seat they were written for
 * is the actor; everything else just alternates (`alt`).
 */
export function actorForCard(c: CloserCard | undefined, couple: CoupleSetup, alt: 0 | 1): 0 | 1 {
  if (!c) return alt;
  const seats = playableSeats(c, couple);
  return seats.length === 1 ? seats[0]! : alt;
}

function interleaveByDeck(cards: readonly CloserCard[], rng: Rng, couple: CoupleSetup): CloserCard[] {
  const byDeck = new Map<DeckId, CloserCard[]>();
  for (const c of cards) {
    let list = byDeck.get(c.deck);
    if (!list) {
      list = [];
      byDeck.set(c.deck, list);
    }
    list.push(c);
  }

  const queues: CloserCard[][] = [];
  const deckOrder = shuffle([...byDeck.keys()], rng);
  for (const deckId of deckOrder) {
    const shuffled = weightedShuffle(byDeck.get(deckId)!, rng, couple);
    if (deckId === 'desire') {
      // Gently progress Desire cards from lower heat to higher heat within a stage.
      shuffled.sort((a, b) => a.heat - b.heat);
    }
    queues.push(shuffled);
  }

  const out: CloserCard[] = [];
  let added = true;
  while (added) {
    added = false;
    for (const q of queues) {
      const next = q.shift();
      if (next) {
        out.push(next);
        added = true;
      }
    }
  }
  return out;
}

/**
 * Filter cards from selected decks using couple filters and arrange them in a gentle arc:
 * light opening -> deeper core -> warm appreciation finish.
 */
export function buildCloserDeck(rng: Rng, settings: CloserSettings): CloserCard[] {
  const selected = new Set<DeckId>(settings.decks);
  const pool = CARDS.filter((c) => selected.has(c.deck));
  // Ordinary cards must work whichever partner goes first. Cards written for an access need only have to work for the
  // seat they were written for (that seat is made the actor, see actorForCard).
  const filtered = pool.filter((c) => {
    const seats = playableSeats(c, settings.couple);
    return c.forAccess ? seats.length > 0 : seats.length === 2;
  });
  if (filtered.length === 0) return [];

  const target = Math.min(settings.length, filtered.length);
  const lightBucket = interleaveByDeck(
    filtered.filter((c) => c.arc === 'light'),
    rng,
    settings.couple,
  );
  const deepBucket = interleaveByDeck(
    filtered.filter((c) => c.arc === 'deep'),
    rng,
    settings.couple,
  );
  const warmBucket = interleaveByDeck(
    filtered.filter((c) => c.arc === 'warm'),
    rng,
    settings.couple,
  );

  let lightCount: number;
  let warmCount: number;
  if (target === 1) {
    lightCount = 1;
    warmCount = 0;
  } else if (target === 2) {
    lightCount = 1;
    warmCount = 1;
  } else {
    lightCount = Math.max(1, Math.round(target * 0.3));
    warmCount = Math.max(1, Math.round(target * 0.25));
    if (lightCount + warmCount > target) warmCount = target - lightCount;
  }
  const deepCount = Math.max(0, target - lightCount - warmCount);

  const used = new Set<string>();
  const takeFrom = (buckets: CloserCard[][], count: number): CloserCard[] => {
    const out: CloserCard[] = [];
    for (const bucket of buckets) {
      while (out.length < count && bucket.length > 0) {
        const c = bucket.shift()!;
        if (!used.has(c.id)) {
          used.add(c.id);
          out.push(c);
        }
      }
      if (out.length >= count) break;
    }
    return out;
  };

  // Reserve light for opening and warm for finish first, then fill deep core.
  const opening = takeFrom([lightBucket], lightCount);
  const closing = takeFrom([warmBucket], warmCount);
  const middle = takeFrom([deepBucket, lightBucket, warmBucket], deepCount);

  // Top up opening or closing if their primary bucket was smaller than target.
  if (opening.length < lightCount) {
    opening.push(...takeFrom([deepBucket, warmBucket], lightCount - opening.length));
  }
  if (closing.length < warmCount) {
    closing.push(...takeFrom([lightBucket, deepBucket], warmCount - closing.length));
  }

  return [...opening, ...middle, ...closing];
}

// ---- state & actions --------------------------------------------------------------------------

export type Phase = 'card' | 'finale' | 'over';
export type EndReason = 'completed' | 'ended' | 'empty' | 'left';

export interface ActiveCard {
  id: string;
  deck: DeckId;
  arc: ArcStage;
  heat: Heat;
  secs: number | null;
}

export interface CloserState {
  rng: number;
  settings: CloserSettings;
  queue: string[];
  index: number;
  firstActor: 0 | 1;
  phase: Phase;
  timerN: number;
  savedIds: string[];
  /** Parallel to savedIds: the seat whose turn it was when the card was kept (its text is filled for that seat). */
  savedBy: (0 | 1)[];
  completedCount: number;
  skippedCount: number;
  gone: [boolean, boolean];
  endReason: EndReason | null;
}

export type CloserAction =
  | { t: 'next' }
  | { t: 'skip' }
  | { t: 'save' }
  | { t: 'finishFinale' }
  | { t: 'end' };

export function parseAction(x: unknown): CloserAction | null {
  if (!isObj(x) || typeof x.t !== 'string') return null;
  switch (x.t) {
    case 'next':
    case 'skip':
    case 'save':
    case 'finishFinale':
    case 'end':
      return { t: x.t };
    default:
      return null;
  }
}

// ---- views ------------------------------------------------------------------------------------

export interface CloserPub {
  phase: Phase;
  index: number;
  total: number;
  firstActor: 0 | 1;
  card: ActiveCard | null;
  timer: { n: number; limitMs: number } | null;
  /** The arc of the whole session, one letter per card: l(ight) d(eep) w(arm). Drives the progress ribbon. */
  arcs: string;
  savedIds: string[];
  /** Parallel to savedIds: the seat that saw each kept card (who went first on it). */
  savedBy: (0 | 1)[];
  completedCount: number;
  skippedCount: number;
  eyeContactFinale: boolean;
  gone: [boolean, boolean];
  endReason: EndReason | null;
}

export type CloserPriv = null;
export type CloserView = PartyView<CloserPub, CloserPriv>;

function activeCardFromId(id: string | undefined, couple: CoupleSetup): ActiveCard | null {
  if (!id) return null;
  const c = CARD_BY_ID.get(id);
  if (!c) return null;
  return {
    id: c.id,
    deck: c.deck,
    arc: c.arc,
    heat: c.heat,
    secs: c.secs ? cardSecs(c.secs, couple) : null,
  };
}

export function publicView(s: CloserState): CloserPub {
  const card = s.phase === 'card' ? activeCardFromId(s.queue[s.index], s.settings.couple) : null;
  const timer =
    s.phase === 'finale'
      ? { n: s.timerN, limitMs: FINALE_SECS * 1000 }
      : s.phase === 'card' && card?.secs
        ? { n: s.timerN, limitMs: card.secs * 1000 }
        : null;

  return {
    phase: s.phase,
    index: s.index,
    total: s.queue.length,
    firstActor: s.firstActor,
    card,
    timer,
    arcs: s.queue.map((id) => ARC_LETTER[CARD_BY_ID.get(id)?.arc ?? 'deep']).join(''),
    savedIds: [...s.savedIds],
    savedBy: [...s.savedBy],
    completedCount: s.completedCount,
    skippedCount: s.skippedCount,
    eyeContactFinale: s.settings.eyeContactFinale,
    gone: [s.gone[0], s.gone[1]],
    endReason: s.endReason,
  };
}

export function privateView(): CloserPriv {
  return null;
}

const ARC_LETTER: Record<ArcStage, string> = { light: 'l', deep: 'd', warm: 'w' };

const PHASES: readonly Phase[] = ['card', 'finale', 'over'];
const ARCS: readonly ArcStage[] = ['light', 'deep', 'warm'];
const END_REASONS: readonly EndReason[] = ['completed', 'ended', 'empty', 'left'];

export function parseView(x: unknown): CloserView | null {
  if (!isObj(x) || !isObj(x.pub)) return null;
  if (x.priv !== null && x.priv !== undefined) return null;
  const p = x.pub;

  if (!PHASES.includes(p.phase as Phase)) return null;
  if (!isInt(p.total, 0, 36)) return null;
  if (!isInt(p.index, 0, Math.max(0, p.total))) return null;
  if (p.firstActor !== 0 && p.firstActor !== 1) return null;

  let card: ActiveCard | null = null;
  if (p.card !== null) {
    const c = p.card;
    if (!isObj(c) || !isStr(c.id, 64)) return null;
    const known = CARD_BY_ID.get(c.id);
    if (!known) return null;
    if (c.deck !== known.deck || !DECK_SET.has(String(c.deck))) return null;
    if (!ARCS.includes(c.arc as ArcStage) || c.arc !== known.arc) return null;
    if (!isInt(c.heat, 1, 4) || c.heat !== known.heat) return null;
    if (!(c.secs === null || isInt(c.secs, 1, 3600))) return null;
    card = {
      id: c.id,
      deck: c.deck as DeckId,
      arc: c.arc as ArcStage,
      heat: c.heat as Heat,
      secs: c.secs as number | null,
    };
  }
  if (p.phase === 'card' && card === null) return null;

  let timer: CloserPub['timer'] = null;
  if (p.timer !== null) {
    const t = p.timer;
    if (!isObj(t) || !isInt(t.n, 0, 1e9) || !isInt(t.limitMs, 1, 3_600_000)) return null;
    timer = { n: t.n, limitMs: t.limitMs };
  }

  if (typeof p.arcs !== 'string' || p.arcs.length !== p.total || !/^[ldw]*$/.test(p.arcs)) return null;

  if (!Array.isArray(p.savedIds) || p.savedIds.length > 36) return null;
  const savedSet = new Set<string>();
  const savedIds: string[] = [];
  for (const id of p.savedIds) {
    if (!isStr(id, 64) || !CARD_BY_ID.has(id) || savedSet.has(id)) return null;
    savedSet.add(id);
    savedIds.push(id);
  }
  if (!Array.isArray(p.savedBy) || p.savedBy.length !== savedIds.length || !p.savedBy.every((v) => v === 0 || v === 1)) return null;
  const savedBy = p.savedBy as (0 | 1)[];

  if (!isInt(p.completedCount, 0, 36)) return null;
  if (!isInt(p.skippedCount, 0, 36)) return null;
  if (typeof p.eyeContactFinale !== 'boolean') return null;
  if (!Array.isArray(p.gone) || p.gone.length !== 2 || !p.gone.every((v) => typeof v === 'boolean')) return null;
  if (!(p.endReason === null || END_REASONS.includes(p.endReason as EndReason))) return null;

  return {
    pub: {
      phase: p.phase as Phase,
      index: p.index,
      total: p.total,
      firstActor: p.firstActor,
      card,
      timer,
      arcs: p.arcs,
      savedIds,
      savedBy: [...savedBy],
      completedCount: p.completedCount,
      skippedCount: p.skippedCount,
      eyeContactFinale: p.eyeContactFinale,
      gone: [p.gone[0]!, p.gone[1]!],
      endReason: p.endReason as EndReason | null,
    },
    priv: null,
  };
}

// ---- engine -----------------------------------------------------------------------------------

function advanceCard(s: CloserState, completedCount: number, skippedCount: number): CloserState {
  const nextIndex = s.index + 1;
  if (nextIndex < s.queue.length) {
    const nextCard = CARD_BY_ID.get(s.queue[nextIndex]!);
    return {
      ...s,
      index: nextIndex,
      firstActor: actorForCard(nextCard, s.settings.couple, s.firstActor === 0 ? 1 : 0),
      timerN: nextCard?.secs ? s.timerN + 1 : s.timerN,
      completedCount,
      skippedCount,
    };
  }
  if (s.settings.eyeContactFinale) {
    return {
      ...s,
      phase: 'finale',
      timerN: s.timerN + 1,
      completedCount,
      skippedCount,
    };
  }
  return {
    ...s,
    phase: 'over',
    completedCount,
    skippedCount,
    endReason: 'completed',
  };
}

export function init(
  _players: PlayerInfo[],
  rawSettings: CloserSettings,
  seed: number,
  _now: number,
  _mode: PlayMode = 'online',
): CloserState {
  const settings = parseSettings(rawSettings);
  const rng = makeRng(seed);
  const deck = buildCloserDeck(rng, settings);
  const queue = deck.map((c) => c.id);

  if (queue.length === 0) {
    return {
      rng: rng.state(),
      settings,
      queue,
      index: 0,
      firstActor: 0,
      phase: 'over',
      timerN: 0,
      savedIds: [],
      savedBy: [],
      completedCount: 0,
      skippedCount: 0,
      gone: [false, false],
      endReason: 'empty',
    };
  }

  return {
    rng: rng.state(),
    settings,
    queue,
    index: 0,
    firstActor: actorForCard(deck[0], settings.couple, 0),
    phase: 'card',
    timerN: deck[0]?.secs ? 1 : 0,
    savedIds: [],
    savedBy: [],
    completedCount: 0,
    skippedCount: 0,
    gone: [false, false],
    endReason: null,
  };
}

export function apply(s: CloserState, seat: Seat, a: CloserAction, _now: number): CloserState | null {
  if ((seat !== 0 && seat !== 1) || s.gone[seat] || s.phase === 'over') return null;

  switch (a.t) {
    case 'next': {
      if (s.phase !== 'card') return null;
      return advanceCard(s, s.completedCount + 1, s.skippedCount);
    }

    case 'skip': {
      if (s.phase !== 'card') return null;
      return advanceCard(s, s.completedCount, s.skippedCount + 1);
    }

    case 'save': {
      if (s.phase !== 'card') return null;
      const id = s.queue[s.index];
      if (!id) return null;
      const at = s.savedIds.indexOf(id);
      if (at >= 0) {
        return {
          ...s,
          savedIds: s.savedIds.filter((_, i) => i !== at),
          savedBy: s.savedBy.filter((_, i) => i !== at),
        };
      }
      return { ...s, savedIds: [...s.savedIds, id], savedBy: [...s.savedBy, s.firstActor] };
    }

    case 'finishFinale': {
      if (s.phase !== 'finale') return null;
      return { ...s, phase: 'over', endReason: 'completed' };
    }

    case 'end': {
      return { ...s, phase: 'over', endReason: 'ended' };
    }
  }
}

export function leave(s: CloserState, seat: Seat, _now: number): CloserState | null {
  if ((seat !== 0 && seat !== 1) || s.gone[seat]) return null;
  const gone: [boolean, boolean] = [s.gone[0], s.gone[1]];
  gone[seat] = true;
  if (s.phase === 'over') return { ...s, gone };
  return { ...s, gone, phase: 'over', endReason: 'left' };
}

export function summary(p: CloserPub): ViewSummary {
  const live = [0, 1].filter((i) => !p.gone[i]);

  if (p.phase === 'over') {
    const parts = [`${p.completedCount} page${p.completedCount === 1 ? '' : 's'} shared`];
    if (p.savedIds.length > 0) parts.push(`${p.savedIds.length} kept`);
    const outcome: Outcome = { winners: live, text: parts.join(' · ') };
    return { toAct: [], passTo: null, status: 'Session complete', outcome };
  }

  if (p.phase === 'finale') {
    return {
      toAct: live,
      passTo: null,
      status: 'Eye contact · 4 min',
      outcome: null,
      quiet: true,
    };
  }

  // One label only: the arc stage (the deck shows as a small icon on the page). Either partner may turn the page.
  const stage = p.card ? ARC_LABEL[p.card.arc] : '';
  return {
    toAct: live,
    passTo: null,
    status: `Page ${p.index + 1} of ${p.total}${stage ? ` · ${stage}` : ''}`,
    outcome: null,
    quiet: true,
  };
}

export const engine: GameEngine<CloserState, CloserAction, CloserPub, CloserPriv, CloserSettings> = {
  init,
  parseAction,
  apply,
  publicView,
  privateView,
  parseView,
  summary,
  leave,
};
