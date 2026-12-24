import { cardSecs, eligible, pickCard } from '../../couple/content';
import { DEFAULT_COUPLE, HEATS, parseCouple, type CoupleSetup, type Heat } from '../../couple/setup';
import { makeRng } from '../rng';
import type { GameEngine, Outcome, PartyView, PlayerInfo, PlayMode, Seat, ViewSummary } from '../types';
import { bool, cleanText, isInt, isIntArray, isObj, isStr, pick } from '../util';
import { FORFEITS, FORFEIT_BY_ID, type KnowForfeit } from './forfeits';
import { QUESTIONS, QUESTION_BY_ID, type KnowQuestion, type QuestionType } from './questions';

/** One phone: how long the partner who just locked in keeps seeing their result before the pass-the-phone screen. */
const LINGER_MS = 1400;

// ---- settings ---------------------------------------------------------------------------------

export type RoundsOpt = 10 | 16 | 24;
export type ForfeitMode = 'end' | 'every3';

export interface KnowMeSettings {
  couple: CoupleSetup;
  rounds: RoundsOpt;
  ramp: boolean;
  forfeits: ForfeitMode;
}

export const DEFAULT_SETTINGS: KnowMeSettings = {
  couple: DEFAULT_COUPLE,
  rounds: 16,
  ramp: true,
  forfeits: 'end',
};

export function parseSettings(x: unknown): KnowMeSettings {
  const o = isObj(x) ? x : {};
  return {
    couple: parseCouple(o.couple),
    rounds: pick(o.rounds, [10, 16, 24] as const, DEFAULT_SETTINGS.rounds),
    ramp: bool(o.ramp, DEFAULT_SETTINGS.ramp),
    forfeits: pick(o.forfeits, ['end', 'every3'] as const, DEFAULT_SETTINGS.forfeits),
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

export const TEXT_MAX = 80;

export type Phase = 'answer' | 'guess' | 'judge' | 'reveal' | 'forfeit' | 'over';
export type EndReason = 'rounds' | 'empty' | 'left';
export type AnswerValue = number | string;

export interface ActiveQuestion {
  id: string;
  qType: QuestionType;
  heat: Heat;
}

export interface ActiveForfeit {
  target: 0 | 1;
  id: string;
  heat: Heat;
  secs: number | null;
}

export interface KnowMeState {
  rng: number;
  settings: KnowMeSettings;
  round: number;
  subject: 0 | 1;
  phase: Phase;
  heat: Heat;
  question: ActiveQuestion | null;
  subjectAnswer: AnswerValue | null;
  guesserAnswer: AnswerValue | null;
  correct: boolean | null;
  forfeit: ActiveForfeit | null;
  forfeitQueue: (0 | 1)[];
  timerN: number;
  usedQuestionIds: string[];
  usedForfeitIds: string[];
  scores: [number, number];
  misses: [number, number];
  forfeitsDone: [number, number];
  forfeitsSkipped: [number, number];
  gone: [boolean, boolean];
  endReason: EndReason | null;
}

export type KnowMeAction =
  | { t: 'answer'; v: AnswerValue }
  | { t: 'guess'; v: AnswerValue }
  | { t: 'judge'; ok: boolean }
  | { t: 'next' }
  | { t: 'skip' }
  | { t: 'done' };

export const guesserOf = (subject: 0 | 1): 0 | 1 => (subject === 0 ? 1 : 0);

export function isValidAnswerFor(qType: QuestionType, v: unknown): v is AnswerValue {
  switch (qType) {
    case 'mc':
      return isInt(v, 0, 3);
    case 'tot':
      return isInt(v, 0, 1);
    case 'scale':
      return isInt(v, 1, 5);
    case 'text':
      return typeof v === 'string' && v.length > 0 && Array.from(v).length <= TEXT_MAX;
  }
}

function parseAnswerField(v: unknown): AnswerValue | null {
  if (typeof v === 'number') return isInt(v, 0, 5) ? v : null;
  if (typeof v === 'string') return cleanText(v, TEXT_MAX);
  return null;
}

export function parseAction(x: unknown): KnowMeAction | null {
  if (!isObj(x) || typeof x.t !== 'string') return null;
  switch (x.t) {
    case 'answer':
    case 'guess': {
      const v = parseAnswerField(x.v);
      return v !== null ? { t: x.t, v } : null;
    }
    case 'judge':
      return typeof x.ok === 'boolean' ? { t: 'judge', ok: x.ok } : null;
    case 'next':
    case 'skip':
    case 'done':
      return { t: x.t };
    default:
      return null;
  }
}

// ---- deck drawing -----------------------------------------------------------------------------

function drawQuestion(
  couple: CoupleSetup,
  subject: 0 | 1,
  targetHeat: Heat,
  usedIds: readonly string[],
  rng: ReturnType<typeof makeRng>,
): KnowQuestion | undefined {
  const order: Heat[] = [targetHeat];
  for (let h = targetHeat - 1; h >= 1; h--) order.push(h as Heat);
  for (let h = targetHeat + 1; h <= couple.heat; h++) order.push(h as Heat);

  for (const h of order) {
    const pool = eligible(QUESTIONS, couple, subject, { heat: h, minHeat: h });
    const picked = pickCard(rng, pool, usedIds, { couple, actor: subject });
    if (picked) return picked;
  }
  return undefined;
}

function drawForfeit(
  couple: CoupleSetup,
  target: 0 | 1,
  targetHeat: Heat,
  usedIds: readonly string[],
  rng: ReturnType<typeof makeRng>,
): KnowForfeit | undefined {
  const order: Heat[] = [targetHeat];
  for (let h = targetHeat - 1; h >= 1; h--) order.push(h as Heat);
  for (let h = targetHeat + 1; h <= couple.heat; h++) order.push(h as Heat);

  for (const h of order) {
    const pool = eligible(FORFEITS, couple, target, { heat: h, minHeat: h });
    const picked = pickCard(rng, pool, usedIds, { couple, actor: target });
    if (picked) return picked;
  }
  // If all forfeits at all eligible heats were already drawn, allow reuse so the game never stalls.
  for (const h of order) {
    const pool = eligible(FORFEITS, couple, target, { heat: h, minHeat: h });
    const picked = pickCard(rng, pool, [], { couple, actor: target });
    if (picked) return picked;
  }
  return undefined;
}

function endMatchForfeits(scores: readonly [number, number], misses: readonly [number, number]): (0 | 1)[] {
  if (scores[0] < scores[1] && misses[0] > 0) return [0];
  if (scores[1] < scores[0] && misses[1] > 0) return [1];
  if (scores[0] === scores[1]) {
    const out: (0 | 1)[] = [];
    if (misses[0] > 0) out.push(0);
    if (misses[1] > 0) out.push(1);
    return out;
  }
  return [];
}

// ---- views ------------------------------------------------------------------------------------

export interface KnowMePub {
  round: number;
  rounds: RoundsOpt;
  subject: 0 | 1;
  guesser: 0 | 1;
  phase: Phase;
  heat: Heat;
  maxHeat: Heat;
  forfeitsMode: ForfeitMode;
  question: ActiveQuestion | null;
  subjectAnswer: AnswerValue | null;
  guesserAnswer: AnswerValue | null;
  correct: boolean | null;
  forfeitPending: boolean;
  forfeit: ActiveForfeit | null;
  timer: { n: number; limitMs: number } | null;
  scores: [number, number];
  misses: [number, number];
  forfeitsDone: [number, number];
  gone: [boolean, boolean];
  endReason: EndReason | null;
}

export interface KnowMePriv {
  myAnswer: AnswerValue;
}

export type KnowMeView = PartyView<KnowMePub, KnowMePriv>;

function hasPendingForfeit(s: KnowMeState): boolean {
  if (s.phase !== 'reveal') return false;
  if (s.forfeitQueue.length > 0) return true;
  if (s.round >= s.settings.rounds && s.settings.forfeits === 'end') {
    return endMatchForfeits(s.scores, s.misses).length > 0;
  }
  return false;
}

export function publicView(s: KnowMeState): KnowMePub {
  const showAnswers = s.phase === 'judge' || s.phase === 'reveal' || s.phase === 'over';
  return {
    round: s.round,
    rounds: s.settings.rounds,
    subject: s.subject,
    guesser: guesserOf(s.subject),
    phase: s.phase,
    heat: s.heat,
    maxHeat: s.settings.couple.heat,
    forfeitsMode: s.settings.forfeits,
    question: s.question,
    subjectAnswer: showAnswers ? s.subjectAnswer : null,
    guesserAnswer: showAnswers ? s.guesserAnswer : null,
    correct: s.phase === 'reveal' ? s.correct : null,
    forfeitPending: hasPendingForfeit(s),
    forfeit: s.phase === 'forfeit' ? s.forfeit : null,
    timer: s.phase === 'forfeit' && s.forfeit?.secs ? { n: s.timerN, limitMs: s.forfeit.secs * 1000 } : null,
    scores: [s.scores[0], s.scores[1]],
    misses: [s.misses[0], s.misses[1]],
    forfeitsDone: [s.forfeitsDone[0], s.forfeitsDone[1]],
    gone: [s.gone[0], s.gone[1]],
    endReason: s.endReason,
  };
}

export function privateView(s: KnowMeState, seat: Seat): KnowMePriv | null {
  if (s.phase === 'guess' && seat === s.subject && s.subjectAnswer !== null) {
    return { myAnswer: s.subjectAnswer };
  }
  return null;
}

const PHASES: readonly Phase[] = ['answer', 'guess', 'judge', 'reveal', 'forfeit', 'over'];
const END_REASONS: readonly EndReason[] = ['rounds', 'empty', 'left'];
const QTYPES: readonly QuestionType[] = ['mc', 'tot', 'scale', 'text'];

function parseViewAnswer(v: unknown, qType: QuestionType | null): AnswerValue | null {
  if (v === null) return null;
  if (qType === null) return null;
  if (typeof v === 'string') {
    if (!isStr(v, TEXT_MAX * 4)) return null;
    return isValidAnswerFor(qType, v) ? v : null;
  }
  return isValidAnswerFor(qType, v) ? v : null;
}

export function parseView(x: unknown): KnowMeView | null {
  if (!isObj(x) || !isObj(x.pub)) return null;
  const p = x.pub;

  if (!isInt(p.round, 1, 100)) return null;
  if (p.rounds !== 10 && p.rounds !== 16 && p.rounds !== 24) return null;
  if (p.subject !== 0 && p.subject !== 1) return null;
  if (p.guesser !== (p.subject === 0 ? 1 : 0)) return null;
  if (!PHASES.includes(p.phase as Phase)) return null;
  if (!isInt(p.maxHeat, 1, 4) || !isInt(p.heat, 1, p.maxHeat)) return null;
  if (p.forfeitsMode !== 'end' && p.forfeitsMode !== 'every3') return null;

  let question: ActiveQuestion | null = null;
  if (p.question !== null) {
    const q = p.question;
    if (!isObj(q) || !isStr(q.id, 64)) return null;
    const def = QUESTION_BY_ID.get(q.id);
    if (!def) return null;
    if (!QTYPES.includes(q.qType as QuestionType) || q.qType !== def.qType) return null;
    if (!isInt(q.heat, 1, p.maxHeat)) return null;
    question = { id: q.id, qType: q.qType as QuestionType, heat: q.heat as Heat };
  }

  const phase = p.phase as Phase;
  const qType = question?.qType ?? null;

  if ((phase === 'answer' || phase === 'guess') && (p.subjectAnswer !== null || p.guesserAnswer !== null || p.correct !== null)) {
    return null;
  }

  let subjectAnswer: AnswerValue | null = null;
  if (p.subjectAnswer !== null) {
    subjectAnswer = parseViewAnswer(p.subjectAnswer, qType);
    if (subjectAnswer === null) return null;
  }

  let guesserAnswer: AnswerValue | null = null;
  if (p.guesserAnswer !== null) {
    guesserAnswer = parseViewAnswer(p.guesserAnswer, qType);
    if (guesserAnswer === null) return null;
  }

  if (!(p.correct === null || typeof p.correct === 'boolean')) return null;
  if (typeof p.forfeitPending !== 'boolean') return null;

  let forfeit: ActiveForfeit | null = null;
  if (p.forfeit !== null) {
    const f = p.forfeit;
    if (!isObj(f) || (f.target !== 0 && f.target !== 1) || !isStr(f.id, 64) || !FORFEIT_BY_ID.has(f.id)) return null;
    if (!isInt(f.heat, 1, p.maxHeat)) return null;
    if (!(f.secs === null || isInt(f.secs, 1, 3600))) return null;
    forfeit = { target: f.target, id: f.id, heat: f.heat as Heat, secs: f.secs as number | null };
  }

  let timer: KnowMePub['timer'] = null;
  if (p.timer !== null) {
    const t = p.timer;
    if (!isObj(t) || !isInt(t.n, 0, 1e9) || !isInt(t.limitMs, 1, 3_600_000)) return null;
    timer = { n: t.n, limitMs: t.limitMs };
  }

  if (!isIntArray(p.scores, 2, 0, 100)) return null;
  if (!isIntArray(p.misses, 2, 0, 100)) return null;
  if (!isIntArray(p.forfeitsDone, 2, 0, 100)) return null;
  if (!Array.isArray(p.gone) || p.gone.length !== 2 || !p.gone.every((v) => typeof v === 'boolean')) return null;
  if (!(p.endReason === null || END_REASONS.includes(p.endReason as EndReason))) return null;

  let priv: KnowMePriv | null = null;
  if (x.priv !== null && x.priv !== undefined) {
    if (phase !== 'guess' || !isObj(x.priv) || qType === null) return null;
    const myAnswer = parseViewAnswer(x.priv.myAnswer, qType);
    if (myAnswer === null) return null;
    priv = { myAnswer };
  }

  return {
    pub: {
      round: p.round,
      rounds: p.rounds,
      subject: p.subject,
      guesser: p.guesser as 0 | 1,
      phase,
      heat: p.heat as Heat,
      maxHeat: p.maxHeat as Heat,
      forfeitsMode: p.forfeitsMode,
      question,
      subjectAnswer,
      guesserAnswer,
      correct: p.correct as boolean | null,
      forfeitPending: p.forfeitPending,
      forfeit,
      timer,
      scores: [p.scores[0]!, p.scores[1]!],
      misses: [p.misses[0]!, p.misses[1]!],
      forfeitsDone: [p.forfeitsDone[0]!, p.forfeitsDone[1]!],
      gone: [p.gone[0]!, p.gone[1]!],
      endReason: p.endReason as EndReason | null,
    },
    priv,
  };
}

// ---- transitions ------------------------------------------------------------------------------

function startNextRound(s: KnowMeState): KnowMeState {
  const nextRound = s.round + 1;
  const nextSubject = guesserOf(s.subject);
  const heat = scheduledHeat(nextRound, s.settings.rounds, s.settings.couple.heat, s.settings.ramp);
  const rng = makeRng(s.rng);
  const q = drawQuestion(s.settings.couple, nextSubject, heat, s.usedQuestionIds, rng);
  if (!q) {
    return {
      ...s,
      rng: rng.state(),
      phase: 'over',
      question: null,
      subjectAnswer: null,
      guesserAnswer: null,
      correct: null,
      forfeit: null,
      endReason: 'empty',
    };
  }
  return {
    ...s,
    rng: rng.state(),
    round: nextRound,
    subject: nextSubject,
    phase: 'answer',
    heat,
    question: { id: q.id, qType: q.qType, heat: q.heat },
    subjectAnswer: null,
    guesserAnswer: null,
    correct: null,
    forfeit: null,
    usedQuestionIds: [...s.usedQuestionIds, q.id],
  };
}

function finishMatch(s: KnowMeState, endReason: EndReason = 'rounds'): KnowMeState {
  return {
    ...s,
    phase: 'over',
    question: null,
    subjectAnswer: null,
    guesserAnswer: null,
    correct: null,
    forfeit: null,
    forfeitQueue: [],
    endReason,
  };
}

function startNextForfeitOrAdvance(s: KnowMeState, queue: (0 | 1)[]): KnowMeState {
  if (queue.length > 0) {
    const target = queue[0]!;
    const rest = queue.slice(1);
    const rng = makeRng(s.rng);
    const card = drawForfeit(s.settings.couple, target, s.heat, s.usedForfeitIds, rng);
    if (card) {
      const secs = card.secs ? cardSecs(card.secs, s.settings.couple) : null;
      return {
        ...s,
        rng: rng.state(),
        phase: 'forfeit',
        subjectAnswer: null,
        guesserAnswer: null,
        correct: null,
        forfeit: { target, id: card.id, heat: card.heat, secs },
        forfeitQueue: rest,
        timerN: secs ? s.timerN + 1 : s.timerN,
        usedForfeitIds: [...s.usedForfeitIds, card.id],
      };
    }
    return startNextForfeitOrAdvance({ ...s, rng: rng.state() }, rest);
  }
  if (s.round >= s.settings.rounds) {
    return finishMatch(s, 'rounds');
  }
  return startNextRound({ ...s, forfeit: null, forfeitQueue: [] });
}

function recordOutcome(s: KnowMeState, ok: boolean, guesserAnswer: AnswerValue | null): KnowMeState {
  const g = guesserOf(s.subject);
  const scores: [number, number] = [s.scores[0], s.scores[1]];
  const misses: [number, number] = [s.misses[0], s.misses[1]];
  let forfeitQueue = s.forfeitQueue;
  if (ok) {
    scores[g]++;
  } else {
    misses[g]++;
    if (s.settings.forfeits === 'every3' && misses[g] % 3 === 0) {
      forfeitQueue = [...forfeitQueue, g];
    }
  }
  return {
    ...s,
    phase: 'reveal',
    guesserAnswer,
    correct: ok,
    scores,
    misses,
    forfeitQueue,
  };
}

// ---- engine -----------------------------------------------------------------------------------

export function init(_players: PlayerInfo[], rawSettings: KnowMeSettings, seed: number, _now: number, _mode: PlayMode = 'online'): KnowMeState {
  const settings = parseSettings(rawSettings);
  const heat = scheduledHeat(1, settings.rounds, settings.couple.heat, settings.ramp);
  const rng = makeRng(seed >>> 0);
  const q = drawQuestion(settings.couple, 0, heat, [], rng);

  if (!q) {
    return {
      rng: rng.state(),
      settings,
      round: 1,
      subject: 0,
      phase: 'over',
      heat,
      question: null,
      subjectAnswer: null,
      guesserAnswer: null,
      correct: null,
      forfeit: null,
      forfeitQueue: [],
      timerN: 0,
      usedQuestionIds: [],
      usedForfeitIds: [],
      scores: [0, 0],
      misses: [0, 0],
      forfeitsDone: [0, 0],
      forfeitsSkipped: [0, 0],
      gone: [false, false],
      endReason: 'empty',
    };
  }

  return {
    rng: rng.state(),
    settings,
    round: 1,
    subject: 0,
    phase: 'answer',
    heat,
    question: { id: q.id, qType: q.qType, heat: q.heat },
    subjectAnswer: null,
    guesserAnswer: null,
    correct: null,
    forfeit: null,
    forfeitQueue: [],
    timerN: 0,
    usedQuestionIds: [q.id],
    usedForfeitIds: [],
    scores: [0, 0],
    misses: [0, 0],
    forfeitsDone: [0, 0],
    forfeitsSkipped: [0, 0],
    gone: [false, false],
    endReason: null,
  };
}

export function apply(s: KnowMeState, seat: Seat, a: KnowMeAction, _now: number): KnowMeState | null {
  if ((seat !== 0 && seat !== 1) || s.gone[seat] || s.phase === 'over') return null;

  switch (a.t) {
    case 'answer': {
      if (s.phase !== 'answer' || seat !== s.subject || !s.question) return null;
      if (!isValidAnswerFor(s.question.qType, a.v)) return null;
      return { ...s, phase: 'guess', subjectAnswer: a.v };
    }

    case 'guess': {
      const g = guesserOf(s.subject);
      if (s.phase !== 'guess' || seat !== g || !s.question) return null;
      if (!isValidAnswerFor(s.question.qType, a.v)) return null;
      if (s.question.qType === 'text') {
        return { ...s, phase: 'judge', guesserAnswer: a.v };
      }
      return recordOutcome(s, a.v === s.subjectAnswer, a.v);
    }

    case 'judge': {
      if (s.phase !== 'judge' || seat !== s.subject) return null;
      return recordOutcome(s, a.ok, s.guesserAnswer);
    }

    case 'skip': {
      if (s.phase === 'answer' && seat === s.subject) {
        const rng = makeRng(s.rng);
        const q = drawQuestion(s.settings.couple, s.subject, s.heat, s.usedQuestionIds, rng);
        if (!q) {
          return finishMatch({ ...s, rng: rng.state() }, 'empty');
        }
        return {
          ...s,
          rng: rng.state(),
          question: { id: q.id, qType: q.qType, heat: q.heat },
          usedQuestionIds: [...s.usedQuestionIds, q.id],
        };
      }
      if (s.phase === 'guess' && seat === guesserOf(s.subject)) {
        return recordOutcome(s, false, null);
      }
      if (s.phase === 'forfeit' && s.forfeit && seat === s.forfeit.target) {
        const forfeitsSkipped: [number, number] = [s.forfeitsSkipped[0], s.forfeitsSkipped[1]];
        forfeitsSkipped[seat]++;
        return startNextForfeitOrAdvance({ ...s, forfeitsSkipped }, s.forfeitQueue);
      }
      return null;
    }

    case 'next': {
      if (s.phase !== 'reveal') return null;
      if (s.forfeitQueue.length > 0) {
        return startNextForfeitOrAdvance(s, s.forfeitQueue);
      }
      if (s.round >= s.settings.rounds) {
        if (s.settings.forfeits === 'end') {
          const endQueue = endMatchForfeits(s.scores, s.misses);
          if (endQueue.length > 0) {
            return startNextForfeitOrAdvance(s, endQueue);
          }
        }
        return finishMatch(s, 'rounds');
      }
      return startNextRound(s);
    }

    case 'done': {
      if (s.phase !== 'forfeit' || !s.forfeit) return null;
      const forfeitsDone: [number, number] = [s.forfeitsDone[0], s.forfeitsDone[1]];
      forfeitsDone[s.forfeit.target]++;
      return startNextForfeitOrAdvance({ ...s, forfeitsDone }, s.forfeitQueue);
    }
  }
}

export function leave(s: KnowMeState, seat: Seat, _now: number): KnowMeState | null {
  if ((seat !== 0 && seat !== 1) || s.gone[seat]) return null;
  const gone: [boolean, boolean] = [s.gone[0], s.gone[1]];
  gone[seat] = true;
  if (s.phase === 'over') return { ...s, gone };
  // Reveal any in-flight answer when ending due to disconnect so nothing remains hidden.
  return {
    ...s,
    gone,
    phase: 'over',
    forfeit: null,
    forfeitQueue: [],
    endReason: 'left',
  };
}

export function summary(p: KnowMePub): ViewSummary {
  const live = [0, 1].filter((i) => !p.gone[i]);
  const scores: [number, number] = [p.scores[0], p.scores[1]];

  if (p.phase === 'over') {
    let winners: Seat[];
    if (p.scores[0] > p.scores[1]) winners = [0];
    else if (p.scores[1] > p.scores[0]) winners = [1];
    else winners = live;
    const outcome: Outcome = {
      winners,
      text: `Score ${p.scores[0]} – ${p.scores[1]} · Misses: ${p.misses[0]} / ${p.misses[1]} · Forfeits done: ${p.forfeitsDone[0]} / ${p.forfeitsDone[1]}`,
    };
    return { toAct: [], passTo: null, status: 'Game over', scores, outcome };
  }

  const status = `Round ${p.round} / ${p.rounds} · ${HEATS[p.heat].label}`;

  switch (p.phase) {
    case 'answer':
      return { toAct: [p.subject], passTo: p.subject, status, scores, outcome: null };
    case 'guess':
      return { toAct: [p.guesser], passTo: p.guesser, status, scores, outcome: null, lingerMs: LINGER_MS };
    case 'judge':
      return { toAct: [p.subject], passTo: null, status, scores, outcome: null };
    case 'reveal':
    case 'forfeit':
      return { toAct: live, passTo: null, status, scores, outcome: null };
  }
}

export const engine: GameEngine<KnowMeState, KnowMeAction, KnowMePub, KnowMePriv, KnowMeSettings> = {
  init,
  parseAction,
  apply,
  publicView,
  privateView,
  parseView,
  summary,
  leave,
};
