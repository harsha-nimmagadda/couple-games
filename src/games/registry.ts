/**
 * Auto-discovers every game. Shelf data (src/games/<id>/meta.ts) is bundled up front; the full game
 * (src/games/<id>/index.ts: engine, UI, cards) is a separate chunk loaded on demand with loadGame(), so a phone only
 * downloads the game being played, and each game can later ship as its own app.
 */
import type { GameDef, GameMeta } from './types';

const metas = import.meta.glob<{ meta: GameMeta }>('./*/meta.ts', { eager: true });
const loaders = import.meta.glob<{ default: GameDef }>('./*/index.ts');

export const GAMES: GameMeta[] = Object.values(metas)
  .map((m) => m.meta)
  .filter((g): g is GameMeta => !!g && typeof g.id === 'string')
  .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));

const loaded = new Map<string, GameDef>();
const pending = new Map<string, Promise<GameDef | undefined>>();

/** Shelf data for a game id, or undefined if this version does not have it. */
export function getMeta(id: string): GameMeta | undefined {
  return GAMES.find((g) => g.id === id);
}

/** The full game if it has been loaded (see loadGame). */
export function getGame(id: string): GameDef | undefined {
  return loaded.get(id);
}

/** Load (once) and return the full game. */
export function loadGame(id: string): Promise<GameDef | undefined> {
  const have = loaded.get(id);
  if (have) return Promise.resolve(have);
  let p = pending.get(id);
  if (!p) {
    const load = loaders[`./${id}/index.ts`];
    p = load
      ? load().then((m) => {
          loaded.set(id, m.default);
          return m.default;
        })
      : Promise.resolve(undefined);
    p.catch(() => pending.delete(id));
    pending.set(id, p);
  }
  return p;
}
