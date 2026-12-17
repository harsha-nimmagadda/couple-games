import { cardSecs, eligible, pickCard } from '../../couple/content';
import type { CoupleSetup, Heat } from '../../couple/setup';
import { shuffle } from '../rng';
import type { Rng } from '../types';
import { WHEEL_CARDS, type WheelCard } from './wheel-data';

export { WHEEL_1, WHEEL_2, WHEEL_3, WHEEL_4, WHEEL_ACCESS, WHEEL_CARDS, WHEEL_BY_ID, type WheelCard } from './wheel-data';

export const WHEEL_SIZE = 12;

/** Timer length for a wheel card, shortened for low stamina. */
export const wheelSecs = (card: WheelCard, couple: CoupleSetup): number | null => (card.secs ? cardSecs(card.secs, couple) : null);

/** Card text with its own timer length restated for low-stamina couples (other numbers stay as written). */
export function wheelText(card: WheelCard, couple: CoupleSetup): string {
  const secs = wheelSecs(card, couple);
  if (!card.secs || secs === card.secs) return card.text;
  return card.text.replace(/\b(\d+)( full)? seconds/g, (m, n: string, full: string | undefined) => (Number(n) === card.secs ? `${secs}${full ?? ''} seconds` : m));
}

/** Weighted random ordering (access weighting: lower-body-feeling cards later, cards written for you earlier). */
function weightedOrder(rng: Rng, pool: readonly WheelCard[], couple: CoupleSetup, actor: 0 | 1): WheelCard[] {
  const left = [...pool];
  const out: WheelCard[] = [];
  while (left.length) {
    const c = pickCard(rng, left, [], { couple, actor })!;
    out.push(c);
    left.splice(left.indexOf(c), 1);
  }
  return out;
}

/**
 * Deterministically select 12 eligible wedges for the wheel at `targetHeat` (expanding across heats <= couple.heat
 * and repeating only if < 12 unique eligible cards exist under tight limits).
 */
export function buildWheelWedges(
  rng: Rng,
  couple: CoupleSetup,
  actor: 0 | 1,
  targetHeat: Heat,
  usedIds: readonly string[],
): WheelCard[] {
  const picked: WheelCard[] = [];
  const pickedIds = new Set<string>();
  const used = new Set(usedIds);

  // Prefer cards at targetHeat first, then step down to 1, then step up to couple.heat.
  const heatOrder: Heat[] = [targetHeat];
  for (let h = targetHeat - 1; h >= 1; h--) heatOrder.push(h as Heat);
  for (let h = targetHeat + 1; h <= couple.heat; h++) heatOrder.push(h as Heat);

  // Pass 1: fresh cards (not recently used)
  for (const h of heatOrder) {
    if (picked.length >= WHEEL_SIZE) break;
    const pool = weightedOrder(rng, eligible(WHEEL_CARDS, couple, actor, { heat: h, minHeat: h }), couple, actor);
    for (const c of pool) {
      if (picked.length >= WHEEL_SIZE) break;
      if (!used.has(c.id) && !pickedIds.has(c.id)) {
        picked.push(c);
        pickedIds.add(c.id);
      }
    }
  }

  // Pass 2: allow previously used cards if needed to reach 12 unique wedges
  for (const h of heatOrder) {
    if (picked.length >= WHEEL_SIZE) break;
    const pool = weightedOrder(rng, eligible(WHEEL_CARDS, couple, actor, { heat: h, minHeat: h }), couple, actor);
    for (const c of pool) {
      if (picked.length >= WHEEL_SIZE) break;
      if (!pickedIds.has(c.id)) {
        picked.push(c);
        pickedIds.add(c.id);
      }
    }
  }

  // Pass 3: extreme-limit fallback (duplicate from all eligible cards <= couple.heat if < 12 exist)
  if (picked.length > 0 && picked.length < WHEEL_SIZE) {
    const allElig = eligible(WHEEL_CARDS, couple, actor);
    while (picked.length < WHEEL_SIZE) {
      const next = pickCard(rng, allElig, [], { couple, actor }) ?? picked[picked.length % picked.length]!;
      picked.push(next);
    }
  }

  return shuffle(picked, rng);
}
