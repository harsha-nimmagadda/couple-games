import { DEFAULT_COUPLE, HEATS, parseCouple, type CoupleSetup, type Heat } from '../../couple/setup';
import { makeRng } from '../rng';
import type { GameEngine, Outcome, PartyView, PlayerInfo, PlayMode, Seat, ViewSummary } from '../types';
import { bool, isInt, isIntArray, isObj, isStr, pick } from '../util';
import { ACTION_BY_ID, rollDice, TIME_BY_ID, WHERE_BY_ID } from './dice';
import { buildWheelWedges, WHEEL_BY_ID, WHEEL_SIZE, wheelSecs } from './wheel';
import { cardSecs } from '../../couple/content';

// ---- settings ---------------------------------------------------------------------------------

export type RoundsOpt = 10 | 20 | 'endless';
export type GameMode = 'dice' | 'wheel';

export interface HeatDiceSettings {
  couple: CoupleSetup;
  rounds: RoundsOpt;
  ramp: boolean;
  mode: GameMode;
}

export const DEFAULT_SETTINGS: HeatDiceSettings = {
  couple: DEFAULT_COUPLE,
  rounds: 20,
  ramp: true,
  mode: 'dice',
};

export function parseSettings(x: unknown): HeatDiceSettings {
  const o = isObj(x) ? x : {};
  return {
    couple: parseCouple(o.couple),
    rounds: pick(o.rounds, [10, 20, 'endless'] as const, DEFAULT_SETTINGS.rounds),
    ramp: bool(o.ramp, DEFAULT_SETTINGS.ramp),
    mode: pick(o.mode, ['dice', 'wheel'] as const, DEFAULT_SETTINGS.mode),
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

export type Phase = 'ready' | 'result' | 'over';
export type EndReason = 'rounds' | 'ended' | 'empty' | 'left';

export interface DiceRollView {
  actionId: string;
  whereId: string;
  timeId: string;
  heat: Heat;
  secs: number;
}

export interface WheelPickView {
  index: number;
  id: string;
  heat: Heat;
  secs: number | null;
}

export interface HeatDiceState {
  rng: number;
  settings: HeatDiceSettings;
  round: number;
  actor: 0 | 1;
  phase: Phase;
  heat: Heat;
  heatOffset: number;
  rollN: number;
  dice: DiceRollView | null;
  wheelWedges: string[] | null;
  wheelPick: WheelPickView | null;
  timerN: number;
  recentCombos: string[];
  usedWheelIds: string[];
  forfeits: [number, number];
  completed: [number, number];
  skipped: [number, number];
  gone: [boolean, boolean];
  endReason: EndReason | null;
}

export type HeatDiceAction =
  | { t: 'roll' }
  | { t: 'done' }
  | { t: 'skip' }
  | { t: 'heat'; delta: 1 | -1 }
  | { t: 'end' };

export function parseAction(x: unknown): HeatDiceAction | null {
  if (!isObj(x) || typeof x.t !== 'string') return null;
  switch (x.t) {
    case 'roll':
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

export interface HeatDicePub {
  round: number;
  rounds: RoundsOpt;
  mode: GameMode;
  actor: 0 | 1;
  phase: Phase;
  heat: Heat;
  maxHeat: Heat;
  rollN: number;
  dice: DiceRollView | null;
  wheelWedges: string[] | null;
  wheelPick: WheelPickView | null;
  timer: { n: number; limitMs: number } | null;
  forfeits: [number, number];
  completed: [number, number];
  skipped: [number, number];
  gone: [boolean, boolean];
  endReason: EndReason | null;
}

export type HeatDicePriv = null;
export type HeatDiceView = PartyView<HeatDicePub, HeatDicePriv>;

export function publicView(s: HeatDiceState): HeatDicePub {
  const secs = s.settings.mode === 'dice' ? (s.dice?.secs ?? null) : (s.wheelPick?.secs ?? null);
  return {
    round: s.round,
    rounds: s.settings.rounds,
    mode: s.settings.mode,
    actor: s.actor,
    phase: s.phase,
    heat: s.heat,
    maxHeat: s.settings.couple.heat,
    rollN: s.rollN,
    dice: s.dice,
    wheelWedges: s.wheelWedges,
    wheelPick: s.wheelPick,
    timer: s.phase === 'result' && secs ? { n: s.timerN, limitMs: secs * 1000 } : null,
    forfeits: [s.forfeits[0], s.forfeits[1]],
    completed: [s.completed[0], s.completed[1]],
    skipped: [s.skipped[0], s.skipped[1]],
    gone: [s.gone[0], s.gone[1]],
    endReason: s.endReason,
  };
}

export function privateView(): HeatDicePriv {
  return null;
}

const PHASES: readonly Phase[] = ['ready', 'result', 'over'];
const END_REASONS: readonly EndReason[] = ['rounds', 'ended', 'empty', 'left'];

export function parseView(x: unknown): HeatDiceView | null {
  if (!isObj(x) || !isObj(x.pub)) return null;
  if (x.priv !== null && x.priv !== undefined) return null;
  const p = x.pub;
  if (!isInt(p.round, 1, 100_000)) return null;
  if (p.rounds !== 10 && p.rounds !== 20 && p.rounds !== 'endless') return null;
  if (p.mode !== 'dice' && p.mode !== 'wheel') return null;
  if (p.actor !== 0 && p.actor !== 1) return null;
  if (!PHASES.includes(p.phase as Phase)) return null;
  if (!isInt(p.maxHeat, 1, 4) || !isInt(p.heat, 1, p.maxHeat)) return null;
  if (!isInt(p.rollN, 0, 100_000)) return null;

  let dice: DiceRollView | null = null;
  if (p.dice !== null) {
    const d = p.dice;
    if (
      !isObj(d) ||
      !isStr(d.actionId, 64) ||
      !ACTION_BY_ID.has(d.actionId) ||
      !isStr(d.whereId, 64) ||
      !WHERE_BY_ID.has(d.whereId) ||
      !isStr(d.timeId, 64) ||
      !TIME_BY_ID.has(d.timeId) ||
      !isInt(d.heat, 1, p.maxHeat) ||
      !isInt(d.secs, 1, 3600)
    ) {
      return null;
    }
    dice = { actionId: d.actionId, whereId: d.whereId, timeId: d.timeId, heat: d.heat as Heat, secs: d.secs };
  }

  let wheelWedges: string[] | null = null;
  if (p.wheelWedges !== null) {
    if (
      !Array.isArray(p.wheelWedges) ||
      p.wheelWedges.length !== WHEEL_SIZE ||
      !p.wheelWedges.every((id) => isStr(id, 64) && WHEEL_BY_ID.has(id))
    ) {
      return null;
    }
    wheelWedges = [...p.wheelWedges];
  }

  let wheelPick: WheelPickView | null = null;
  if (p.wheelPick !== null) {
    const w = p.wheelPick;
    if (
      !isObj(w) ||
      !isInt(w.index, 0, WHEEL_SIZE - 1) ||
      !isStr(w.id, 64) ||
      !WHEEL_BY_ID.has(w.id) ||
      !isInt(w.heat, 1, p.maxHeat) ||
      !(w.secs === null || isInt(w.secs, 1, 3600))
    ) {
      return null;
    }
    if (!wheelWedges || wheelWedges[w.index] !== w.id) return null;
    wheelPick = { index: w.index, id: w.id, heat: w.heat as Heat, secs: w.secs as number | null };
  }

  if (p.mode === 'dice' && (wheelWedges !== null || wheelPick !== null)) return null;
  if (p.mode === 'wheel' && dice !== null) return null;
  if (p.phase === 'result') {
    if (p.mode === 'dice' && !dice) return null;
    if (p.mode === 'wheel' && (!wheelWedges || !wheelPick)) return null;
  }

  let timer: HeatDicePub['timer'] = null;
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
      mode: p.mode,
      actor: p.actor,
      phase: p.phase as Phase,
      heat: p.heat as Heat,
      maxHeat: p.maxHeat as Heat,
      rollN: p.rollN,
      dice,
      wheelWedges,
      wheelPick,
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

// ---- helpers ----------------------------------------------------------------------------------

function clampHeat(h: number, maxHeat: Heat): Heat {
  return Math.max(1, Math.min(maxHeat, h)) as Heat;
}

function makeWedges(
  rngSeed: number,
  couple: CoupleSetup,
  actor: 0 | 1,
  heat: Heat,
  usedIds: readonly string[],
): { wedges: string[] | null; rng: number } {
  const rng = makeRng(rngSeed);
  const cards = buildWheelWedges(rng, couple, actor, heat, usedIds);
  if (cards.length < WHEEL_SIZE) return { wedges: null, rng: rng.state() };
  return { wedges: cards.map((c) => c.id), rng: rng.state() };
}

function advanceTurn(s: HeatDiceState): HeatDiceState {
  if (s.settings.rounds !== 'endless' && s.round >= s.settings.rounds) {
    return { ...s, phase: 'over', dice: null, wheelWedges: null, wheelPick: null, endReason: 'rounds' };
  }
  const nextRound = s.round + 1;
  const nextActor: 0 | 1 = s.actor === 0 ? 1 : 0;
  const maxHeat = s.settings.couple.heat;
  const base = scheduledHeat(nextRound, s.settings.rounds, maxHeat, s.settings.ramp);
  const heat = clampHeat(base + s.heatOffset, maxHeat);

  if (s.settings.mode === 'wheel') {
    const { wedges, rng } = makeWedges(s.rng, s.settings.couple, nextActor, heat, s.usedWheelIds);
    if (!wedges) {
      return { ...s, rng, round: nextRound, actor: nextActor, heat, phase: 'over', dice: null, wheelWedges: null, wheelPick: null, endReason: 'empty' };
    }
    return {
      ...s,
      rng,
      round: nextRound,
      actor: nextActor,
      phase: 'ready',
      heat,
      dice: null,
      wheelWedges: wedges,
      wheelPick: null,
    };
  }

  return {
    ...s,
    round: nextRound,
    actor: nextActor,
    phase: 'ready',
    heat,
    dice: null,
    wheelWedges: null,
    wheelPick: null,
  };
}

// ---- engine -----------------------------------------------------------------------------------

export function init(_players: PlayerInfo[], rawSettings: HeatDiceSettings, seed: number, _now: number, _mode: PlayMode = 'online'): HeatDiceState {
  const settings = parseSettings(rawSettings);
  const heat = scheduledHeat(1, settings.rounds, settings.couple.heat, settings.ramp);
  let rng = seed >>> 0;
  let wheelWedges: string[] | null = null;
  let phase: Phase = 'ready';
  let endReason: EndReason | null = null;

  if (settings.mode === 'wheel') {
    const built = makeWedges(rng, settings.couple, 0, heat, []);
    rng = built.rng;
    wheelWedges = built.wedges;
    if (!wheelWedges) {
      phase = 'over';
      endReason = 'empty';
    }
  }

  return {
    rng,
    settings,
    round: 1,
    actor: 0,
    phase,
    heat,
    heatOffset: 0,
    rollN: 0,
    dice: null,
    wheelWedges,
    wheelPick: null,
    timerN: 0,
    recentCombos: [],
    usedWheelIds: [],
    forfeits: [0, 0],
    completed: [0, 0],
    skipped: [0, 0],
    gone: [false, false],
    endReason,
  };
}

export function apply(s: HeatDiceState, seat: Seat, a: HeatDiceAction, _now: number): HeatDiceState | null {
  if ((seat !== 0 && seat !== 1) || s.gone[seat] || s.phase === 'over') return null;

  switch (a.t) {
    case 'roll': {
      if (s.phase !== 'ready' || seat !== s.actor) return null;
      const rng = makeRng(s.rng);

      if (s.settings.mode === 'dice') {
        const res = rollDice(rng, s.settings.couple, s.actor, s.heat, s.recentCombos);
        if (!res) {
          return { ...s, rng: rng.state(), phase: 'over', dice: null, wheelWedges: null, wheelPick: null, endReason: 'empty' };
        }
        const comboKey = `${res.action.id}|${res.where.id}`;
        const recentCombos = [...s.recentCombos.slice(-7), comboKey];
        return {
          ...s,
          rng: rng.state(),
          phase: 'result',
          rollN: s.rollN + 1,
          dice: {
            actionId: res.action.id,
            whereId: res.where.id,
            timeId: res.time.id,
            heat: res.heat,
            secs: cardSecs(res.time.secs, s.settings.couple),
          },
          wheelWedges: null,
          wheelPick: null,
          timerN: s.timerN + 1,
          recentCombos,
        };
      }

      // mode === 'wheel'
      const wedges = s.wheelWedges;
      if (!wedges || wedges.length !== WHEEL_SIZE) {
        return { ...s, rng: rng.state(), phase: 'over', dice: null, wheelWedges: null, wheelPick: null, endReason: 'empty' };
      }
      const index = rng.int(WHEEL_SIZE);
      const id = wedges[index]!;
      const card = WHEEL_BY_ID.get(id);
      if (!card) {
        return { ...s, rng: rng.state(), phase: 'over', dice: null, wheelWedges: null, wheelPick: null, endReason: 'empty' };
      }
      const secs = wheelSecs(card, s.settings.couple);
      return {
        ...s,
        rng: rng.state(),
        phase: 'result',
        rollN: s.rollN + 1,
        dice: null,
        wheelPick: { index, id, heat: card.heat, secs },
        timerN: secs ? s.timerN + 1 : s.timerN,
        usedWheelIds: [...s.usedWheelIds.slice(-35), id],
      };
    }

    case 'done': {
      if (s.phase !== 'result') return null;
      const completed: [number, number] = [s.completed[0], s.completed[1]];
      completed[s.actor]++;
      return advanceTurn({ ...s, completed });
    }

    case 'skip': {
      if (s.phase !== 'result' || seat !== s.actor) return null;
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
      let rng = s.rng;
      let wheelWedges = s.wheelWedges;
      if (s.settings.mode === 'wheel' && s.phase === 'ready') {
        const built = makeWedges(rng, s.settings.couple, s.actor, nextHeat, s.usedWheelIds);
        rng = built.rng;
        if (built.wedges) wheelWedges = built.wedges;
      }
      return {
        ...s,
        rng,
        heat: nextHeat,
        heatOffset: nextHeat - base,
        wheelWedges,
      };
    }

    case 'end': {
      return { ...s, phase: 'over', dice: null, wheelWedges: null, wheelPick: null, endReason: 'ended' };
    }
  }
}

export function leave(s: HeatDiceState, seat: Seat, _now: number): HeatDiceState | null {
  if ((seat !== 0 && seat !== 1) || s.gone[seat]) return null;
  const gone: [boolean, boolean] = [s.gone[0], s.gone[1]];
  gone[seat] = true;
  if (s.phase === 'over') return { ...s, gone };
  return { ...s, gone, phase: 'over', dice: null, wheelWedges: null, wheelPick: null, endReason: 'left' };
}

export function summary(p: HeatDicePub): ViewSummary {
  const live = [0, 1].filter((i) => !p.gone[i]);
  const scores = p.forfeits.map((f) => (f > 0 ? `${f} 🎟️` : '0'));

  if (p.phase === 'over') {
    const totalDone = p.completed[0] + p.completed[1];
    const outcome: Outcome = {
      winners: live,
      text: `${totalDone} turn${totalDone === 1 ? '' : 's'} completed · Partner's choice tokens: ${p.forfeits[0]} / ${p.forfeits[1]}`,
    };
    return { toAct: [], passTo: null, status: 'Game over', scores, outcome };
  }

  const roundText = p.rounds === 'endless' ? `Round ${p.round}` : `Round ${p.round} / ${p.rounds}`;
  const heatLabel = HEATS[p.heat].label;
  const status = `${roundText} · ${heatLabel}`;
  const toAct = p.phase === 'ready' ? [p.actor] : live;

  return { toAct, passTo: null, status, scores, outcome: null };
}

export const engine: GameEngine<HeatDiceState, HeatDiceAction, HeatDicePub, HeatDicePriv, HeatDiceSettings> = {
  init,
  parseAction,
  apply,
  publicView,
  privateView,
  parseView,
  summary,
  leave,
};
