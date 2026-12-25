import { eligible, pickCard, type Card } from '../../couple/content';
import { DEFAULT_COUPLE, parseCouple, type CoupleSetup, type Heat } from '../../couple/setup';
import { makeRng } from '../rng';
import type { GameEngine, Outcome, PartyView, PlayerInfo, PlayMode, Seat, ViewSummary } from '../types';
import { isInt, isObj, isStr, pick } from '../util';
import { DATE_BY_ID, DATE_POOLS, type DateSlotKey } from './datenight';
import { ESCALATION_BY_ID, ESCALATIONS, MOTIVE_BY_ID, MOTIVES, REEL_BY_ID, REEL_POOLS, type ReelKey } from './reels';

/** One phone: how long the partner who just locked in keeps seeing their result before the pass-the-phone screen. */
const LINGER_MS = 1400;

// ---- settings ---------------------------------------------------------------------------------

export type GameMode = 'scene' | 'datenight';
export type SceneLength = 10 | 20 | 30;

export interface SceneSettings {
  couple: CoupleSetup;
  mode: GameMode;
  sceneLength: SceneLength;
}

export const DEFAULT_SETTINGS: SceneSettings = {
  couple: DEFAULT_COUPLE,
  mode: 'scene',
  sceneLength: 20,
};

export function parseSettings(x: unknown): SceneSettings {
  const o = isObj(x) ? x : {};
  return {
    couple: parseCouple(o.couple),
    mode: pick(o.mode, ['scene', 'datenight'] as const, DEFAULT_SETTINGS.mode),
    sceneLength: pick(o.sceneLength, [10, 20, 30] as const, DEFAULT_SETTINGS.sceneLength),
  };
}

// ---- state & actions --------------------------------------------------------------------------

export const REEL_KEYS: readonly ReelKey[] = ['setting', 'characters', 'mood', 'twist'];
export const DATE_SLOT_KEYS: readonly DateSlotKey[] = ['warmup', 'dinner', 'activity', 'gettingClose', 'finale'];

/**
 * build -> motives (script pages dealt in private) -> slate (both read: the clapperboard waits) -> scene (timer runs)
 * -> reveal (both pages flip face-up) -> over. Date night: checklist -> over.
 */
export type Phase = 'unavailable' | 'build' | 'motives' | 'slate' | 'scene' | 'reveal' | 'checklist' | 'over';
export type UnavailableReason = 'roleplay-limit' | 'filters';
export type EndReason = 'ended' | 'timer' | 'left' | 'empty';

export interface ReelValues {
  setting: string;
  characters: string;
  mood: string;
  twist: string;
}

export interface DatePlan {
  warmup: string;
  dinner: string;
  activity: string;
  gettingClose: string;
  finale: string;
}

export interface SceneState {
  rng: number;
  playMode: PlayMode;
  settings: SceneSettings;
  mode: GameMode;
  phase: Phase;
  unavailableReason: UnavailableReason | null;
  /** Tonight's heat for the scene (1..couple.heat). Either partner can turn it down or back up at any time. */
  sceneHeat: Heat;

  reels: ReelValues | null;
  motives: [string, string] | null;
  motiveAck: [boolean, boolean];
  sceneStartedAt: number | null;
  sceneEndsAt: number | null;
  timerN: number;
  escalationStep: number;
  escalationPrompt: string | null;
  escalationDismissed: boolean;
  usedEscalations: string[];
  achieved: [boolean | null, boolean | null];

  plan: DatePlan | null;
  checked: [boolean, boolean, boolean, boolean, boolean];
  usedDateIds: string[];

  gone: [boolean, boolean];
  endReason: EndReason | null;
}

export type SceneAction =
  | { t: 'switchMode'; mode: GameMode }
  | { t: 'rerollReel'; reel: ReelKey }
  | { t: 'rerollAll' }
  | { t: 'lock' }
  | { t: 'ackMotive' }
  | { t: 'action' }
  | { t: 'heat'; delta: 1 | -1 }
  | { t: 'nextPrompt' }
  | { t: 'dismissPrompt' }
  | { t: 'endScene' }
  | { t: 'judge'; target: 0 | 1; achieved: boolean }
  | { t: 'finishReveal' }
  | { t: 'rerollStep'; step: DateSlotKey }
  | { t: 'toggleStep'; index: 0 | 1 | 2 | 3 | 4 }
  | { t: 'finishDate' }
  | { t: 'end' };

export function parseAction(x: unknown): SceneAction | null {
  if (!isObj(x) || typeof x.t !== 'string') return null;
  switch (x.t) {
    case 'switchMode':
      return x.mode === 'scene' || x.mode === 'datenight' ? { t: 'switchMode', mode: x.mode } : null;
    case 'rerollReel':
      return REEL_KEYS.includes(x.reel as ReelKey) ? { t: 'rerollReel', reel: x.reel as ReelKey } : null;
    case 'rerollAll':
    case 'lock':
    case 'ackMotive':
    case 'action':
    case 'nextPrompt':
    case 'dismissPrompt':
    case 'endScene':
    case 'finishReveal':
    case 'finishDate':
    case 'end':
      return { t: x.t };
    case 'heat':
      return x.delta === 1 || x.delta === -1 ? { t: 'heat', delta: x.delta } : null;
    case 'judge':
      return (x.target === 0 || x.target === 1) && typeof x.achieved === 'boolean'
        ? { t: 'judge', target: x.target, achieved: x.achieved }
        : null;
    case 'rerollStep':
      return DATE_SLOT_KEYS.includes(x.step as DateSlotKey) ? { t: 'rerollStep', step: x.step as DateSlotKey } : null;
    case 'toggleStep':
      return isInt(x.index, 0, 4) ? { t: 'toggleStep', index: x.index as 0 | 1 | 2 | 3 | 4 } : null;
    default:
      return null;
  }
}

// ---- views ------------------------------------------------------------------------------------

export interface ScenePub {
  playMode: PlayMode;
  mode: GameMode;
  phase: Phase;
  sceneLength: SceneLength;
  maxHeat: Heat;
  sceneHeat: Heat;
  unavailableReason: UnavailableReason | null;
  reels: ReelValues | null;
  motiveAck: [boolean, boolean];
  timer: { n: number; limitMs: number } | null;
  escalationStep: number;
  escalationPrompt: string | null;
  escalationDismissed: boolean;
  motives: [string, string] | null;
  achieved: [boolean | null, boolean | null];
  plan: DatePlan | null;
  checked: [boolean, boolean, boolean, boolean, boolean];
  gone: [boolean, boolean];
  endReason: EndReason | null;
}

export interface ScenePriv {
  motive: string;
}

export type SceneView = PartyView<ScenePub, ScenePriv>;

export function publicView(s: SceneState): ScenePub {
  const revealed = s.phase === 'reveal' || s.phase === 'over';
  return {
    playMode: s.playMode,
    mode: s.mode,
    phase: s.phase,
    sceneLength: s.settings.sceneLength,
    maxHeat: s.settings.couple.heat,
    sceneHeat: Math.min(s.sceneHeat, s.settings.couple.heat) as Heat,
    unavailableReason: s.unavailableReason,
    reels: s.reels ? { ...s.reels } : null,
    motiveAck: [s.motiveAck[0], s.motiveAck[1]],
    timer: s.phase === 'scene' && s.sceneEndsAt !== null ? { n: s.timerN, limitMs: s.settings.sceneLength * 60_000 } : null,
    escalationStep: s.escalationStep,
    escalationPrompt: s.phase === 'scene' ? s.escalationPrompt : null,
    escalationDismissed: s.escalationDismissed,
    motives: revealed && s.motives ? [s.motives[0], s.motives[1]] : null,
    achieved: [s.achieved[0], s.achieved[1]],
    plan: s.plan ? { ...s.plan } : null,
    checked: [...s.checked] as [boolean, boolean, boolean, boolean, boolean],
    gone: [s.gone[0], s.gone[1]],
    endReason: s.endReason,
  };
}

export function privateView(s: SceneState, seat: Seat): ScenePriv | null {
  if ((seat !== 0 && seat !== 1) || !s.motives) return null;
  if (s.phase !== 'motives' && s.phase !== 'slate' && s.phase !== 'scene') return null;
  return { motive: s.motives[seat] };
}

const PHASES: readonly Phase[] = ['unavailable', 'build', 'motives', 'slate', 'scene', 'reveal', 'checklist', 'over'];
const UNAVAILABLE_REASONS: readonly UnavailableReason[] = ['roleplay-limit', 'filters'];
const END_REASONS: readonly EndReason[] = ['ended', 'timer', 'left', 'empty'];

function parseReels(x: unknown): ReelValues | null {
  if (!isObj(x)) return null;
  for (const k of REEL_KEYS) {
    const id = x[k];
    if (!isStr(id, 64)) return null;
    const card = REEL_BY_ID.get(id);
    if (!card || card.reel !== k) return null;
  }
  return {
    setting: x.setting as string,
    characters: x.characters as string,
    mood: x.mood as string,
    twist: x.twist as string,
  };
}

function parsePlan(x: unknown): DatePlan | null {
  if (!isObj(x)) return null;
  for (const k of DATE_SLOT_KEYS) {
    const id = x[k];
    if (!isStr(id, 64)) return null;
    const card = DATE_BY_ID.get(id);
    if (!card || card.slot !== k) return null;
  }
  return {
    warmup: x.warmup as string,
    dinner: x.dinner as string,
    activity: x.activity as string,
    gettingClose: x.gettingClose as string,
    finale: x.finale as string,
  };
}

export function parseView(x: unknown): SceneView | null {
  if (!isObj(x) || !isObj(x.pub)) return null;
  const p = x.pub;

  if (p.playMode !== 'online' && p.playMode !== 'pass') return null;
  if (p.mode !== 'scene' && p.mode !== 'datenight') return null;
  if (!PHASES.includes(p.phase as Phase)) return null;
  if (p.sceneLength !== 10 && p.sceneLength !== 20 && p.sceneLength !== 30) return null;
  if (!isInt(p.maxHeat, 1, 4) || !isInt(p.sceneHeat, 1, p.maxHeat)) return null;
  if (!(p.unavailableReason === null || UNAVAILABLE_REASONS.includes(p.unavailableReason as UnavailableReason))) return null;

  let reels: ReelValues | null = null;
  if (p.reels !== null) {
    reels = parseReels(p.reels);
    if (!reels) return null;
  }

  if (!Array.isArray(p.motiveAck) || p.motiveAck.length !== 2 || !p.motiveAck.every((v) => typeof v === 'boolean')) return null;

  let timer: ScenePub['timer'] = null;
  if (p.timer !== null) {
    const t = p.timer;
    if (!isObj(t) || !isInt(t.n, 0, 1e9) || !isInt(t.limitMs, 1, 3_600_000)) return null;
    timer = { n: t.n, limitMs: t.limitMs };
  }

  if (!isInt(p.escalationStep, 0, 1000)) return null;
  if (!(p.escalationPrompt === null || (isStr(p.escalationPrompt, 64) && ESCALATION_BY_ID.has(p.escalationPrompt)))) return null;
  if (typeof p.escalationDismissed !== 'boolean') return null;

  let motives: [string, string] | null = null;
  if (p.motives !== null) {
    // Motives must stay secret during build, motives, and scene phases.
    if (p.phase === 'build' || p.phase === 'motives' || p.phase === 'slate' || p.phase === 'scene') return null;
    if (!Array.isArray(p.motives) || p.motives.length !== 2) return null;
    if (!isStr(p.motives[0], 64) || !MOTIVE_BY_ID.has(p.motives[0])) return null;
    if (!isStr(p.motives[1], 64) || !MOTIVE_BY_ID.has(p.motives[1])) return null;
    motives = [p.motives[0], p.motives[1]];
  }

  if (!Array.isArray(p.achieved) || p.achieved.length !== 2 || !p.achieved.every((v) => v === null || typeof v === 'boolean')) {
    return null;
  }

  let plan: DatePlan | null = null;
  if (p.plan !== null) {
    plan = parsePlan(p.plan);
    if (!plan) return null;
  }

  if (!Array.isArray(p.checked) || p.checked.length !== 5 || !p.checked.every((v) => typeof v === 'boolean')) return null;
  if (!Array.isArray(p.gone) || p.gone.length !== 2 || !p.gone.every((v) => typeof v === 'boolean')) return null;
  if (!(p.endReason === null || END_REASONS.includes(p.endReason as EndReason))) return null;

  let priv: ScenePriv | null = null;
  if (x.priv !== null && x.priv !== undefined) {
    if (!isObj(x.priv) || !isStr(x.priv.motive, 64) || !MOTIVE_BY_ID.has(x.priv.motive)) return null;
    priv = { motive: x.priv.motive };
  }

  return {
    pub: {
      playMode: p.playMode,
      mode: p.mode,
      phase: p.phase as Phase,
      sceneLength: p.sceneLength,
      maxHeat: p.maxHeat as Heat,
      sceneHeat: p.sceneHeat as Heat,
      unavailableReason: p.unavailableReason as UnavailableReason | null,
      reels,
      motiveAck: [p.motiveAck[0]!, p.motiveAck[1]!],
      timer,
      escalationStep: p.escalationStep,
      escalationPrompt: p.escalationPrompt,
      escalationDismissed: p.escalationDismissed,
      motives,
      achieved: [p.achieved[0]!, p.achieved[1]!],
      plan,
      checked: [p.checked[0]!, p.checked[1]!, p.checked[2]!, p.checked[3]!, p.checked[4]!],
      gone: [p.gone[0]!, p.gone[1]!],
      endReason: p.endReason as EndReason | null,
    },
    priv,
  };
}

// ---- picking helpers --------------------------------------------------------------------------

function pickFromPool<T extends Card>(
  pool: readonly T[],
  rng: ReturnType<typeof makeRng>,
  avoidIds: readonly string[] = [],
  weighting?: { couple: CoupleSetup; actor: 0 | 1 },
): T | undefined {
  return pickCard(rng, pool, avoidIds, weighting) ?? pickCard(rng, pool, [], weighting);
}

function pickByHeatOrder<T extends Card>(
  deck: readonly T[],
  couple: CoupleSetup,
  actor: 0 | 1,
  targetHeat: Heat,
  avoidIds: readonly string[],
  rng: ReturnType<typeof makeRng>,
): T | undefined {
  const maxH = couple.heat;
  const clampedTarget = Math.max(1, Math.min(maxH, targetHeat)) as Heat;
  const order: Heat[] = [clampedTarget];
  for (let h = clampedTarget - 1; h >= 1; h--) order.push(h as Heat);
  for (let h = clampedTarget + 1; h <= maxH; h++) order.push(h as Heat);

  // First try avoiding avoidIds across the heat order; then allow repeats if pool is exhausted.
  for (const h of order) {
    const pool = eligible(deck, couple, actor, { heat: h, minHeat: h });
    const picked = pickCard(rng, pool, avoidIds, { couple, actor });
    if (picked) return picked;
  }
  for (const h of order) {
    const pool = eligible(deck, couple, actor, { heat: h, minHeat: h });
    const picked = pickCard(rng, pool, [], { couple, actor });
    if (picked) return picked;
  }
  return undefined;
}

/** The couple as the scene should be filtered right now: its own filters, with heat capped at tonight's scene heat. */
export function sceneCouple(s: SceneState): CoupleSetup {
  const couple = s.settings.couple;
  return s.sceneHeat >= couple.heat ? couple : { ...couple, heat: s.sceneHeat };
}

/** True when escalation prompt `id` still passes the current filters (heat, limits, props, apart, body, access). */
export function escalationFits(id: string, couple: CoupleSetup): boolean {
  const c = ESCALATION_BY_ID.get(id);
  return !!c && eligible([c], couple, 0).length === 1;
}

/**
 * Re-check the escalation prompt already on screen against the current settings. A prompt drawn before the heat was
 * turned down (or a limit was added) is replaced by the nearest prompt that fits, or cleared if none does.
 */
export function refilterEscalation(s: SceneState): SceneState {
  if (!s.escalationPrompt) return s;
  const couple = sceneCouple(s);
  if (escalationFits(s.escalationPrompt, couple)) return s;
  const rng = makeRng(s.rng);
  const was = ESCALATION_BY_ID.get(s.escalationPrompt)?.heat ?? couple.heat;
  const drawn = pickByHeatOrder(ESCALATIONS, couple, 0, Math.min(was, couple.heat) as Heat, s.usedEscalations, rng);
  if (!drawn) return { ...s, rng: rng.state(), escalationPrompt: null, escalationDismissed: false };
  return {
    ...s,
    rng: rng.state(),
    escalationPrompt: drawn.id,
    usedEscalations: s.usedEscalations.includes(drawn.id) ? s.usedEscalations : [...s.usedEscalations, drawn.id],
  };
}

/** Build phase: any reel that no longer fits the current settings spins to one that does. */
function refilterReels(s: SceneState): SceneState {
  if (s.phase !== 'build' || !s.reels) return s;
  const couple = sceneCouple(s);
  const rng = makeRng(s.rng);
  let reels: ReelValues | null = null;
  for (const k of REEL_KEYS) {
    const c = REEL_BY_ID.get(s.reels[k]);
    if (c && eligible([c], couple, 0).length === 1) continue;
    const picked = pickReelCard(k, couple, rng, s.reels[k]);
    if (!picked) continue;
    reels = { ...(reels ?? s.reels), [k]: picked.id };
  }
  return reels ? { ...s, rng: rng.state(), reels } : s;
}

function pickReelCard(
  reel: ReelKey,
  couple: CoupleSetup,
  rng: ReturnType<typeof makeRng>,
  avoidId?: string,
): Card | undefined {
  const pool = eligible(REEL_POOLS[reel], couple, 0);
  if (pool.length === 0) return undefined;
  return pickFromPool(pool, rng, avoidId ? [avoidId] : [], { couple, actor: 0 });
}

function buildInitialReels(couple: CoupleSetup, rng: ReturnType<typeof makeRng>): ReelValues | null {
  const setting = pickReelCard('setting', couple, rng);
  const characters = pickReelCard('characters', couple, rng);
  const mood = pickReelCard('mood', couple, rng);
  const twist = pickReelCard('twist', couple, rng);
  if (!setting || !characters || !mood || !twist) return null;
  return {
    setting: setting.id,
    characters: characters.id,
    mood: mood.id,
    twist: twist.id,
  };
}

function targetHeatForDateSlot(slot: DateSlotKey, maxHeat: Heat): Heat {
  if (slot === 'finale') return maxHeat;
  if (slot === 'gettingClose') return (maxHeat >= 3 ? maxHeat - 1 : maxHeat) as Heat;
  return 1;
}

function pickDateSlot(
  slot: DateSlotKey,
  couple: CoupleSetup,
  rng: ReturnType<typeof makeRng>,
  avoidIds: readonly string[],
): Card | undefined {
  const deck = DATE_POOLS[slot];
  if (slot === 'gettingClose' || slot === 'finale') {
    return pickByHeatOrder(deck, couple, 0, targetHeatForDateSlot(slot, couple.heat), avoidIds, rng);
  }
  const pool = eligible(deck, couple, 0);
  return pickFromPool(pool, rng, avoidIds, { couple, actor: 0 });
}

function buildInitialPlan(couple: CoupleSetup, rng: ReturnType<typeof makeRng>): DatePlan | null {
  const warmup = pickDateSlot('warmup', couple, rng, []);
  const dinner = pickDateSlot('dinner', couple, rng, []);
  const activity = pickDateSlot('activity', couple, rng, []);
  const gettingClose = pickDateSlot('gettingClose', couple, rng, []);
  const finale = pickDateSlot('finale', couple, rng, []);
  if (!warmup || !dinner || !activity || !gettingClose || !finale) return null;
  return {
    warmup: warmup.id,
    dinner: dinner.id,
    activity: activity.id,
    gettingClose: gettingClose.id,
    finale: finale.id,
  };
}

function initModeState(base: SceneState, mode: GameMode): SceneState {
  const rng = makeRng(base.rng);
  const couple = base.settings.couple;

  if (mode === 'scene') {
    if (couple.limits.includes('roleplay')) {
      return {
        ...base,
        mode: 'scene',
        phase: 'unavailable',
        unavailableReason: 'roleplay-limit',
        reels: null,
        plan: null,
      };
    }
    const reels = buildInitialReels(couple, rng);
    const motives0 = eligible(MOTIVES, couple, 0);
    const motives1 = eligible(MOTIVES, couple, 1);
    if (!reels || motives0.length === 0 || motives1.length === 0) {
      return {
        ...base,
        rng: rng.state(),
        mode: 'scene',
        phase: 'unavailable',
        unavailableReason: 'filters',
        reels: null,
        plan: null,
      };
    }
    return {
      ...base,
      rng: rng.state(),
      mode: 'scene',
      phase: 'build',
      unavailableReason: null,
      reels,
      motives: null,
      motiveAck: [false, false],
      sceneStartedAt: null,
      sceneEndsAt: null,
      escalationStep: 0,
      escalationPrompt: null,
      escalationDismissed: false,
      usedEscalations: [],
      achieved: [null, null],
      plan: null,
    };
  }

  // Date night mode
  const plan = buildInitialPlan(couple, rng);
  if (!plan) {
    return {
      ...base,
      rng: rng.state(),
      mode: 'datenight',
      phase: 'unavailable',
      unavailableReason: 'filters',
      reels: null,
      plan: null,
    };
  }
  return {
    ...base,
    rng: rng.state(),
    mode: 'datenight',
    phase: 'checklist',
    unavailableReason: null,
    reels: null,
    plan,
    checked: [false, false, false, false, false],
    usedDateIds: Object.values(plan),
  };
}

// ---- engine -----------------------------------------------------------------------------------

export function init(
  _players: PlayerInfo[],
  rawSettings: SceneSettings,
  seed: number,
  _now: number,
  playMode: PlayMode = 'online',
): SceneState {
  const settings = parseSettings(rawSettings);
  const base: SceneState = {
    rng: seed >>> 0,
    playMode,
    settings,
    mode: settings.mode,
    phase: 'build',
    unavailableReason: null,
    sceneHeat: settings.couple.heat,
    reels: null,
    motives: null,
    motiveAck: [false, false],
    sceneStartedAt: null,
    sceneEndsAt: null,
    timerN: 0,
    escalationStep: 0,
    escalationPrompt: null,
    escalationDismissed: false,
    usedEscalations: [],
    achieved: [null, null],
    plan: null,
    checked: [false, false, false, false, false],
    usedDateIds: [],
    gone: [false, false],
    endReason: null,
  };
  return initModeState(base, settings.mode);
}

export function apply(s: SceneState, seat: Seat, a: SceneAction, now: number): SceneState | null {
  if ((seat !== 0 && seat !== 1) || s.gone[seat] || s.phase === 'over') return null;
  const couple = sceneCouple(s);

  switch (a.t) {
    case 'switchMode': {
      if (s.phase !== 'unavailable' || a.mode === s.mode) return null;
      return initModeState(s, a.mode);
    }

    case 'rerollReel': {
      if (s.phase !== 'build' || !s.reels) return null;
      const rng = makeRng(s.rng);
      const picked = pickReelCard(a.reel, couple, rng, s.reels[a.reel]);
      if (!picked) return null;
      return {
        ...s,
        rng: rng.state(),
        reels: { ...s.reels, [a.reel]: picked.id },
      };
    }

    case 'rerollAll': {
      if (s.phase !== 'build' || !s.reels) return null;
      const rng = makeRng(s.rng);
      const setting = pickReelCard('setting', couple, rng, s.reels.setting);
      const characters = pickReelCard('characters', couple, rng, s.reels.characters);
      const mood = pickReelCard('mood', couple, rng, s.reels.mood);
      const twist = pickReelCard('twist', couple, rng, s.reels.twist);
      if (!setting || !characters || !mood || !twist) return null;
      return {
        ...s,
        rng: rng.state(),
        reels: {
          setting: setting.id,
          characters: characters.id,
          mood: mood.id,
          twist: twist.id,
        },
      };
    }

    case 'lock': {
      if (s.phase !== 'build' || !s.reels) return null;
      const rng = makeRng(s.rng);
      const m0Pool = eligible(MOTIVES, couple, 0);
      const m0 = pickFromPool(m0Pool, rng, [], { couple, actor: 0 });
      const m1Pool = eligible(MOTIVES, couple, 1);
      const m1 = pickFromPool(m1Pool, rng, m0 ? [m0.id] : [], { couple, actor: 1 });
      if (!m0 || !m1) {
        return { ...s, rng: rng.state(), phase: 'unavailable', unavailableReason: 'filters' };
      }
      return {
        ...s,
        rng: rng.state(),
        phase: 'motives',
        motives: [m0.id, m1.id],
        motiveAck: [false, false],
      };
    }

    case 'ackMotive': {
      if (s.phase !== 'motives') return null;
      if (s.playMode === 'pass') {
        const expected = !s.motiveAck[0] ? 0 : !s.motiveAck[1] ? 1 : null;
        if (expected === null || seat !== expected) return null;
      } else if (s.motiveAck[seat]) {
        return null;
      }
      const nextAck: [boolean, boolean] = [s.motiveAck[0], s.motiveAck[1]];
      nextAck[seat] = true;
      // Both pages read: the clapperboard waits for "Action!" (the timer does not start by itself).
      if (nextAck[0] && nextAck[1]) return { ...s, motiveAck: nextAck, phase: 'slate' };
      return { ...s, motiveAck: nextAck };
    }

    case 'action': {
      if (s.phase !== 'slate') return null;
      const durationMs = s.settings.sceneLength * 60_000;
      return {
        ...s,
        phase: 'scene',
        sceneStartedAt: now,
        sceneEndsAt: now + durationMs,
        timerN: s.timerN + 1,
        escalationStep: 0,
        escalationPrompt: null,
        escalationDismissed: false,
      };
    }

    case 'heat': {
      if (s.phase !== 'build' && s.phase !== 'slate' && s.phase !== 'scene') return null;
      const cur = Math.min(s.sceneHeat, s.settings.couple.heat);
      const next = cur + a.delta;
      if (next < 1 || next > s.settings.couple.heat) return null;
      const moved: SceneState = { ...s, sceneHeat: next as Heat };
      return refilterEscalation(refilterReels(moved));
    }

    case 'nextPrompt': {
      if (s.phase !== 'scene') return null;
      const rng = makeRng(s.rng);
      const nextStep = s.escalationStep + 1;
      const targetHeat = Math.min(couple.heat, ((nextStep - 1) % couple.heat) + 1) as Heat;
      const drawn = pickByHeatOrder(ESCALATIONS, couple, 0, targetHeat, s.usedEscalations, rng);
      if (!drawn) return null;
      const used = s.usedEscalations.includes(drawn.id) ? [drawn.id] : [...s.usedEscalations, drawn.id];
      return {
        ...s,
        rng: rng.state(),
        escalationStep: nextStep,
        escalationPrompt: drawn.id,
        escalationDismissed: false,
        usedEscalations: used,
      };
    }

    case 'dismissPrompt': {
      if (s.phase !== 'scene' || !s.escalationPrompt || s.escalationDismissed) return null;
      return { ...s, escalationDismissed: true };
    }

    case 'endScene': {
      if (s.phase !== 'scene' && s.phase !== 'slate') return null;
      return { ...s, phase: 'reveal' };
    }

    case 'judge': {
      if (s.phase !== 'reveal' || seat === a.target) return null;
      const achieved: [boolean | null, boolean | null] = [s.achieved[0], s.achieved[1]];
      achieved[a.target] = a.achieved;
      return { ...s, achieved };
    }

    case 'finishReveal': {
      if (s.phase !== 'reveal') return null;
      return { ...s, phase: 'over', endReason: 'ended' };
    }

    case 'rerollStep': {
      if (s.phase !== 'checklist' || !s.plan) return null;
      const rng = makeRng(s.rng);
      const currentId = s.plan[a.step];
      const avoid = [currentId, ...s.usedDateIds];
      const picked = pickDateSlot(a.step, couple, rng, avoid) ?? pickDateSlot(a.step, couple, rng, [currentId]);
      if (!picked) return null;
      const nextUsed = s.usedDateIds.includes(picked.id) ? s.usedDateIds : [...s.usedDateIds, picked.id];
      return {
        ...s,
        rng: rng.state(),
        plan: { ...s.plan, [a.step]: picked.id },
        usedDateIds: nextUsed,
      };
    }

    case 'toggleStep': {
      if (s.phase !== 'checklist' || !s.plan) return null;
      const next = [...s.checked] as [boolean, boolean, boolean, boolean, boolean];
      next[a.index] = !next[a.index];
      return { ...s, checked: next };
    }

    case 'finishDate': {
      if (s.phase !== 'checklist') return null;
      return { ...s, phase: 'over', endReason: 'ended' };
    }

    case 'end': {
      return { ...s, phase: 'over', endReason: 'ended' };
    }
  }
}

export function tick(s0: SceneState, now: number): SceneState | null {
  if (s0.phase !== 'scene' || s0.sceneStartedAt === null || s0.sceneEndsAt === null) return null;
  if (now >= s0.sceneEndsAt) {
    return { ...s0, phase: 'reveal', endReason: 'timer' };
  }
  // A prompt on screen that no longer fits the settings is replaced (cheap: one card is checked).
  const s = refilterEscalation(s0);
  const sceneStartedAt = s0.sceneStartedAt;
  const sceneEndsAt = s0.sceneEndsAt;

  const totalMs = sceneEndsAt - sceneStartedAt;
  if (totalMs <= 0) return s === s0 ? null : s;
  const elapsed = Math.max(0, now - sceneStartedAt);
  const maxHeat = s.settings.couple.heat;

  let targetStep = 0;
  for (let k = 1; k <= maxHeat; k++) {
    if (elapsed >= (k * totalMs) / (maxHeat + 1)) targetStep = k;
  }

  if (targetStep > s.escalationStep) {
    const rng = makeRng(s.rng);
    const drawn = pickByHeatOrder(ESCALATIONS, sceneCouple(s), 0, targetStep as Heat, s.usedEscalations, rng);
    if (!drawn) {
      return { ...s, rng: rng.state(), escalationStep: targetStep };
    }
    return {
      ...s,
      rng: rng.state(),
      escalationStep: targetStep,
      escalationPrompt: drawn.id,
      escalationDismissed: false,
      usedEscalations: s.usedEscalations.includes(drawn.id) ? s.usedEscalations : [...s.usedEscalations, drawn.id],
    };
  }

  return s === s0 ? null : s;
}

export function leave(s: SceneState, seat: Seat, _now: number): SceneState | null {
  if ((seat !== 0 && seat !== 1) || s.gone[seat]) return null;
  const gone: [boolean, boolean] = [s.gone[0], s.gone[1]];
  gone[seat] = true;
  if (s.phase === 'over') return { ...s, gone };
  return { ...s, gone, phase: 'over', endReason: 'left' };
}

export function summary(p: ScenePub): ViewSummary {
  const live = [0, 1].filter((i) => !p.gone[i]);

  if (p.phase === 'over') {
    if (p.mode === 'datenight') {
      const done = p.checked.filter(Boolean).length;
      const outcome: Outcome = {
        winners: live,
        text: `Date night complete · ${done} of 5 steps ticked off`,
      };
      return { toAct: [], passTo: null, status: 'Evening complete', outcome };
    }
    const a0 = p.achieved[0];
    const a1 = p.achieved[1];
    const scores =
      a0 !== null || a1 !== null
        ? [a0 === true ? 'Nailed it ✨' : a0 === false ? 'Busted 😅' : '—', a1 === true ? 'Nailed it ✨' : a1 === false ? 'Busted 😅' : '—']
        : undefined;
    let text = 'Scene complete!';
    if (a0 === true && a1 === true) text = 'Both partners pulled off their secret motives!';
    else if (a0 === true || a1 === true) text = 'One secret motive pulled off — plenty of laughs!';
    else if (a0 === false && a1 === false) text = 'Both secret motives caught red-handed!';
    const outcome: Outcome = { winners: live, text };
    return { toAct: [], passTo: null, status: 'Scene complete', scores, outcome };
  }

  // Every live step is housekeeping either partner may do (reroll, Action!, Cut!, tick a step), so no turn banners.
  if (p.phase === 'unavailable') {
    return { toAct: live, passTo: null, status: 'Mode unavailable', outcome: null, quiet: true };
  }

  if (p.phase === 'build') {
    return { toAct: live, passTo: null, status: 'Build your scene', outcome: null, quiet: true };
  }

  if (p.phase === 'motives') {
    if (p.playMode === 'pass') {
      const passTo: Seat | null = !p.motiveAck[0] ? 0 : !p.motiveAck[1] ? 1 : null;
      const toAct = passTo !== null && !p.gone[passTo] ? [passTo] : [];
      return { toAct, passTo, status: 'Secret motives', outcome: null, lingerMs: LINGER_MS };
    }
    const toAct = live.filter((i) => !p.motiveAck[i]);
    return { toAct, passTo: null, status: 'Secret motives', outcome: null, quiet: true };
  }

  if (p.phase === 'slate') {
    return { toAct: live, passTo: null, status: 'Ready on set', outcome: null, quiet: true };
  }

  if (p.phase === 'scene') {
    return { toAct: live, passTo: null, status: `Rolling · ${p.sceneLength} min`, outcome: null, quiet: true };
  }

  if (p.phase === 'reveal') {
    return { toAct: live, passTo: null, status: 'Motives revealed', outcome: null, quiet: true };
  }

  // checklist
  const done = p.checked.filter(Boolean).length;
  return { toAct: live, passTo: null, status: `Date night · ${done} of 5`, outcome: null, quiet: true };
}

export const engine: GameEngine<SceneState, SceneAction, ScenePub, ScenePriv, SceneSettings> = {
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
