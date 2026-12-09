import { isObj } from '../util';
import { readStore, writeStore } from '../../ui/storage';

export type MatchTier = 'yes' | 'maybe';

export const SECRET_YES_STORAGE_KEY = 'ju.secretyes.v1';

export interface SavedOverlaps {
  matches: Record<string, MatchTier>;
  savedAt: number;
}

export function loadSavedOverlaps(): SavedOverlaps | null {
  const raw = readStore(SECRET_YES_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isObj(parsed) || !isObj(parsed.matches)) return null;
    const matches: Record<string, MatchTier> = {};
    for (const [k, v] of Object.entries(parsed.matches)) {
      if (k.length > 0 && k.length <= 64 && (v === 'yes' || v === 'maybe')) {
        matches[k] = v;
      }
    }
    const savedAt = typeof parsed.savedAt === 'number' && Number.isFinite(parsed.savedAt) ? parsed.savedAt : 0;
    return { matches, savedAt };
  } catch {
    return null;
  }
}

export function saveOverlaps(overlaps: readonly { key: string; tier: MatchTier }[], now = Date.now()): SavedOverlaps {
  const prev = loadSavedOverlaps();
  const merged: Record<string, MatchTier> = prev ? { ...prev.matches } : {};
  for (const m of overlaps) {
    if (m.tier === 'yes' || m.tier === 'maybe') {
      // Never downgrade a previously saved 'yes' to 'maybe'.
      if (merged[m.key] !== 'yes') merged[m.key] = m.tier;
    }
  }
  const next: SavedOverlaps = { matches: merged, savedAt: now };
  writeStore(SECRET_YES_STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function clearSavedOverlaps(): void {
  try {
    localStorage.removeItem(SECRET_YES_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

/** Returns keys of matches that are brand new (or upgraded from maybe -> yes) compared to `prev`. */
export function findNewMatches(current: readonly { key: string; tier: MatchTier }[], prev: SavedOverlaps | null): Set<string> {
  const out = new Set<string>();
  if (!prev) return out;
  for (const m of current) {
    const oldTier = prev.matches[m.key];
    if (!oldTier || (oldTier === 'maybe' && m.tier === 'yes')) {
      out.add(m.key);
    }
  }
  return out;
}
