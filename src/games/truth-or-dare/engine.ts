import { cardSecs, eligible, pickCard } from '../../couple/content';
import { DEFAULT_COUPLE, HEATS, parseCouple, type CoupleSetup, type Heat } from '../../couple/setup';
import { makeRng } from '../rng';
import type { GameEngine, Outcome, PartyView, PlayerInfo, PlayMode, Seat, ViewSummary } from '../types';
import { bool, isInt, isIntArray, isObj, isStr, pick } from '../util';
import { CARD_BY_ID, DARES, TRUTHS, type CardKind, type ToDCard } from './cards';

// ---- settings ---------------------------------------------------------------------------------

export type RoundsOpt = 10 | 20 | 30 | 'endless';

export interface ToDSettings {
  couple: CoupleSetup;
  rounds: RoundsOpt;
  ramp: boolean;
}

export const DEFAULT_SETTINGS: ToDSettings = {
  couple: DEFAULT_COUPLE,
  rounds: 20,
  ramp: true,
};

export function parseSettings(x: unknown): ToDSettings {
  const o = isObj(x) ? x : {};
  return {
    couple: parseCouple(o.couple),
    rounds: pick(o.rounds, [10, 20, 30, 'endless'] as const, DEFAULT_SETTINGS.rounds),
    ramp: bool(o.ramp, DEFAULT_SETTINGS.ramp),
  };
}

/** Target heat for `round` given `rounds`, `maxHeat`, and `ramp`. */
export function scheduledHeat(round: number, rounds: RoundsOpt, maxHeat: Heat, ramp: boolean): Heat {
  if (!ramp) return maxHeat;
  const start = maxHeat <= 2 ? Math.max(1, maxHeat - 1) : 1;
  const span = rounds === 'endless' ? 20 : rounds;
  if (span <= 1) return maxHeat;
  const frac = Math.max(0, Math.min(1, (round - 1) / (span - 1)));
  return Math.max(1, Math.min(maxHeat, Math.round(start + (maxHeat - start) * frac))) as Heat;
}

// ---- state & actions --------------------------------------------------------------------------

/** 'choosing' = the partner is spending a Partner's choice token to pick the actor's dare from 3 options. */
export type Phase = 'pick' | 'choosing' | 'card' | 'over';
/** How many dares a Partner's choice token offers. */
export const CHOICE_OPTIONS = 3;
export type EndReason = 'rounds' | 'ended' | 'empty' | 'left';

export interface ActiveCard {
  id: string;
  kind: CardKind;
  heat: Heat;
  secs: number | null;
  /** Set when the partner picked this dare with a Partner's choice token. */
  chosenBy?: 0 | 1;
}

export interface ToDState {
  rng: number;
  settings: ToDSettings;
  round: number;
  actor: 0 | 1;
  phase: Phase;
  heat: Heat;
  heatOffset: number;
  card: ActiveCard | null;
  timerN: number;
  usedIds: string[];
  forfeits: [number, number];
  completed: [number, number];
  skipped: [number, number];
  gone: [boolean, boolean];
  endReason: EndReason | null;
  /** Partner's choice in progress: who is choosing and the dare ids on offer. */
  chooser: 0 | 1 | null;
  options: string[];
  mode: PlayMode;
  /** Every card completed this match, in order (feeds the "Tonight" results). */
  history: DoneCard[];
}

/** A completed card: which one, whose turn it was, and who picked it with a Partner's choice ticket. */
export interface DoneCard {
  id: string;
  actor: 0 | 1;
  chosenBy?: 0 | 1;
}

/** End-of-match summary for the results panel: the night's highlights and per-partner tallies. */
export interface Tonight {
  /** Up to TONIGHT_PICKS highlight cards, in the order they were played. */
  picks: DoneCard[];
  truths: [number, number];
  dares: [number, number];
}

/** How many highlight cards the "Tonight" spread shows. */
export const TONIGHT_PICKS = 5;
/** Cap on remembered history (endless matches): only the most recent cards are kept. */
const HISTORY_CAP = 200;

export type ToDAction =
  | { t: 'choose'; kind: 'truth' | 'dare' | 'random' }
  | { t: 'done' }
  | { t: 'skip' }
  | { t: 'heat'; delta: 1 | -1 }
  | { t: 'end' }
  /** Spend a Partner's choice token on the other partner's turn (before they pick). */
  | { t: 'spend' }
  /** The token spender picks one of the offered dares for the actor. */
  | { t: 'pickFor'; id: string };

export function parseAction(x: unknown): ToDAction | null {
  if (!isObj(x) || typeof x.t !== 'string') return null;
  switch (x.t) {
    case 'choose':
      return x.kind === 'truth' || x.kind === 'dare' || x.kind === 'random' ? { t: 'choose', kind: x.kind } : null;
    case 'done':
    case 'skip':
    case 'end':
    case 'spend':
      return { t: x.t };
    case 'pickFor':
      return typeof x.id === 'string' && CARD_BY_ID.has(x.id) ? { t: 'pickFor', id: x.id } : null;
    case 'heat':
      return x.delta === 1 || x.delta === -1 ? { t: 'heat', delta: x.delta } : null;
    default:
      return null;
  }
}

// ---- views ------------------------------------------------------------------------------------

export interface ToDPub {
  round: number;
  rounds: RoundsOpt;
  actor: 0 | 1;
  phase: Phase;
  heat: Heat;
  maxHeat: Heat;
  card: ActiveCard | null;
  timer: { n: number; limitMs: number } | null;
  forfeits: [number, number];
  completed: [number, number];
  skipped: [number, number];
  gone: [boolean, boolean];
  endReason: EndReason | null;
  /** Who is choosing with a token (phase 'choosing'). */
  chooser: 0 | 1 | null;
  /** The dares on offer: public only on one shared phone; online they are in the chooser's private view. */
  options: string[] | null;
  /** Only once the match is over: the night's summary. */
  tonight: Tonight | null;
}

/** Online: the token spender's private list of dares on offer. */
export type ToDPriv = { options: string[] } | null;
export type ToDView = PartyView<ToDPub, ToDPriv>;

export function publicView(s: ToDState): ToDPub {
  return {
    round: s.round,
    rounds: s.settings.rounds,
    actor: s.actor,
    phase: s.phase,
    heat: s.heat,
    maxHeat: s.settings.couple.heat,
    card: s.card,
    timer: s.phase === 'card' && s.card?.secs ? { n: s.timerN, limitMs: s.card.secs * 1000 } : null,
    forfeits: [s.forfeits[0], s.forfeits[1]],
    completed: [s.completed[0], s.completed[1]],
    skipped: [s.skipped[0], s.skipped[1]],
    gone: [s.gone[0], s.gone[1]],
    endReason: s.endReason,
    chooser: s.phase === 'choosing' ? s.chooser : null,
    options: s.phase === 'choosing' && s.mode === 'pass' ? [...s.options] : null,
    tonight: s.phase === 'over' ? tonightOf(s.history ?? []) : null,
  };
}

/**
 * The night's highlights: the hottest cards completed, dares before truths and Partner's-choice picks first among
 * equals, later cards before earlier ones; shown back in the order they were played.
 */
export function tonightOf(history: readonly DoneCard[]): Tonight {
  const truths: [number, number] = [0, 0];
  const dares: [number, number] = [0, 0];
  const scored = history.map((d, i) => {
    const c = CARD_BY_ID.get(d.id);
    if (c?.kind === 'truth') truths[d.actor]++;
    else dares[d.actor]++;
    const score = (c?.heat ?? 1) * 4 + (c?.kind === 'dare' ? 2 : 0) + (d.chosenBy !== undefined ? 1 : 0);
    return { d, i, score };
  });
  const best = [...scored].sort((x, y) => y.score - x.score || y.i - x.i).slice(0, TONIGHT_PICKS);
  best.sort((x, y) => x.i - y.i);
  return { picks: best.map(({ d }) => ({ ...d })), truths, dares };
}

function parseTonight(x: unknown): Tonight | null {
  if (!isObj(x) || !Array.isArray(x.picks) || x.picks.length > TONIGHT_PICKS) return null;
  if (!isIntArray(x.truths, 2, 0, 100_000) || !isIntArray(x.dares, 2, 0, 100_000)) return null;
  const picks: DoneCard[] = [];
  for (const p of x.picks) {
    if (!isObj(p) || typeof p.id !== 'string' || !CARD_BY_ID.has(p.id)) return null;
    if (p.actor !== 0 && p.actor !== 1) return null;
    if (!(p.chosenBy === undefined || p.chosenBy === 0 || p.chosenBy === 1)) return null;
    const d: DoneCard = { id: p.id, actor: p.actor };
    if (p.chosenBy !== undefined) d.chosenBy = p.chosenBy as 0 | 1;
    picks.push(d);
  }
  return { picks, truths: [x.truths[0]!, x.truths[1]!], dares: [x.dares[0]!, x.dares[1]!] };
}

export function privateView(s: ToDState, seat: Seat): ToDPriv {
  if (s.phase === 'choosing' && s.mode !== 'pass' && seat === s.chooser) return { options: [...s.options] };
  return null;
}

const PHASES: readonly Phase[] = ['pick', 'choosing', 'card', 'over'];
const validIds = (x: unknown): x is string[] =>
  Array.isArray(x) && x.length >= 1 && x.length <= CHOICE_OPTIONS && x.every((id) => typeof id === 'string' && CARD_BY_ID.get(id)?.kind === 'dare');
const END_REASONS: readonly EndReason[] = ['rounds', 'ended', 'empty', 'left'];

export function parseView(x: unknown): ToDView | null {
  if (!isObj(x) || !isObj(x.pub)) return null;
  let priv: ToDPriv = null;
  if (x.priv !== null && x.priv !== undefined) {
    if (!isObj(x.priv) || !validIds(x.priv.options)) return null;
    priv = { options: [...x.priv.options] };
  }
  const p = x.pub;
  if (!isInt(p.round, 1, 100_000)) return null;
  if (p.rounds !== 10 && p.rounds !== 20 && p.rounds !== 30 && p.rounds !== 'endless') return null;
  if (p.actor !== 0 && p.actor !== 1) return null;
  if (!PHASES.includes(p.phase as Phase)) return null;
  if (!isInt(p.maxHeat, 1, 4) || !isInt(p.heat, 1, p.maxHeat)) return null;

  let card: ActiveCard | null = null;
  if (p.card !== null) {
    const c = p.card;
    if (!isObj(c) || !isStr(c.id, 64) || !CARD_BY_ID.has(c.id)) return null;
    if (c.kind !== 'truth' && c.kind !== 'dare') return null;
    if (!isInt(c.heat, 1, p.maxHeat)) return null;
    if (!(c.secs === null || isInt(c.secs, 1, 3600))) return null;
    if (!(c.chosenBy === undefined || c.chosenBy === 0 || c.chosenBy === 1)) return null;
    card = { id: c.id, kind: c.kind, heat: c.heat as Heat, secs: c.secs as number | null };
    if (c.chosenBy !== undefined) card.chosenBy = c.chosenBy as 0 | 1;
  }

  let timer: ToDPub['timer'] = null;
  if (p.timer !== null) {
    const t = p.timer;
    if (!isObj(t) || !isInt(t.n, 0, 1e9) || !isInt(t.limitMs, 1, 3_600_000)) return null;
    timer = { n: t.n, limitMs: t.limitMs };
  }

  if (!isIntArray(p.forfeits, 2, 0, 100_000)) return null;
  if (!isIntArray(p.completed, 2, 0, 100_000)) return null;
  if (!isIntArray(p.skipped, 2, 0, 100_000)) return null;
  if (!Array.isArray(p.gone) || p.gone.length !== 2 || !p.gone.every((v) => typeof v === 'boolean')) return null;
  if (!(p.endReason === null || END_REASONS.includes(p.endReason as EndReason))) return null;
  const chooser = p.chooser === undefined ? null : p.chooser;
  if (!(chooser === null || chooser === 0 || chooser === 1)) return null;
  if ((p.phase === 'choosing') !== (chooser !== null)) return null;
  const options = p.options === undefined ? null : p.options;
  if (!(options === null || validIds(options))) return null;
  let tonight: Tonight | null = null;
  if (p.tonight !== undefined && p.tonight !== null) {
    if (p.phase !== 'over') return null;
    tonight = parseTonight(p.tonight);
    if (!tonight) return null;
  }

  return {
    pub: {
      round: p.round,
      rounds: p.rounds,
      actor: p.actor,
      phase: p.phase as Phase,
      heat: p.heat as Heat,
      maxHeat: p.maxHeat as Heat,
      card,
      timer,
      forfeits: [p.forfeits[0]!, p.forfeits[1]!],
      completed: [p.completed[0]!, p.completed[1]!],
      skipped: [p.skipped[0]!, p.skipped[1]!],
      gone: [p.gone[0]!, p.gone[1]!],
      endReason: p.endReason as EndReason | null,
      chooser: chooser as 0 | 1 | null,
      options: options ? [...(options as string[])] : null,
      tonight,
    },
    priv,
  };
}

// ---- card picking -----------------------------------------------------------------------------

function drawFromDeck(
  deck: readonly ToDCard[],
  couple: CoupleSetup,
  actor: 0 | 1,
  targetHeat: Heat,
  usedIds: readonly string[],
  rng: ReturnType<typeof makeRng>,
): ToDCard | undefined {
  // Search targetHeat first, then step down to 1, then up to couple.heat.
  const order: Heat[] = [targetHeat];
  for (let h = targetHeat - 1; h >= 1; h--) order.push(h as Heat);
  for (let h = targetHeat + 1; h <= couple.heat; h++) order.push(h as Heat);

  for (const h of order) {
    const pool = eligible(deck, couple, actor, { heat: h, minHeat: h });
    const picked = pickCard(rng, pool, usedIds, { couple, actor });
    if (picked) return picked;
  }
  return undefined;
}

/** Up to CHOICE_OPTIONS distinct dares for the actor, nearest the current heat first. */
function drawOptions(s: ToDState, rng: ReturnType<typeof makeRng>): string[] {
  const avoid = [...s.usedIds];
  const out: string[] = [];
  for (let i = 0; i < CHOICE_OPTIONS; i++) {
    const d = drawFromDeck(DARES, s.settings.couple, s.actor, s.heat, avoid, rng);
    if (!d) break;
    out.push(d.id);
    avoid.push(d.id);
  }
  return out;
}

// ---- engine -----------------------------------------------------------------------------------

function clampHeat(h: number, maxHeat: Heat): Heat {
  return Math.max(1, Math.min(maxHeat, h)) as Heat;
}

function advanceTurn(s: ToDState): ToDState {
  if (s.settings.rounds !== 'endless' && s.round >= s.settings.rounds) {
    return { ...s, phase: 'over', card: null, endReason: 'rounds' };
  }
  const nextRound = s.round + 1;
  const nextActor: 0 | 1 = s.actor === 0 ? 1 : 0;
  const maxHeat = s.settings.couple.heat;
  const base = scheduledHeat(nextRound, s.settings.rounds, maxHeat, s.settings.ramp);
  const heat = clampHeat(base + s.heatOffset, maxHeat);
  return {
    ...s,
    round: nextRound,
    actor: nextActor,
    phase: 'pick',
    heat,
    card: null,
    chooser: null,
    options: [],
  };
}

export function init(_players: PlayerInfo[], rawSettings: ToDSettings, seed: number, _now: number, mode: PlayMode = 'online'): ToDState {
  const settings = parseSettings(rawSettings);
  const heat = scheduledHeat(1, settings.rounds, settings.couple.heat, settings.ramp);
  return {
    rng: seed >>> 0,
    settings,
    round: 1,
    actor: 0,
    phase: 'pick',
    heat,
    heatOffset: 0,
    card: null,
    timerN: 0,
    usedIds: [],
    forfeits: [0, 0],
    completed: [0, 0],
    skipped: [0, 0],
    gone: [false, false],
    endReason: null,
    chooser: null,
    options: [],
    mode,
    history: [],
  };
}

export function apply(s: ToDState, seat: Seat, a: ToDAction, _now: number): ToDState | null {
  if ((seat !== 0 && seat !== 1) || s.gone[seat] || s.phase === 'over') return null;

  switch (a.t) {
    case 'choose': {
      if (s.phase !== 'pick' || seat !== s.actor) return null;
      const rng = makeRng(s.rng);
      let first: readonly ToDCard[];
      let second: readonly ToDCard[] | null = null;
      if (a.kind === 'truth') first = TRUTHS;
      else if (a.kind === 'dare') first = DARES;
      else {
        const flip = rng.int(2) === 0;
        first = flip ? TRUTHS : DARES;
        second = flip ? DARES : TRUTHS;
      }

      let drawn = drawFromDeck(first, s.settings.couple, s.actor, s.heat, s.usedIds, rng);
      if (!drawn && second) {
        drawn = drawFromDeck(second, s.settings.couple, s.actor, s.heat, s.usedIds, rng);
      }
      if (!drawn) {
        return { ...s, rng: rng.state(), phase: 'over', card: null, endReason: 'empty' };
      }

      const secs = drawn.secs ? cardSecs(drawn.secs, s.settings.couple) : null;
      return {
        ...s,
        rng: rng.state(),
        phase: 'card',
        card: { id: drawn.id, kind: drawn.kind, heat: drawn.heat, secs },
        timerN: secs ? s.timerN + 1 : s.timerN,
        usedIds: [...s.usedIds, drawn.id],
      };
    }

    case 'done': {
      if (s.phase !== 'card') return null;
      const completed: [number, number] = [s.completed[0], s.completed[1]];
      completed[s.actor]++;
      const done: DoneCard = { id: s.card!.id, actor: s.actor };
      if (s.card!.chosenBy !== undefined) done.chosenBy = s.card!.chosenBy;
      const history = [...(s.history ?? []), done].slice(-HISTORY_CAP);
      return advanceTurn({ ...s, completed, history });
    }

    case 'skip': {
      if (s.phase !== 'card' || seat !== s.actor) return null;
      const forfeits: [number, number] = [s.forfeits[0], s.forfeits[1]];
      const skipped: [number, number] = [s.skipped[0], s.skipped[1]];
      forfeits[s.actor === 0 ? 1 : 0]++;
      skipped[s.actor]++;
      return advanceTurn({ ...s, forfeits, skipped });
    }

    case 'heat': {
      const maxHeat = s.settings.couple.heat;
      const nextHeat = clampHeat(s.heat + a.delta, maxHeat);
      if (nextHeat === s.heat) return null;
      const base = scheduledHeat(s.round, s.settings.rounds, maxHeat, s.settings.ramp);
      const t: ToDState = { ...s, heat: nextHeat, heatOffset: nextHeat - base };
      if (s.phase !== 'choosing') return t;
      // Choosing with a token: deal fresh options at the new heat.
      const rng = makeRng(s.rng);
      const options = drawOptions(t, rng);
      return options.length ? { ...t, rng: rng.state(), options } : t;
    }

    case 'spend': {
      // Only the partner (not the one whose turn it is), before the actor picks, with a token to spend.
      if (s.phase !== 'pick' || seat === s.actor || s.forfeits[seat] < 1) return null;
      const rng = makeRng(s.rng);
      const options = drawOptions(s, rng);
      if (!options.length) return null;
      const forfeits: [number, number] = [s.forfeits[0], s.forfeits[1]];
      forfeits[seat]--;
      return { ...s, rng: rng.state(), phase: 'choosing', chooser: seat, options, forfeits };
    }

    case 'pickFor': {
      if (s.phase !== 'choosing' || seat !== s.chooser || !s.options.includes(a.id)) return null;
      const drawn = CARD_BY_ID.get(a.id)!;
      const secs = drawn.secs ? cardSecs(drawn.secs, s.settings.couple) : null;
      return {
        ...s,
        phase: 'card',
        card: { id: drawn.id, kind: drawn.kind, heat: drawn.heat, secs, chosenBy: seat },
        timerN: secs ? s.timerN + 1 : s.timerN,
        usedIds: [...s.usedIds, drawn.id],
        chooser: null,
        options: [],
      };
    }

    case 'end': {
      return { ...s, phase: 'over', card: null, endReason: 'ended' };
    }
  }
}

export function leave(s: ToDState, seat: Seat, _now: number): ToDState | null {
  if ((seat !== 0 && seat !== 1) || s.gone[seat]) return null;
  const gone: [boolean, boolean] = [s.gone[0], s.gone[1]];
  gone[seat] = true;
  if (s.phase === 'over') return { ...s, gone };
  return { ...s, gone, phase: 'over', card: null, endReason: 'left' };
}

export function summary(p: ToDPub): ViewSummary {
  const live = [0, 1].filter((i) => !p.gone[i]);
  const scores = p.forfeits.map((f) => (f > 0 ? `${f} 🎟️` : '0'));

  if (p.phase === 'over') {
    const totalDone = p.completed[0] + p.completed[1];
    const outcome: Outcome = {
      winners: live,
      text: `${totalDone} card${totalDone === 1 ? '' : 's'} completed${p.forfeits[0] + p.forfeits[1] ? ' · leftover tokens become favours to claim tonight' : ''}`,
    };
    return { toAct: [], passTo: null, status: 'Game over', scores, outcome, quiet: true };
  }

  const roundText = p.rounds === 'endless' ? `Round ${p.round}` : `Round ${p.round} / ${p.rounds}`;
  const heatLabel = HEATS[p.heat].label;
  const status = `${roundText} · ${heatLabel}`;
  const toAct = p.phase === 'pick' ? [p.actor] : p.phase === 'choosing' && p.chooser !== null ? [p.chooser] : live;

  // Done / Answered is housekeeping either partner may tap, and in 'choosing' the chooser has just acted (spent a
  // ticket): no "X's turn!" banner for either.
  return { toAct, passTo: null, status, scores, outcome: null, quiet: p.phase === 'card' || p.phase === 'choosing' };
}

export const engine: GameEngine<ToDState, ToDAction, ToDPub, ToDPriv, ToDSettings> = {
  init,
  parseAction,
  apply,
  publicView,
  privateView,
  parseView,
  summary,
  leave,
};
