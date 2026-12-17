import {
  ACCESS_CARDS,
  applyNeeds,
  FOREPLAY,
  FOREPLAY_MORE,
  KINKY,
  KINKY_MORE,
  LOCATIONS,
  LOCATIONS_MORE,
  ORAL,
  ORAL_MORE,
  POSITIONS,
  POSITIONS_MORE,
  POWER,
  POWER_MORE,
  ROLEPLAY,
  ROLEPLAY_MORE,
  ROMANCE,
  ROMANCE_MORE,
  SENSUAL,
  SENSUAL_MORE,
  TALK,
  TALK_MORE,
  TOYS,
  TOYS_MORE,
  type DesireItem,
} from './desires-data';

export { CATEGORIES, CATEGORY_MAP, type CategoryMeta, type DesireCategory, type DesireItem, type DesireRole } from './desires-data';

export const DESIRES: readonly DesireItem[] = applyNeeds([
  ...ROMANCE,
  ...ROMANCE_MORE,
  ...SENSUAL,
  ...SENSUAL_MORE,
  ...FOREPLAY,
  ...FOREPLAY_MORE,
  ...ORAL,
  ...ORAL_MORE,
  ...POSITIONS,
  ...POSITIONS_MORE,
  ...TOYS,
  ...TOYS_MORE,
  ...POWER,
  ...POWER_MORE,
  ...ROLEPLAY,
  ...ROLEPLAY_MORE,
  ...LOCATIONS,
  ...LOCATIONS_MORE,
  ...TALK,
  ...TALK_MORE,
  ...KINKY,
  ...KINKY_MORE,
  ...ACCESS_CARDS,
]);

export const DESIRE_BY_ID: ReadonlyMap<string, DesireItem> = new Map(DESIRES.map((d) => [d.id, d]));

export interface DesirePair {
  pairId: string;
  give: DesireItem;
  receive: DesireItem;
}

export const PAIRS_BY_ID: ReadonlyMap<string, DesirePair> = (() => {
  const map = new Map<string, Partial<DesirePair>>();
  for (const item of DESIRES) {
    if (!item.pairId) continue;
    const entry = map.get(item.pairId) ?? { pairId: item.pairId };
    if (item.role === 'give') entry.give = item;
    else if (item.role === 'receive') entry.receive = item;
    map.set(item.pairId, entry);
  }
  const out = new Map<string, DesirePair>();
  for (const [k, v] of map) {
    if (v.give && v.receive) out.set(k, v as DesirePair);
  }
  return out;
})();
