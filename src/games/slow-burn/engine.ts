import { cardSecs, eligible, pickCard } from '../../couple/content';
import { DEFAULT_COUPLE, HEATS, parseCouple, type CoupleSetup, type Heat } from '../../couple/setup';
import { makeRng, shuffle } from '../rng';
import type { GameEngine, PartyView, PlayerInfo, PlayMode, Seat, ViewSummary } from '../types';
import { bool, isInt, isIntArray, isObj, isStr, pick } from '../util';
import {
  ALL_ROUND_TYPES,
  CARD_BY_ID,
  DECKS,
  REWARD_CARDS,
  ROUND_TYPES,
  type RoundType,
  type SlowBurnCard,
} from './cards';

// ---- settings ---------------------------------------------------------------------------------

export type RoundsOpt = 6 | 10 | 16;

export interface SlowBurnSettings {
  couple: CoupleSetup;
  rounds: RoundsOpt;
  roundTypes: RoundType[];
  ramp: boolean;
}

export const DEFAULT_SETTINGS: SlowBurnSettings = {
  couple: DEFAULT_COUPLE,
  rounds: 10,
  roundTypes: [...ALL_ROUND_TYPES],
  ramp: true,
};

const ROUND_TYPE_SET = new Set<string>(ALL_ROUND_TYPES);

function parseRoundTypes(x: unknown): RoundType[] {
  if (!Array.isArray(x)) return [...ALL_ROUND_TYPES];
  const seen = new Set<RoundType>();
  for (const item of x) {
    if (typeof item === 'string' && ROUND_TYPE_SET.has(item)) {
      seen.add(item as RoundType);
    }
  }
  const out = ALL_ROUND_TYPES.filter((t) => seen.has(t));
  return out.length > 0 ? out : [...ALL_ROUND_TYPES];
}

export function parseSettings(x: unknown): SlowBurnSettings {
  const o = isObj(x) ? x : {};
  return {
    couple: parseCouple(o.couple),
    rounds: pick(o.rounds, [6, 10, 16] as const, DEFAULT_SETTINGS.rounds),
    roundTypes: parseRoundTypes(o.roundTypes),
    ramp: bool(o.ramp, DEFAULT_SETTINGS.ramp),
  };
}

/** Target heat for `round` given `rounds`, `maxHeat`, and `ramp`. */
export function scheduledHeat(round: number, rounds: RoundsOpt, maxHeat: Heat, ramp: boolean): Heat {
  if (!ramp) return maxHeat;
  const start = maxHeat <= 2 ? Math.max(1, maxHeat - 1) : 1;
  if (rounds <= 1) return maxHeat;
  const frac = Math.max(0, Math.min(1, (round - 1) / (rounds - 1)));
  return Math.max(1, Math.min(maxHeat, Math.round(start + (maxHeat - start) * frac))) as Heat;
}

// ---- state & actions --------------------------------------------------------------------------

export type Phase = 'ready' | 'active' | 'resolved' | 'reward' | 'over';
export type RoundOutcome = 'held' | 'broke';
export type EndReason = 'rounds' | 'ended' | 'empty' | 'left';

export interface ActiveCard {
  id: string;
  deck: RoundType;
  heat: Heat;
  secs: number;
  stepsCount: number;
}

export interface RewardCard {
  id: string;
  heat: Heat;
}

export interface SlowBurnState {
  rng: number;
  settings: SlowBurnSettings;
  round: number;
  actor: 0 | 1; // teaser / guide; resister = actor === 0 ? 1 : 0
  phase: Phase;
  heat: Heat;
  heatOffset: number;
  card: ActiveCard | null;
  stepIndex: number;
  roundStartedAt: number | null;
  durationMs: number;
  roundOutcome: RoundOutcome | null;
  timerN: number;
  usedIds: string[];
  typeCounts: Record<RoundType, number>;
  lastRoundType: RoundType | null;
  scores: [number, number];
  skipped: [number, number];
  rewardCard: RewardCard | null;
  rewardActor: 0 | 1;
  gone: [boolean, boolean];
  endReason: EndReason | null;
}

export type SlowBurnAction =
  | { t: 'start' }
  | { t: 'broke' }
  | { t: 'next' }
  | { t: 'skip' }
  | { t: 'done' }
  | { t: 'heat'; delta: 1 | -1 }
  | { t: 'end' };

export function parseAction(x: unknown): SlowBurnAction | null {
  if (!isObj(x) || typeof x.t !== 'string') return null;
  switch (x.t) {
    case 'start':
    case 'broke':
    case 'next':
    case 'skip':
    case 'done':
    case 'end':
      return { t: x.t };
    case 'heat':
      return x.delta === 1 || x.delta === -1 ? { t: 'heat', delta: x.delta } : null;
    default:
      return null;
  }
}

// ---- views ------------------------------------------------------------------------------------

export interface SlowBurnPub {
  round: number;
  rounds: RoundsOpt;
  actor: 0 | 1;
  phase: Phase;
  heat: Heat;
  maxHeat: Heat;
  card: ActiveCard | null;
  stepIndex: number;
  timer: { n: number; limitMs: number } | null;
  roundOutcome: RoundOutcome | null;
  scores: [number, number];
  skipped: [number, number];
  rewardCard: RewardCard | null;
  rewardActor: 0 | 1;
  gone: [boolean, boolean];
  endReason: EndReason | null;
}

export type SlowBurnPriv = null;
export type SlowBurnView = PartyView<SlowBurnPub, SlowBurnPriv>;

export function publicView(s: SlowBurnState): SlowBurnPub {
  return {
    round: s.round,
    rounds: s.settings.rounds,
    actor: s.actor,
    phase: s.phase,
    heat: s.heat,
    maxHeat: s.settings.couple.heat,
    card: s.card,
    stepIndex: s.stepIndex,
    timer: s.phase === 'active' && s.card ? { n: s.timerN, limitMs: s.durationMs } : null,
    roundOutcome: s.roundOutcome,
    scores: [s.scores[0], s.scores[1]],
    skipped: [s.skipped[0], s.skipped[1]],
    rewardCard: s.rewardCard,
    rewardActor: s.rewardActor,
    gone: [s.gone[0], s.gone[1]],
    endReason: s.endReason,
  };
}

export function privateView(): SlowBurnPriv {
  return null;
}

const PHASES: readonly Phase[] = ['ready', 'active', 'resolved', 'reward', 'over'];
const ROUND_OUTCOMES: readonly RoundOutcome[] = ['held', 'broke'];
const END_REASONS: readonly EndReason[] = ['rounds', 'ended', 'empty', 'left'];

export function parseView(x: unknown): SlowBurnView | null {
  if (!isObj(x) || !isObj(x.pub)) return null;
  if (x.priv !== null && x.priv !== undefined) return null;
  const p = x.pub;
  if (!isInt(p.round, 1, 16)) return null;
  if (p.rounds !== 6 && p.rounds !== 10 && p.rounds !== 16) return null;
  if (p.actor !== 0 && p.actor !== 1) return null;
  if (!PHASES.includes(p.phase as Phase)) return null;
  if (!isInt(p.maxHeat, 1, 4) || !isInt(p.heat, 1, p.maxHeat)) return null;

  let card: ActiveCard | null = null;
  if (p.card !== null) {
    const c = p.card;
    if (!isObj(c) || !isStr(c.id, 64)) return null;
    const raw = CARD_BY_ID.get(c.id);
    if (!raw || raw.deck === 'reward') return null;
    if (c.deck !== raw.deck) return null;
    if (!isInt(c.heat, 1, p.maxHeat)) return null;
    if (!isInt(c.secs, 1, 3600)) return null;
    const expectedSteps = raw.steps?.length ?? 0;
    if (!isInt(c.stepsCount, 0, 100) || c.stepsCount !== expectedSteps) return null;
    card = {
      id: c.id,
      deck: c.deck as RoundType,
      heat: c.heat as Heat,
      secs: c.secs,
      stepsCount: c.stepsCount,
    };
  }

  const maxStep = card && card.stepsCount > 0 ? card.stepsCount - 1 : 0;
  if (!isInt(p.stepIndex, 0, maxStep)) return null;

  let timer: SlowBurnPub['timer'] = null;
  if (p.timer !== null) {
    const t = p.timer;
    if (!isObj(t) || !isInt(t.n, 0, 1e9) || !isInt(t.limitMs, 1, 3_600_000)) return null;
    timer = { n: t.n, limitMs: t.limitMs };
  }

  if (!(p.roundOutcome === null || ROUND_OUTCOMES.includes(p.roundOutcome as RoundOutcome))) return null;
  if (!isIntArray(p.scores, 2, 0, 100_000)) return null;
  if (!isIntArray(p.skipped, 2, 0, 100_000)) return null;

  let rewardCard: RewardCard | null = null;
  if (p.rewardCard !== null) {
    const rc = p.rewardCard;
    if (!isObj(rc) || !isStr(rc.id, 64)) return null;
    const raw = CARD_BY_ID.get(rc.id);
    if (!raw || raw.deck !== 'reward') return null;
    if (!isInt(rc.heat, 1, p.maxHeat)) return null;
    rewardCard = { id: rc.id, heat: rc.heat as Heat };
  }

  if (p.rewardActor !== 0 && p.rewardActor !== 1) return null;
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
      stepIndex: p.stepIndex,
      timer,
      roundOutcome: p.roundOutcome as RoundOutcome | null,
      scores: [p.scores[0]!, p.scores[1]!],
      skipped: [p.skipped[0]!, p.skipped[1]!],
      rewardCard,
      rewardActor: p.rewardActor,
      gone: [p.gone[0]!, p.gone[1]!],
      endReason: p.endReason as EndReason | null,
    },
    priv: null,
  };
}

// ---- card picking -----------------------------------------------------------------------------

function drawFromDeck(
  deck: readonly SlowBurnCard[],
  couple: CoupleSetup,
  actor: 0 | 1,
  targetHeat: Heat,
  usedIds: readonly string[],
  rng: ReturnType<typeof makeRng>,
): SlowBurnCard | undefined {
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

function drawRoundCard(
  settings: SlowBurnSettings,
  actor: 0 | 1,
  targetHeat: Heat,
  usedIds: readonly string[],
  typeCounts: Record<RoundType, number>,
  lastRoundType: RoundType | null,
  rng: ReturnType<typeof makeRng>,
): SlowBurnCard | undefined {
  const types = settings.roundTypes;
  // Group enabled round types by play count (lowest first), avoiding repeating lastRoundType when possible.
  const byCount = new Map<number, RoundType[]>();
  for (const t of types) {
    const c = typeCounts[t];
    const list = byCount.get(c);
    if (list) list.push(t);
    else byCount.set(c, [t]);
  }
  const counts = [...byCount.keys()].sort((a, b) => a - b);
  const candidates: RoundType[] = [];
  for (const c of counts) {
    const group = shuffle(byCount.get(c)!, rng);
    if (types.length > 1 && lastRoundType && group.includes(lastRoundType)) {
      const rest = group.filter((t) => t !== lastRoundType);
      candidates.push(...rest, lastRoundType);
    } else {
      candidates.push(...group);
    }
  }

  for (const rt of candidates) {
    const drawn = drawFromDeck(DECKS[rt], settings.couple, actor, targetHeat, usedIds, rng);
    if (drawn) return drawn;
  }
  return undefined;
}

function emptyTypeCounts(): Record<RoundType, number> {
  return {
    'no-hands': 0,
    'dont-react': 0,
    statue: 0,
    massage: 0,
    'countdown-tease': 0,
    'look-only': 0,
  };
}

function toActiveCard(c: SlowBurnCard, couple: CoupleSetup): ActiveCard {
  return {
    id: c.id,
    deck: c.deck as RoundType,
    heat: c.heat,
    secs: cardSecs(c.secs, couple),
    stepsCount: c.steps?.length ?? 0,
  };
}

// ---- helpers ----------------------------------------------------------------------------------

function clampHeat(h: number, maxHeat: Heat): Heat {
  return Math.max(1, Math.min(maxHeat, h)) as Heat;
}

export function stepForElapsed(elapsedMs: number, durationMs: number, stepsCount: number): number {
  if (stepsCount <= 1 || durationMs <= 0) return 0;
  return Math.min(stepsCount - 1, Math.max(0, Math.floor((elapsedMs * stepsCount) / durationMs)));
}

function finishMatch(s: SlowBurnState): SlowBurnState {
  const rng = makeRng(s.rng);
  const rewardActor: 0 | 1 =
    s.scores[0] > s.scores[1]
      ? 0
      : s.scores[1] > s.scores[0]
        ? 1
        : (rng.int(2) as 0 | 1);
  const maxHeat = s.settings.couple.heat;
  const reward = drawFromDeck(REWARD_CARDS, s.settings.couple, rewardActor, maxHeat, s.usedIds, rng);
  if (!reward) {
    return {
      ...s,
      rng: rng.state(),
      phase: 'over',
      card: null,
      stepIndex: 0,
      roundStartedAt: null,
      roundOutcome: null,
      rewardCard: null,
      rewardActor,
      endReason: 'rounds',
    };
  }
  return {
    ...s,
    rng: rng.state(),
    phase: 'reward',
    card: null,
    stepIndex: 0,
    roundStartedAt: null,
    roundOutcome: null,
    rewardCard: { id: reward.id, heat: reward.heat },
    rewardActor,
    usedIds: [...s.usedIds, reward.id],
  };
}

function advanceRound(s: SlowBurnState): SlowBurnState {
  if (s.round >= s.settings.rounds) {
    return finishMatch(s);
  }
  const nextRound = s.round + 1;
  const nextActor: 0 | 1 = s.actor === 0 ? 1 : 0;
  const maxHeat = s.settings.couple.heat;
  const base = scheduledHeat(nextRound, s.settings.rounds, maxHeat, s.settings.ramp);
  const heat = clampHeat(base + s.heatOffset, maxHeat);
  const rng = makeRng(s.rng);
  const drawn = drawRoundCard(s.settings, nextActor, heat, s.usedIds, s.typeCounts, s.lastRoundType, rng);
  if (!drawn) {
    return {
      ...s,
      rng: rng.state(),
      phase: 'over',
      card: null,
      stepIndex: 0,
      roundStartedAt: null,
      roundOutcome: null,
      endReason: 'empty',
    };
  }
  const rt = drawn.deck as RoundType;
  const typeCounts = { ...s.typeCounts, [rt]: s.typeCounts[rt] + 1 };
  return {
    ...s,
    rng: rng.state(),
    round: nextRound,
    actor: nextActor,
    phase: 'ready',
    heat,
    card: toActiveCard(drawn, s.settings.couple),
    stepIndex: 0,
    roundStartedAt: null,
    durationMs: cardSecs(drawn.secs, s.settings.couple) * 1000,
    roundOutcome: null,
    usedIds: [...s.usedIds, drawn.id],
    typeCounts,
    lastRoundType: rt,
  };
}

// ---- engine -----------------------------------------------------------------------------------

export function init(
  _players: PlayerInfo[],
  rawSettings: SlowBurnSettings,
  seed: number,
  _now: number,
  _mode: PlayMode = 'online',
): SlowBurnState {
  const settings = parseSettings(rawSettings);
  const heat = scheduledHeat(1, settings.rounds, settings.couple.heat, settings.ramp);
  const rng = makeRng(seed >>> 0);
  const typeCounts = emptyTypeCounts();
  const drawn = drawRoundCard(settings, 0, heat, [], typeCounts, null, rng);

  if (!drawn) {
    return {
      rng: rng.state(),
      settings,
      round: 1,
      actor: 0,
      phase: 'over',
      heat,
      heatOffset: 0,
      card: null,
      stepIndex: 0,
      roundStartedAt: null,
      durationMs: 0,
      roundOutcome: null,
      timerN: 0,
      usedIds: [],
      typeCounts,
      lastRoundType: null,
      scores: [0, 0],
      skipped: [0, 0],
      rewardCard: null,
      rewardActor: 0,
      gone: [false, false],
      endReason: 'empty',
    };
  }

  const rt = drawn.deck as RoundType;
  typeCounts[rt] = 1;
  return {
    rng: rng.state(),
    settings,
    round: 1,
    actor: 0,
    phase: 'ready',
    heat,
    heatOffset: 0,
    card: toActiveCard(drawn, settings.couple),
    stepIndex: 0,
    roundStartedAt: null,
    durationMs: cardSecs(drawn.secs, settings.couple) * 1000,
    roundOutcome: null,
    timerN: 0,
    usedIds: [drawn.id],
    typeCounts,
    lastRoundType: rt,
    scores: [0, 0],
    skipped: [0, 0],
    rewardCard: null,
    rewardActor: 0,
    gone: [false, false],
    endReason: null,
  };
}

export function apply(s: SlowBurnState, seat: Seat, a: SlowBurnAction, now: number): SlowBurnState | null {
  if ((seat !== 0 && seat !== 1) || s.gone[seat] || s.phase === 'over') return null;

  switch (a.t) {
    case 'start': {
      if (s.phase !== 'ready' || !s.card) return null;
      return {
        ...s,
        phase: 'active',
        stepIndex: 0,
        roundStartedAt: now,
        durationMs: s.card.secs * 1000,
        roundOutcome: null,
        timerN: s.timerN + 1,
      };
    }

    case 'broke': {
      const resister: 0 | 1 = s.actor === 0 ? 1 : 0;
      if (s.phase !== 'active' || seat !== resister) return null;
      const scores: [number, number] = [s.scores[0], s.scores[1]];
      scores[s.actor]++;
      return {
        ...s,
        phase: 'resolved',
        roundOutcome: 'broke',
        roundStartedAt: null,
        scores,
      };
    }

    case 'next': {
      if (s.phase !== 'resolved') return null;
      return advanceRound(s);
    }

    case 'skip': {
      if (s.phase !== 'ready' && s.phase !== 'active') return null;
      const skipped: [number, number] = [s.skipped[0], s.skipped[1]];
      skipped[seat]++;
      return advanceRound({ ...s, roundStartedAt: null, skipped });
    }

    case 'done': {
      if (s.phase !== 'reward') return null;
      return {
        ...s,
        phase: 'over',
        endReason: 'rounds',
      };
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
      return {
        ...s,
        phase: 'over',
        roundStartedAt: null,
        endReason: 'ended',
      };
    }
  }
}

export function tick(s: SlowBurnState, now: number): SlowBurnState | null {
  if (s.phase !== 'active' || s.roundStartedAt === null || !s.card) return null;
  const elapsed = Math.max(0, now - s.roundStartedAt);
  if (elapsed >= s.durationMs) {
    const resister: 0 | 1 = s.actor === 0 ? 1 : 0;
    const scores: [number, number] = [s.scores[0], s.scores[1]];
    scores[resister]++;
    const finalStep = Math.max(0, s.card.stepsCount - 1);
    return {
      ...s,
      phase: 'resolved',
      roundOutcome: 'held',
      stepIndex: finalStep,
      roundStartedAt: null,
      scores,
    };
  }
  const nextStep = stepForElapsed(elapsed, s.durationMs, s.card.stepsCount);
  if (nextStep !== s.stepIndex) {
    return { ...s, stepIndex: nextStep };
  }
  return null;
}

export function leave(s: SlowBurnState, seat: Seat, _now: number): SlowBurnState | null {
  if ((seat !== 0 && seat !== 1) || s.gone[seat]) return null;
  const gone: [boolean, boolean] = [s.gone[0], s.gone[1]];
  gone[seat] = true;
  if (s.phase === 'over') return { ...s, gone };
  return {
    ...s,
    gone,
    phase: 'over',
    roundStartedAt: null,
    endReason: 'left',
  };
}

export function summary(p: SlowBurnPub): ViewSummary {
  const live = [0, 1].filter((i) => !p.gone[i]);
  const scores: [number, number] = [p.scores[0], p.scores[1]];

  if (p.phase === 'over') {
    let winners: Seat[];
    if (p.endReason === 'left') {
      winners = live;
    } else if (p.scores[0] > p.scores[1]) {
      winners = [0];
    } else if (p.scores[1] > p.scores[0]) {
      winners = [1];
    } else {
      winners = [0, 1];
    }
    const text = p.rewardCard
      ? `Willpower: ${p.scores[0]} – ${p.scores[1]} · Winner's request unlocked!`
      : `Willpower: ${p.scores[0]} – ${p.scores[1]}`;
    return {
      toAct: [],
      passTo: null,
      status: 'Game over',
      scores,
      outcome: { winners, text },
    };
  }

  const roundText = `Round ${p.round} / ${p.rounds}`;
  const heatLabel = HEATS[p.heat].label;
  const typeLabel = p.card ? ROUND_TYPES[p.card.deck].label : p.phase === 'reward' ? "Winner's request" : '';
  const status = typeLabel ? `${roundText} · ${typeLabel} · ${heatLabel}` : `${roundText} · ${heatLabel}`;

  const resister: 0 | 1 = p.actor === 0 ? 1 : 0;
  const toAct = p.phase === 'active' ? (live.includes(resister) ? [resister] : []) : live;

  return {
    toAct,
    passTo: null,
    status,
    scores,
    outcome: null,
  };
}

export const engine: GameEngine<SlowBurnState, SlowBurnAction, SlowBurnPub, SlowBurnPriv, SlowBurnSettings> = {
  init,
  parseAction,
  apply,
  tick,
  publicView,
  privateView,
  parseView,
  summary,
  leave,
};
