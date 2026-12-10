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

export type Phase = 'pick' | 'card' | 'over';
export type EndReason = 'rounds' | 'ended' | 'empty' | 'left';

export interface ActiveCard {
  id: string;
  kind: CardKind;
  heat: Heat;
  secs: number | null;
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
}

export type ToDAction =
  | { t: 'choose'; kind: 'truth' | 'dare' | 'random' }
  | { t: 'done' }
  | { t: 'skip' }
  | { t: 'heat'; delta: 1 | -1 }
  | { t: 'end' };

export function parseAction(x: unknown): ToDAction | null {
  if (!isObj(x) || typeof x.t !== 'string') return null;
  switch (x.t) {
    case 'choose':
      return x.kind === 'truth' || x.kind === 'dare' || x.kind === 'random' ? { t: 'choose', kind: x.kind } : null;
    case 'done':
    case 'skip':
    case 'end':
      return { t: x.t };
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
}

export type ToDPriv = null;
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
  };
}

export function privateView(): ToDPriv {
  return null;
}

const PHASES: readonly Phase[] = ['pick', 'card', 'over'];
const END_REASONS: readonly EndReason[] = ['rounds', 'ended', 'empty', 'left'];

export function parseView(x: unknown): ToDView | null {
  if (!isObj(x) || !isObj(x.pub)) return null;
  if (x.priv !== null && x.priv !== undefined) return null;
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
    card = { id: c.id, kind: c.kind, heat: c.heat as Heat, secs: c.secs as number | null };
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
    },
    priv: null,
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
  };
}

export function init(_players: PlayerInfo[], rawSettings: ToDSettings, seed: number, _now: number, _mode: PlayMode = 'online'): ToDState {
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
      return advanceTurn({ ...s, completed });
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
      return {
        ...s,
        heat: nextHeat,
        heatOffset: nextHeat - base,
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
      text: `${totalDone} card${totalDone === 1 ? '' : 's'} completed · Partner's choice tokens: ${p.forfeits[0]} / ${p.forfeits[1]}`,
    };
    return { toAct: [], passTo: null, status: 'Game over', scores, outcome };
  }

  const roundText = p.rounds === 'endless' ? `Round ${p.round}` : `Round ${p.round} / ${p.rounds}`;
  const heatLabel = HEATS[p.heat].label;
  const status = `${roundText} · ${heatLabel}`;
  const toAct = p.phase === 'pick' ? [p.actor] : live;

  return { toAct, passTo: null, status, scores, outcome: null };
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
