import { accessWeight, cardSecs, dirAllowed, eligible, fill, pickCard } from '../../couple/content';
import type { CoupleSetup, Heat } from '../../couple/setup';
import type { Rng } from '../types';
import { ACTION_FACES, TIME_FACES, WHERE_FACES, type ActionFace, type TimeFace, type WhereFace } from './dice-data';

export { ACTION_FACES, ACTION_BY_ID, TIME_FACES, TIME_BY_ID, WHERE_FACES, WHERE_BY_ID, type ActionFace, type TimeFace, type WhereFace, type WhereZone } from './dice-data';

// ============================================================================
// COMBO VALIDATION & SENTENCE FORMATTING
// ============================================================================

/** Validate that a (Action, Where, Time) combination is physically sensible and respects all couple limits/mode. */
export function isValidCombo(
  action: ActionFace,
  where: WhereFace,
  time: TimeFace,
  couple: CoupleSetup,
  actor: 0 | 1,
): boolean {
  if (eligible([action], couple, actor).length === 0) return false;
  if (eligible([where], couple, actor).length === 0) return false;
  if (eligible([time], couple, actor).length === 0) return false;

  if (!action.zones.includes(where.zone)) return false;
  if (action.needsLickable && !where.lickable) return false;
  if (action.needsSuckable && !where.suckable) return false;
  if (action.needsMassageable && !where.massageable) return false;
  if (action.needsSpankable && !where.spankable) return false;

  if (action.maxSecs !== undefined && time.secs > action.maxSecs) return false;
  if (action.minSecs !== undefined && time.secs < action.minSecs) return false;

  // Cross-die limit: oral limit blocks mouth/tongue actions below the waist (including feet & intimate parts).
  if (action.mouth && where.belowWaist && (couple.limits.includes('oral') || !dirAllowed('oral', 'ab', couple.partners[actor], couple.partners[actor === 0 ? 1 : 0]))) return false;

  // Note: apart bare-touch uses "your bare {where}", avoid doubling "bare" or awkwardness if needed — all apart zones are natural.
  return true;
}

/**
 * Weighted where-face draw. A where face's `needs.b` describes whoever receives the touch, so when apart the
 * actor touches themself and that need is read for the actor instead.
 */
function pickWhere(rng: Rng, wheres: readonly WhereFace[], couple: CoupleSetup, actor: 0 | 1): WhereFace {
  const ws = wheres.map((f) => {
    const needs = couple.apart && f.needs?.b ? { a: f.needs.b } : f.needs;
    return accessWeight({ needs, forAccess: f.forAccess }, couple, actor);
  });
  let r = rng.next() * ws.reduce((x, y) => x + y, 0);
  for (let i = 0; i < wheres.length; i++) {
    r -= ws[i]!;
    if (r < 0) return wheres[i]!;
  }
  return wheres[wheres.length - 1]!;
}

export interface DiceRollResult {
  action: ActionFace;
  where: WhereFace;
  time: TimeFace;
  heat: Heat;
}

/**
 * Deterministically roll the 3 dice for `actor` at `targetHeat`, rerolling invalid combinations.
 * Falls back cleanly across heats <= couple.heat if targetHeat has no valid combos under tight limits.
 */
export function rollDice(
  rng: Rng,
  couple: CoupleSetup,
  actor: 0 | 1,
  targetHeat: Heat,
  recentCombos: readonly string[] = [],
): DiceRollResult | null {
  const recent = new Set(recentCombos);
  const weighting = { couple, actor };

  // Build search heat windows: prefer items <= targetHeat (with bias toward targetHeat), then allow up to couple.heat.
  const heatOrder: Heat[] = [targetHeat];
  for (let h = targetHeat + 1; h <= couple.heat; h++) heatOrder.push(h as Heat);
  for (let h = targetHeat - 1; h >= 1; h--) heatOrder.push(h as Heat);

  // First try within targetHeat (plus lower heats if needed to fill pools), preferring fresh combos.
  const tryAtMaxHeat = (maxH: Heat, minActionHeat: Heat, minTimeHeat: Heat): DiceRollResult | null => {
    const actions = eligible(ACTION_FACES, couple, actor, { heat: maxH, minHeat: minActionHeat });
    const wheres = eligible(WHERE_FACES, couple, actor, { heat: maxH });
    const times = eligible(TIME_FACES, couple, actor, { heat: maxH, minHeat: minTimeHeat });
    if (actions.length === 0 || wheres.length === 0 || times.length === 0) return null;

    // 1) Fast deterministic reroll loop
    for (let attempt = 0; attempt < 48; attempt++) {
      const act = pickCard(rng, actions, [], weighting)!;
      const wh = pickWhere(rng, wheres, couple, actor);
      const tm = pickCard(rng, times, [], weighting)!;
      if (!isValidCombo(act, wh, tm, couple, actor)) continue;
      if (attempt < 36 && recent.has(`${act.id}|${wh.id}`)) continue;
      const heat = Math.max(act.heat, wh.heat, tm.heat) as Heat;
      return { action: act, where: wh, time: tm, heat };
    }

    // 2) Exact enumeration fallback so tight limit sets still resolve deterministically
    const fresh: DiceRollResult[] = [];
    const anyValid: DiceRollResult[] = [];
    for (const act of actions) {
      for (const wh of wheres) {
        for (const tm of times) {
          if (!isValidCombo(act, wh, tm, couple, actor)) continue;
          const res: DiceRollResult = {
            action: act,
            where: wh,
            time: tm,
            heat: Math.max(act.heat, wh.heat, tm.heat) as Heat,
          };
          anyValid.push(res);
          if (!recent.has(`${act.id}|${wh.id}`)) fresh.push(res);
        }
      }
    }
    const pool = fresh.length > 0 ? fresh : anyValid;
    if (pool.length === 0) return null;
    return pool[rng.int(pool.length)]!;
  };

  // Longer times at higher heat: at heat 3 prefer >=20s/30s, at heat 4 prefer >=45s when available.
  const minTimeHeat: Heat = targetHeat >= 4 ? 2 : 1;
  const minActHeat: Heat = targetHeat >= 3 ? 2 : 1;

  // Attempt 1: targetHeat window with heat-appropriate actions & longer times
  const first = tryAtMaxHeat(targetHeat, minActHeat, minTimeHeat);
  if (first) return first;

  // Attempt 2: full [1..targetHeat]
  const second = tryAtMaxHeat(targetHeat, 1, 1);
  if (second) return second;

  // Attempt 3: expand up to couple.heat
  for (const h of heatOrder) {
    const res = tryAtMaxHeat(h, 1, 1);
    if (res) return res;
  }

  return null;
}

/** Format the final readable instruction sentence for a rolled (Action, Where, Time) combo. */
export function formatDiceSentence(
  action: ActionFace,
  where: WhereFace,
  time: TimeFace,
  couple: CoupleSetup,
  actor: 0 | 1,
): string {
  const wherePhrase = couple.apart ? where.phraseApart : where.phraseTogether;
  const raw = action.template.replace('{where}', wherePhrase).replace('{secs}', String(cardSecs(time.secs, couple)));
  return fill(raw, couple, actor);
}
