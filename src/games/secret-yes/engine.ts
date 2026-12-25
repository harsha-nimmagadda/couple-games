import { accessWeight, eligible } from '../../couple/content';
import { DEFAULT_COUPLE, parseCouple, type CoupleSetup, type Heat } from '../../couple/setup';
import { makeRng, shuffle } from '../rng';
import type { GameEngine, Outcome, PartyView, PlayerInfo, PlayMode, Seat, ViewSummary } from '../types';
import { isInt, isIntArray, isObj, isStr, isStrArray, pick } from '../util';
import { CATEGORIES, DESIRES, DESIRE_BY_ID, PAIRS_BY_ID, type DesireCategory } from './desires';
import type { MatchTier } from './history';

/** One phone: how long the partner who just locked in keeps seeing their result before the pass-the-phone screen. */
const LINGER_MS = 1400;

// ---- settings ---------------------------------------------------------------------------------

export type CountOpt = 20 | 40 | 'all';

export interface SecretYesSettings {
  couple: CoupleSetup;
  categories: DesireCategory[];
  count: CountOpt;
}

export const ALL_CATEGORIES: readonly DesireCategory[] = CATEGORIES.map((c) => c.id);
const CATEGORY_SET = new Set<string>(ALL_CATEGORIES);

export const DEFAULT_SETTINGS: SecretYesSettings = {
  couple: DEFAULT_COUPLE,
  categories: [...ALL_CATEGORIES],
  count: 40,
};

export function parseSettings(x: unknown): SecretYesSettings {
  const o = isObj(x) ? x : {};
  const cats: DesireCategory[] = [];
  const seen = new Set<DesireCategory>();
  if (Array.isArray(o.categories)) {
    for (const c of o.categories) {
      if (typeof c === 'string' && CATEGORY_SET.has(c) && !seen.has(c as DesireCategory)) {
        seen.add(c as DesireCategory);
        cats.push(c as DesireCategory);
      }
    }
  }
  return {
    couple: parseCouple(o.couple),
    categories: cats.length > 0 ? cats : [...ALL_CATEGORIES],
    count: pick(o.count, [20, 40, 'all'] as const, DEFAULT_SETTINGS.count),
  };
}

// ---- state & actions --------------------------------------------------------------------------

export type Choice = 'yes' | 'maybe' | 'no';
export type Phase = 'answer' | 'reveal' | 'over';
export type EndReason = 'done' | 'empty' | 'left';

export interface DeckEntry {
  key: string;
  kind: 'sym' | 'dir';
  category: DesireCategory;
  heat: Heat;
  itemIds: [string, string];
  giver: 0 | 1;
}

export interface RevealedMatch {
  key: string;
  tier: MatchTier;
  itemId: string;
  giver: 0 | 1;
}

export interface SecretYesState {
  rng: number;
  settings: SecretYesSettings;
  mode: PlayMode;
  phase: Phase;
  entries: DeckEntry[];
  seatOrder: [number[], number[]];
  cursors: [number, number];
  answers: [(Choice | null)[], (Choice | null)[]];
  done: [boolean, boolean];
  matches: RevealedMatch[];
  privateCount: number;
  tonight: string[];
  gone: [boolean, boolean];
  endReason: EndReason | null;
}

export type SecretYesAction =
  | { t: 'answer'; itemId: string; choice: Choice }
  | { t: 'back' }
  | { t: 'lock' }
  | { t: 'star'; key: string }
  | { t: 'finish' };

export function parseAction(x: unknown): SecretYesAction | null {
  if (!isObj(x) || typeof x.t !== 'string') return null;
  switch (x.t) {
    case 'answer':
      if (!isStr(x.itemId, 64) || !DESIRE_BY_ID.has(x.itemId)) return null;
      if (x.choice !== 'yes' && x.choice !== 'maybe' && x.choice !== 'no') return null;
      return { t: 'answer', itemId: x.itemId, choice: x.choice };
    case 'back':
    case 'lock':
    case 'finish':
      return { t: x.t };
    case 'star':
      return isStr(x.key, 64) && x.key.length > 0 ? { t: 'star', key: x.key } : null;
    default:
      return null;
  }
}

// ---- views ------------------------------------------------------------------------------------

export interface SecretYesPub {
  phase: Phase;
  mode: PlayMode;
  total: number;
  answered: [number, number];
  done: [boolean, boolean];
  passTurn: 0 | 1 | null;
  matches: RevealedMatch[];
  privateCount: number;
  tonight: string[];
  gone: [boolean, boolean];
  endReason: EndReason | null;
}

export interface SecretYesPriv {
  index: number;
  total: number;
  itemId: string | null;
  choice: Choice | null;
  done: boolean;
}

export type SecretYesView = PartyView<SecretYesPub, SecretYesPriv>;

function answeredCount(arr: readonly (Choice | null)[]): number {
  let n = 0;
  for (const c of arr) if (c !== null) n++;
  return n;
}

function passTurnFor(s: SecretYesState): 0 | 1 | null {
  if (s.mode !== 'pass' || s.phase !== 'answer') return null;
  if (!s.done[0] && !s.gone[0]) return 0;
  if (!s.done[1] && !s.gone[1]) return 1;
  return null;
}

export function publicView(s: SecretYesState): SecretYesPub {
  return {
    phase: s.phase,
    mode: s.mode,
    total: s.entries.length,
    answered: [
      s.phase === 'answer' ? answeredCount(s.answers[0]) : s.done[0] ? s.entries.length : 0,
      s.phase === 'answer' ? answeredCount(s.answers[1]) : s.done[1] ? s.entries.length : 0,
    ],
    done: [s.done[0], s.done[1]],
    passTurn: passTurnFor(s),
    matches: s.phase === 'answer' ? [] : s.matches.map((m) => ({ ...m })),
    privateCount: s.phase === 'answer' ? 0 : s.privateCount,
    tonight: s.phase === 'answer' ? [] : [...s.tonight],
    gone: [s.gone[0], s.gone[1]],
    endReason: s.endReason,
  };
}

export function privateView(s: SecretYesState, seat: Seat): SecretYesPriv | null {
  if (s.phase !== 'answer' || (seat !== 0 && seat !== 1) || s.done[seat] || s.gone[seat]) {
    return null;
  }
  const total = s.entries.length;
  const idx = s.cursors[seat];
  if (idx >= total) {
    return { index: total, total, itemId: null, choice: null, done: false };
  }
  const entryIdx = s.seatOrder[seat][idx]!;
  const itemId = s.entries[entryIdx]!.itemIds[seat];
  const choice = s.answers[seat][entryIdx] ?? null;
  return {
    index: idx,
    total,
    itemId,
    choice,
    done: false,
  };
}

const PHASES: readonly Phase[] = ['answer', 'reveal', 'over'];
const END_REASONS: readonly EndReason[] = ['done', 'empty', 'left'];

export function parseView(x: unknown): SecretYesView | null {
  if (!isObj(x) || !isObj(x.pub)) return null;
  const p = x.pub;
  if (!PHASES.includes(p.phase as Phase)) return null;
  if (p.mode !== 'online' && p.mode !== 'pass') return null;
  if (!isInt(p.total, 0, 1000)) return null;
  if (!isIntArray(p.answered, 2, 0, p.total)) return null;
  if (!Array.isArray(p.done) || p.done.length !== 2 || !p.done.every((v) => typeof v === 'boolean')) return null;
  if (p.passTurn !== null && p.passTurn !== 0 && p.passTurn !== 1) return null;
  if (!isInt(p.privateCount, 0, p.total)) return null;
  if (!Array.isArray(p.gone) || p.gone.length !== 2 || !p.gone.every((v) => typeof v === 'boolean')) return null;
  if (!(p.endReason === null || END_REASONS.includes(p.endReason as EndReason))) return null;

  if (!Array.isArray(p.matches) || p.matches.length > p.total) return null;
  const matches: RevealedMatch[] = [];
  const matchKeys = new Set<string>();
  for (const rawM of p.matches) {
    if (!isObj(rawM)) return null;
    if (!isStr(rawM.key, 64) || rawM.key.length === 0 || matchKeys.has(rawM.key)) return null;
    if (rawM.tier !== 'yes' && rawM.tier !== 'maybe') return null;
    if (!isStr(rawM.itemId, 64) || !DESIRE_BY_ID.has(rawM.itemId)) return null;
    if (rawM.giver !== 0 && rawM.giver !== 1) return null;
    matchKeys.add(rawM.key);
    matches.push({ key: rawM.key, tier: rawM.tier, itemId: rawM.itemId, giver: rawM.giver });
  }

  if (!isStrArray(p.tonight, null, 64) || p.tonight.length > matches.length) return null;
  const tonightSeen = new Set<string>();
  for (const k of p.tonight) {
    if (!matchKeys.has(k) || tonightSeen.has(k)) return null;
    tonightSeen.add(k);
  }

  let priv: SecretYesPriv | null = null;
  if (x.priv !== null && x.priv !== undefined) {
    if (p.phase !== 'answer' || !isObj(x.priv)) return null;
    const q = x.priv;
    if (!isInt(q.index, 0, p.total)) return null;
    if (q.total !== p.total) return null;
    if (q.itemId !== null && (!isStr(q.itemId, 64) || !DESIRE_BY_ID.has(q.itemId))) return null;
    if (q.choice !== null && q.choice !== 'yes' && q.choice !== 'maybe' && q.choice !== 'no') return null;
    if (typeof q.done !== 'boolean') return null;
    if (q.index < p.total && !q.done && q.itemId === null) return null;
    priv = {
      index: q.index,
      total: q.total,
      itemId: q.itemId as string | null,
      choice: q.choice as Choice | null,
      done: q.done,
    };
  }

  return {
    pub: {
      phase: p.phase as Phase,
      mode: p.mode,
      total: p.total,
      answered: [p.answered[0]!, p.answered[1]!],
      done: [p.done[0]!, p.done[1]!],
      passTurn: p.passTurn,
      matches,
      privateCount: p.privateCount,
      tonight: [...p.tonight],
      gone: [p.gone[0]!, p.gone[1]!],
      endReason: p.endReason as EndReason | null,
    },
    priv,
  };
}

// ---- deck & matching --------------------------------------------------------------------------

/**
 * Random order for the deck. When the couple has access needs, entries written for them come up more and entries whose
 * pleasure leans on reduced-sensation areas come up less (weighted shuffle); otherwise a plain shuffle.
 */
function shuffleWeighted(pool: readonly DeckEntry[], couple: CoupleSetup, rng: ReturnType<typeof makeRng>): DeckEntry[] {
  const weights = pool.map(
    (e) => accessWeight(DESIRE_BY_ID.get(e.itemIds[0])!, couple, 0) * accessWeight(DESIRE_BY_ID.get(e.itemIds[1])!, couple, 1),
  );
  if (weights.every((w) => w === 1)) return shuffle(pool, rng);
  return pool
    .map((e, i) => ({ e, k: Math.pow(rng.next(), 1 / weights[i]!) }))
    .sort((x, y) => y.k - x.k)
    .map((x) => x.e);
}

/** Build eligible matchable entries (symmetric items + valid directional give/receive pairs). */
export function buildDeck(couple: CoupleSetup, categories: readonly DesireCategory[], count: CountOpt, rngSeed: number): { entries: DeckEntry[]; rng: number } {
  const rng = makeRng(rngSeed);
  const catSet = new Set<DesireCategory>(categories);
  const elig0 = new Set(
    eligible(DESIRES, couple, 0)
      .filter((d) => catSet.has(d.category))
      .map((d) => d.id),
  );
  const elig1 = new Set(
    eligible(DESIRES, couple, 1)
      .filter((d) => catSet.has(d.category))
      .map((d) => d.id),
  );

  const pool: DeckEntry[] = [];
  for (const item of DESIRES) {
    if (item.pairId) continue;
    if (elig0.has(item.id) && elig1.has(item.id)) {
      pool.push({
        key: item.id,
        kind: 'sym',
        category: item.category,
        heat: item.heat,
        itemIds: [item.id, item.id],
        giver: 0,
      });
    }
  }

  for (const pair of PAIRS_BY_ID.values()) {
    if (!catSet.has(pair.give.category)) continue;
    if (elig0.has(pair.give.id) && elig1.has(pair.receive.id)) {
      pool.push({
        key: `${pair.pairId}:0`,
        kind: 'dir',
        category: pair.give.category,
        heat: pair.give.heat,
        itemIds: [pair.give.id, pair.receive.id],
        giver: 0,
      });
    }
    if (elig1.has(pair.give.id) && elig0.has(pair.receive.id)) {
      pool.push({
        key: `${pair.pairId}:1`,
        kind: 'dir',
        category: pair.give.category,
        heat: pair.give.heat,
        itemIds: [pair.receive.id, pair.give.id],
        giver: 1,
      });
    }
  }

  const shuffled = shuffleWeighted(pool, couple, rng);
  const entries = count === 'all' ? shuffled : shuffled.slice(0, count);
  return { entries, rng: rng.state() };
}

function computeReveal(entries: readonly DeckEntry[], answers: readonly [(Choice | null)[], (Choice | null)[]]): { matches: RevealedMatch[]; privateCount: number } {
  const yesList: RevealedMatch[] = [];
  const maybeList: RevealedMatch[] = [];
  let privateCount = 0;

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i]!;
    const a0 = answers[0][i];
    const a1 = answers[1][i];
    const itemId = entry.kind === 'sym' ? entry.itemIds[0] : entry.itemIds[entry.giver];

    if (a0 === 'yes' && a1 === 'yes') {
      yesList.push({ key: entry.key, tier: 'yes', itemId, giver: entry.giver });
    } else if ((a0 === 'yes' && a1 === 'maybe') || (a0 === 'maybe' && a1 === 'yes')) {
      maybeList.push({ key: entry.key, tier: 'maybe', itemId, giver: entry.giver });
    } else {
      privateCount++;
    }
  }

  return { matches: [...yesList, ...maybeList], privateCount };
}

// ---- engine -----------------------------------------------------------------------------------

export function init(_players: PlayerInfo[], rawSettings: SecretYesSettings, seed: number, _now: number, mode: PlayMode = 'online'): SecretYesState {
  const settings = parseSettings(rawSettings);
  const built = buildDeck(settings.couple, settings.categories, settings.count, seed);
  const rng = makeRng(built.rng);
  const total = built.entries.length;
  const indices = Array.from({ length: total }, (_, i) => i);
  const order0 = shuffle(indices, rng);
  const order1 = shuffle(indices, rng);

  if (total === 0) {
    return {
      rng: rng.state(),
      settings,
      mode,
      phase: 'over',
      entries: [],
      seatOrder: [[], []],
      cursors: [0, 0],
      answers: [[], []],
      done: [true, true],
      matches: [],
      privateCount: 0,
      tonight: [],
      gone: [false, false],
      endReason: 'empty',
    };
  }

  return {
    rng: rng.state(),
    settings,
    mode,
    phase: 'answer',
    entries: built.entries,
    seatOrder: [order0, order1],
    cursors: [0, 0],
    answers: [Array(total).fill(null), Array(total).fill(null)],
    done: [false, false],
    matches: [],
    privateCount: 0,
    tonight: [],
    gone: [false, false],
    endReason: null,
  };
}

export function apply(s: SecretYesState, seat: Seat, a: SecretYesAction, _now: number): SecretYesState | null {
  if ((seat !== 0 && seat !== 1) || s.gone[seat] || s.phase === 'over') return null;

  if (s.phase === 'answer') {
    const pt = passTurnFor(s);
    if (s.mode === 'pass' && seat !== pt) return null;
    if (s.done[seat]) return null;

    switch (a.t) {
      case 'answer': {
        const idx = s.cursors[seat];
        if (idx >= s.entries.length) return null;
        const entryIdx = s.seatOrder[seat][idx]!;
        const expectedId = s.entries[entryIdx]!.itemIds[seat];
        if (a.itemId !== expectedId) return null;

        const nextSeatAnswers = s.answers[seat].slice();
        nextSeatAnswers[entryIdx] = a.choice;
        const answers: [(Choice | null)[], (Choice | null)[]] =
          seat === 0 ? [nextSeatAnswers, s.answers[1]] : [s.answers[0], nextSeatAnswers];
        const cursors: [number, number] = [s.cursors[0], s.cursors[1]];
        cursors[seat] = idx + 1;
        return { ...s, answers, cursors };
      }

      case 'back': {
        if (s.cursors[seat] <= 0) return null;
        const cursors: [number, number] = [s.cursors[0], s.cursors[1]];
        cursors[seat] = s.cursors[seat] - 1;
        return { ...s, cursors };
      }

      case 'lock': {
        if (s.answers[seat].some((c) => c === null)) return null;
        const done: [boolean, boolean] = [s.done[0], s.done[1]];
        done[seat] = true;
        if (done[0] && done[1]) {
          const { matches, privateCount } = computeReveal(s.entries, s.answers);
          return {
            ...s,
            done,
            phase: 'reveal',
            matches,
            privateCount,
            // Purge individual answers once reveal is computed.
            answers: [[], []],
          };
        }
        return { ...s, done };
      }

      default:
        return null;
    }
  }

  // s.phase === 'reveal'
  switch (a.t) {
    case 'star': {
      if (!s.matches.some((m) => m.key === a.key)) return null;
      const exists = s.tonight.includes(a.key);
      const tonight = exists ? s.tonight.filter((k) => k !== a.key) : [...s.tonight, a.key];
      return { ...s, tonight };
    }
    case 'finish': {
      return { ...s, phase: 'over', endReason: 'done' };
    }
    default:
      return null;
  }
}

export function leave(s: SecretYesState, seat: Seat, _now: number): SecretYesState | null {
  if ((seat !== 0 && seat !== 1) || s.gone[seat]) return null;
  const gone: [boolean, boolean] = [s.gone[0], s.gone[1]];
  gone[seat] = true;
  if (s.phase === 'over') return { ...s, gone };
  if (s.phase === 'answer') {
    // Do not reveal partial/unfinished answers if someone disconnects.
    return {
      ...s,
      gone,
      phase: 'over',
      matches: [],
      privateCount: 0,
      tonight: [],
      answers: [[], []],
      endReason: 'left',
    };
  }
  return { ...s, gone, phase: 'over', endReason: 'left' };
}

export function summary(p: SecretYesPub): ViewSummary {
  const live = [0, 1].filter((i) => !p.gone[i]);

  if (p.phase === 'over') {
    let text: string;
    if (p.endReason === 'empty') {
      text = 'No eligible items matched these filters.';
    } else if (p.endReason === 'left' && (!p.done[0] || !p.done[1])) {
      text = 'Ended early: every answer stayed sealed.';
    } else {
      const m = p.matches.length;
      const t = p.tonight.length;
      text = `${m} match${m === 1 ? '' : 'es'}${t > 0 ? ` · ${t} on Tonight's shortlist` : ''} · ${p.privateCount} stayed sealed`;
    }
    const outcome: Outcome = { winners: live, text };
    return { toAct: [], passTo: null, status: 'Done', outcome };
  }

  if (p.phase === 'reveal') {
    const m = p.matches.length;
    // Starring and Finish are housekeeping either partner may do: no "Your turn" banner.
    return {
      toAct: live,
      passTo: null,
      quiet: true,
      status: m === 0 ? 'No matches this time' : `${m} envelope${m === 1 ? '' : 's'} opened · star tonight's`,
      outcome: null,
    };
  }

  // phase === 'answer'
  const scores = [`${p.answered[0]}/${p.total}`, `${p.answered[1]}/${p.total}`];
  if (p.mode === 'pass') {
    const pt = p.passTurn;
    return {
      toAct: pt !== null ? [pt] : [],
      passTo: pt,
      lingerMs: LINGER_MS,
      scores,
      status: `Answering privately · ${p.answered[pt ?? 0]} of ${p.total}`,
      outcome: null,
    };
  }

  // Online: both partners answer at their own pace, so when one locks in the other must not get a "Your turn!" banner
  // in the middle of their notes.
  const toAct = live.filter((s) => !p.done[s]);
  return {
    toAct,
    passTo: null,
    quiet: true,
    scores,
    status: 'Answer privately on your phone',
    outcome: null,
  };
}

export const engine: GameEngine<SecretYesState, SecretYesAction, SecretYesPub, SecretYesPriv, SecretYesSettings> = {
  init,
  parseAction,
  apply,
  publicView,
  privateView,
  parseView,
  summary,
  leave,
};
