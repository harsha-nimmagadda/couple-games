import { DEFAULT_COUPLE, HEATS, parseCouple, type CoupleSetup, type Heat } from '../../couple/setup';
import { makeRng } from '../rng';
import type { GameEngine, Outcome, PartyView, PlayerInfo, PlayMode, Seat, ViewSummary } from '../types';
import { bool, isInt, isIntArray, isObj, isStr, pick } from '../util';
import { eligible, pickCard } from '../../couple/content';
import { ACTION_BY_ID, isValidCombo, rollDice, TIME_BY_ID, WHERE_BY_ID } from './dice';
import { buildWheelWedges, WHEEL_BY_ID, WHEEL_CARDS, WHEEL_SIZE, wheelSecs } from './wheel';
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

/** 'choosing' = the partner spent a Partner's choice token and is picking the actor's card from 3 options. */
export type Phase = 'ready' | 'result' | 'choosing' | 'over';
/** How many alternatives a Partner's choice token offers. */
export const CHOICE_OPTIONS = 3;
export type EndReason = 'rounds' | 'ended' | 'empty' | 'left';

export interface DiceRollView {
  actionId: string;
  whereId: string;
  timeId: string;
  heat: Heat;
  secs: number;
  /** Set when the partner picked this roll with a Partner's choice token. */
  chosenBy?: 0 | 1;
}

export interface WheelPickView {
  index: number;
  id: string;
  heat: Heat;
  secs: number | null;
  chosenBy?: 0 | 1;
}

/** One finished card, for the end-of-night tray. `id`: dice `action|where|time` key or wheel card id. */
export interface LogEntry {
  /** Who did (or skipped) it. */
  s: 0 | 1;
  id: string;
  heat: Heat;
  /** The partner who picked it with a Partner's choice token. */
  c?: 0 | 1;
  /** True when it was skipped. */
  x?: boolean;
}
/** How many finished cards the state keeps for the results tray. */
export const LOG_CAP = 60;
/** How many "best rolls" the final view shows. */
export const TRAY_SIZE = 6;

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
  /**
   * Timed card: false until someone presses Start, so a Partner's choice token can only be spent before the clock runs.
   * Untimed wheel cards never start.
   */
  started: boolean;
  log: LogEntry[];
  recentCombos: string[];
  usedWheelIds: string[];
  forfeits: [number, number];
  completed: [number, number];
  skipped: [number, number];
  gone: [boolean, boolean];
  endReason: EndReason | null;
  mode: PlayMode;
  chooser: 0 | 1 | null;
  /** Dice: `action|where|time` ids; wheel: wheel card ids. Public only on one shared phone. */
  options: string[];
}

export type HeatDiceAction =
  | { t: 'roll' }
  /** Start the countdown of a timed card (either partner). */
  | { t: 'start' }
  | { t: 'done' }
  | { t: 'skip' }
  | { t: 'heat'; delta: 1 | -1 }
  | { t: 'spend' }
  /** The token spender picks one of the offered options (dice: `action|where|time`, wheel: card id). */
  | { t: 'pickFor'; id: string }
  | { t: 'end' };

/** `action|where|time` for a dice option. */
export const diceKey = (a: string, w: string, t: string): string => `${a}|${w}|${t}`;
export function parseDiceKey(id: string): { a: string; w: string; t: string } | null {
  const [a, w, t, ...rest] = id.split('|');
  if (!a || !w || !t || rest.length) return null;
  return ACTION_BY_ID.has(a) && WHERE_BY_ID.has(w) && TIME_BY_ID.has(t) ? { a, w, t } : null;
}
const validOptionId = (id: string): boolean => WHEEL_BY_ID.has(id) || parseDiceKey(id) !== null;

export function parseAction(x: unknown): HeatDiceAction | null {
  if (!isObj(x) || typeof x.t !== 'string') return null;
  switch (x.t) {
    case 'roll':
    case 'start':
    case 'done':
    case 'skip':
    case 'end':
    case 'spend':
      return { t: x.t };
    case 'pickFor':
      return isStr(x.id, 200) && validOptionId(x.id) ? { t: 'pickFor', id: x.id } : null;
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
  /** Running countdown: only after Start. */
  timer: { n: number; limitMs: number } | null;
  /** The card's timer has been started (Partner's choice can no longer be spent). */
  started: boolean;
  forfeits: [number, number];
  completed: [number, number];
  skipped: [number, number];
  gone: [boolean, boolean];
  endReason: EndReason | null;
  chooser: 0 | 1 | null;
  /** Only filled on one shared phone; online the options are in the chooser's private view. */
  options: string[] | null;
  /** Game over only: the night's best finished cards (hottest first), for the results tray. */
  tray: LogEntry[] | null;
}

export type HeatDicePriv = { options: string[] } | null;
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
    timer: s.phase === 'result' && secs && s.started ? { n: s.timerN, limitMs: secs * 1000 } : null,
    started: s.phase === 'result' && s.started,
    forfeits: [s.forfeits[0], s.forfeits[1]],
    completed: [s.completed[0], s.completed[1]],
    skipped: [s.skipped[0], s.skipped[1]],
    gone: [s.gone[0], s.gone[1]],
    endReason: s.endReason,
    chooser: s.phase === 'choosing' ? s.chooser : null,
    options: s.phase === 'choosing' && s.mode === 'pass' ? [...s.options] : null,
    tray: s.phase === 'over' ? bestOf(s.log) : null,
  };
}

/** The night's best finished cards: done (not skipped), hottest first, Partner's-choice picks and later cards win ties. */
export function bestOf(log: readonly LogEntry[]): LogEntry[] {
  return log
    .map((e, i) => ({ e, i }))
    .filter(({ e }) => !e.x)
    .sort((a, b) => b.e.heat - a.e.heat || (b.e.c !== undefined ? 1 : 0) - (a.e.c !== undefined ? 1 : 0) || b.i - a.i)
    .slice(0, TRAY_SIZE)
    .map(({ e }) => ({ ...e }));
}

export function privateView(s: HeatDiceState, seat: Seat): HeatDicePriv {
  if (s.phase === 'choosing' && s.mode !== 'pass' && seat === s.chooser) return { options: [...s.options] };
  return null;
}

const PHASES: readonly Phase[] = ['ready', 'result', 'choosing', 'over'];
const END_REASONS: readonly EndReason[] = ['rounds', 'ended', 'empty', 'left'];

export function parseView(x: unknown): HeatDiceView | null {
  if (!isObj(x) || !isObj(x.pub)) return null;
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
    if (!(d.chosenBy === undefined || d.chosenBy === 0 || d.chosenBy === 1)) return null;
    dice = { actionId: d.actionId, whereId: d.whereId, timeId: d.timeId, heat: d.heat as Heat, secs: d.secs };
    if (d.chosenBy !== undefined) dice.chosenBy = d.chosenBy as 0 | 1;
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
    if (!(w.chosenBy === undefined || w.chosenBy === 0 || w.chosenBy === 1)) return null;
    wheelPick = { index: w.index, id: w.id, heat: w.heat as Heat, secs: w.secs as number | null };
    if (w.chosenBy !== undefined) wheelPick.chosenBy = w.chosenBy as 0 | 1;
  }

  if (p.mode === 'dice' && (wheelWedges !== null || wheelPick !== null)) return null;
  if (p.mode === 'wheel' && dice !== null) return null;
  if (p.phase === 'result' || p.phase === 'choosing') {
    if (p.mode === 'dice' && !dice) return null;
    if (p.mode === 'wheel' && (!wheelWedges || !wheelPick)) return null;
  }

  let timer: HeatDicePub['timer'] = null;
  if (p.timer !== null) {
    const t = p.timer;
    if (!isObj(t) || !isInt(t.n, 0, 1e9) || !isInt(t.limitMs, 1, 3_600_000)) return null;
    timer = { n: t.n, limitMs: t.limitMs };
  }
  if (typeof p.started !== 'boolean') return null;
  if (p.started && p.phase !== 'result') return null;
  if (timer && !p.started) return null;

  let tray: LogEntry[] | null = null;
  if (p.tray !== null) {
    if (p.phase !== 'over' || !Array.isArray(p.tray) || p.tray.length > TRAY_SIZE) return null;
    tray = [];
    for (const e of p.tray) {
      if (!isObj(e) || (e.s !== 0 && e.s !== 1) || !isStr(e.id, 200) || !validOptionId(e.id) || !isInt(e.heat, 1, 4)) return null;
      if (!(e.c === undefined || e.c === 0 || e.c === 1) || !(e.x === undefined || typeof e.x === 'boolean')) return null;
      const entry: LogEntry = { s: e.s, id: e.id, heat: e.heat as Heat };
      if (e.c !== undefined) entry.c = e.c as 0 | 1;
      if (e.x) entry.x = true;
      tray.push(entry);
    }
  }

  if (!isIntArray(p.forfeits, 2, 0, 100_000)) return null;
  if (!isIntArray(p.completed, 2, 0, 100_000)) return null;
  if (!isIntArray(p.skipped, 2, 0, 100_000)) return null;
  if (!Array.isArray(p.gone) || p.gone.length !== 2 || !p.gone.every((v) => typeof v === 'boolean')) return null;
  if (!(p.endReason === null || END_REASONS.includes(p.endReason as EndReason))) return null;

  let chooser: 0 | 1 | null = null;
  let options: string[] | null = null;
  const validOpts = (v: unknown): v is string[] =>
    Array.isArray(v) &&
    v.length >= 1 &&
    v.length <= CHOICE_OPTIONS &&
    v.every((id) => isStr(id, 200) && (p.mode === 'dice' ? parseDiceKey(id) !== null : WHEEL_BY_ID.has(id)));
  if (p.chooser !== null && p.chooser !== 0 && p.chooser !== 1) return null;
  if (p.phase === 'choosing') {
    if (p.chooser === null || p.chooser === p.actor) return null;
    chooser = p.chooser;
  } else if (p.chooser !== null) return null;
  if (p.options !== null) {
    if (p.phase !== 'choosing' || !validOpts(p.options)) return null;
    options = [...p.options];
  }
  let priv: HeatDicePriv = null;
  if (x.priv !== null && x.priv !== undefined) {
    if (!isObj(x.priv) || p.phase !== 'choosing' || options !== null || !validOpts(x.priv.options)) return null;
    priv = { options: [...x.priv.options] };
  }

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
      started: p.started,
      forfeits: [p.forfeits[0]!, p.forfeits[1]!],
      completed: [p.completed[0]!, p.completed[1]!],
      skipped: [p.skipped[0]!, p.skipped[1]!],
      gone: [p.gone[0]!, p.gone[1]!],
      endReason: p.endReason as EndReason | null,
      chooser,
      options,
      tray,
    },
    priv,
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
  s = { ...s, chooser: null, options: [], started: false };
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

/** Up to CHOICE_OPTIONS alternatives for the actor's current card, drawn with the usual filters at the current heat. */
function dealOptions(s: HeatDiceState, rng: ReturnType<typeof makeRng>): string[] {
  const couple = s.settings.couple;
  const out: string[] = [];
  if (s.settings.mode === 'dice') {
    const cur = s.dice;
    const seen = new Set<string>(cur ? [`${cur.actionId}|${cur.whereId}`] : []);
    const recent = [...s.recentCombos];
    for (let i = 0; i < 40 && out.length < CHOICE_OPTIONS; i++) {
      const res = rollDice(rng, couple, s.actor, s.heat, [...recent, ...seen]);
      if (!res || !isValidCombo(res.action, res.where, res.time, couple, s.actor)) continue;
      const pair = `${res.action.id}|${res.where.id}`;
      if (seen.has(pair)) continue;
      seen.add(pair);
      out.push(diceKey(res.action.id, res.where.id, res.time.id));
    }
    return out;
  }
  const avoid = new Set<string>(s.usedWheelIds);
  if (s.wheelPick) avoid.add(s.wheelPick.id);
  const pool = eligible(WHEEL_CARDS, couple, s.actor, { heat: s.heat });
  for (let i = 0; i < CHOICE_OPTIONS; i++) {
    const c = pickCard(rng, pool, avoid, { couple, actor: s.actor });
    if (!c) break;
    avoid.add(c.id);
    out.push(c.id);
  }
  return out;
}

/** Seconds on the card that is showing (null for untimed wheel cards or nothing showing). */
function cardSecsOf(s: HeatDiceState): number | null {
  return s.settings.mode === 'dice' ? (s.dice?.secs ?? null) : (s.wheelPick?.secs ?? null);
}

function logCard(s: HeatDiceState, skipped: boolean): LogEntry[] {
  const d = s.dice;
  const w = s.wheelPick;
  const entry: LogEntry | null = d
    ? { s: s.actor, id: diceKey(d.actionId, d.whereId, d.timeId), heat: d.heat }
    : w
      ? { s: s.actor, id: w.id, heat: w.heat }
      : null;
  if (!entry) return s.log;
  const by = (d ?? w)?.chosenBy;
  if (by !== undefined) entry.c = by;
  if (skipped) entry.x = true;
  return [...s.log.slice(-(LOG_CAP - 1)), entry];
}

// ---- engine -----------------------------------------------------------------------------------

export function init(_players: PlayerInfo[], rawSettings: HeatDiceSettings, seed: number, _now: number, mode: PlayMode = 'online'): HeatDiceState {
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
    started: false,
    log: [],
    recentCombos: [],
    usedWheelIds: [],
    forfeits: [0, 0],
    completed: [0, 0],
    skipped: [0, 0],
    gone: [false, false],
    endReason,
    mode,
    chooser: null,
    options: [],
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
          started: false,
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
        started: false,
        usedWheelIds: [...s.usedWheelIds.slice(-35), id],
      };
    }

    case 'start': {
      if (s.phase !== 'result' || s.started || !cardSecsOf(s)) return null;
      return { ...s, started: true, timerN: s.timerN + 1 };
    }

    case 'done': {
      if (s.phase !== 'result') return null;
      const completed: [number, number] = [s.completed[0], s.completed[1]];
      completed[s.actor]++;
      return advanceTurn({ ...s, completed, log: logCard(s, false) });
    }

    case 'skip': {
      if (s.phase !== 'result' || seat !== s.actor) return null;
      const forfeits: [number, number] = [s.forfeits[0], s.forfeits[1]];
      const skipped: [number, number] = [s.skipped[0], s.skipped[1]];
      forfeits[s.actor === 0 ? 1 : 0]++;
      skipped[s.actor]++;
      return advanceTurn({ ...s, forfeits, skipped, log: logCard(s, true) });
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
      const t: HeatDiceState = { ...s, rng, heat: nextHeat, heatOffset: nextHeat - base, wheelWedges };
      if (s.phase !== 'choosing') return t;
      // Choosing with a token: deal fresh options at the new heat.
      const r2 = makeRng(t.rng);
      const options = dealOptions(t, r2);
      return options.length ? { ...t, rng: r2.state(), options } : t;
    }

    case 'spend': {
      // Only the partner, while the actor's rolled card is showing, unspent and not started, with a token to spend.
      if (s.phase !== 'result' || s.started || seat === s.actor || s.forfeits[seat] < 1) return null;
      if ((s.dice ?? s.wheelPick)?.chosenBy !== undefined) return null;
      const rng = makeRng(s.rng);
      const options = dealOptions(s, rng);
      if (!options.length) return null;
      const forfeits: [number, number] = [s.forfeits[0], s.forfeits[1]];
      forfeits[seat]--;
      return { ...s, rng: rng.state(), phase: 'choosing', chooser: seat, options, forfeits };
    }

    case 'pickFor': {
      if (s.phase !== 'choosing' || seat !== s.chooser || !s.options.includes(a.id)) return null;
      const couple = s.settings.couple;
      const base = { ...s, phase: 'result' as const, chooser: null, options: [] as string[], started: false };
      if (s.settings.mode === 'dice') {
        const k = parseDiceKey(a.id)!;
        const act = ACTION_BY_ID.get(k.a)!;
        const wh = WHERE_BY_ID.get(k.w)!;
        const tm = TIME_BY_ID.get(k.t)!;
        const comboKey = `${act.id}|${wh.id}`;
        return {
          ...base,
          dice: {
            actionId: act.id,
            whereId: wh.id,
            timeId: tm.id,
            heat: Math.max(act.heat, wh.heat, tm.heat) as Heat,
            secs: cardSecs(tm.secs, couple),
            chosenBy: seat,
          },
          recentCombos: [...s.recentCombos.slice(-7), comboKey],
        };
      }
      const card = WHEEL_BY_ID.get(a.id)!;
      const old = s.wheelPick!;
      const secs = wheelSecs(card, couple);
      const wedges = [...(s.wheelWedges ?? [])];
      wedges[old.index] = card.id;
      return {
        ...base,
        wheelWedges: wedges,
        wheelPick: { index: old.index, id: card.id, heat: card.heat, secs, chosenBy: seat },
        usedWheelIds: [...s.usedWheelIds.slice(-35), card.id],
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
    const why =
      p.endReason === 'rounds' ? 'All rounds played' : p.endReason === 'ended' ? 'You called it a night' : p.endReason === 'empty' ? 'No cards left that fit your settings' : p.endReason === 'left' ? 'A partner left' : 'Game over';
    const outcome: Outcome = {
      winners: live,
      text: `${why} · ${totalDone} card${totalDone === 1 ? '' : 's'} done${p.forfeits[0] + p.forfeits[1] ? ' · leftover tokens are favours to claim tonight' : ''}`,
    };
    return { toAct: [], passTo: null, status: 'Game over', scores, outcome };
  }

  const roundText = p.rounds === 'endless' ? `Round ${p.round}` : `Round ${p.round} / ${p.rounds}`;
  const heatLabel = HEATS[p.heat].label;
  const status = `${roundText} · ${heatLabel}`;
  const toAct = p.phase === 'ready' ? [p.actor] : p.phase === 'choosing' && p.chooser !== null ? [p.chooser] : live;

  // A showing card is housekeeping (Start / Done is for either partner): no "your turn" banner.
  return { toAct, passTo: null, status, scores, outcome: null, quiet: p.phase === 'result' };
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
