import { readStore, writeStore } from '../../ui/storage';
import { isObj, isStr } from '../util';
import { CARD_BY_ID, DECK_BY_ID, type DeckId } from './decks';

export const SAVED_STORAGE_KEY = 'ju.closer.v1';
const MAX_SAVED = 200;

export interface SavedCardEntry {
  id: string;
  deck: DeckId;
  text: string;
}

export function parseSavedCards(raw: string | null): SavedCardEntry[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const out: SavedCardEntry[] = [];
    for (const item of parsed) {
      if (!isObj(item) || !isStr(item.id, 64) || !isStr(item.text, 500)) continue;
      const card = CARD_BY_ID.get(item.id);
      if (!card) continue;
      if (seen.has(item.id)) continue;
      const deck = typeof item.deck === 'string' && DECK_BY_ID.has(item.deck as DeckId) ? (item.deck as DeckId) : card.deck;
      seen.add(item.id);
      out.push({ id: item.id, deck, text: item.text });
      if (out.length >= MAX_SAVED) break;
    }
    return out;
  } catch {
    return [];
  }
}

export function loadSavedCards(): SavedCardEntry[] {
  return parseSavedCards(readStore(SAVED_STORAGE_KEY));
}

function writeSavedCards(list: SavedCardEntry[]): SavedCardEntry[] {
  const capped = list.slice(0, MAX_SAVED);
  writeStore(SAVED_STORAGE_KEY, JSON.stringify(capped));
  return capped;
}

export function saveCardLocally(entry: SavedCardEntry): SavedCardEntry[] {
  const card = CARD_BY_ID.get(entry.id);
  if (!card) return loadSavedCards();
  const rest = loadSavedCards().filter((e) => e.id !== entry.id);
  return writeSavedCards([{ id: entry.id, deck: card.deck, text: entry.text.slice(0, 500) }, ...rest]);
}

export function removeSavedCard(id: string): SavedCardEntry[] {
  const next = loadSavedCards().filter((e) => e.id !== id);
  return writeSavedCards(next);
}

export function clearSavedCards(): void {
  writeStore(SAVED_STORAGE_KEY, '[]');
}
