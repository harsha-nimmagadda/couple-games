import { describe, expect, it } from 'vitest';
import { DIR_TAGS } from '../src/couple/setup';

/** Every content item anywhere that carries a give/receive act must say which way it goes. */
const mods = import.meta.glob('../src/games/*/{cards,dice,wheel,desires,questions,forfeits,decks,reels,datenight}.ts', { eager: true });

function* items(x: unknown, seen = new Set<unknown>()): Generator<Record<string, unknown>> {
  if (!x || typeof x !== 'object' || seen.has(x)) return;
  seen.add(x);
  if (Array.isArray(x)) for (const v of x) yield* items(v, seen);
  else if (x instanceof Map) for (const v of x.values()) yield* items(v, seen);
  else {
    const o = x as Record<string, unknown>;
    if (typeof o.id === 'string' && Array.isArray(o.tags)) yield o;
    else for (const v of Object.values(o)) yield* items(v, seen);
  }
}

describe('give/receive coverage across all games', () => {
  it('every item with a directional tag has an explicit dir for it', () => {
    const missing: string[] = [];
    let n = 0;
    for (const [file, mod] of Object.entries(mods)) {
      for (const it of items(mod)) {
        for (const t of it.tags as string[]) {
          if (!(DIR_TAGS as readonly string[]).includes(t)) continue;
          n++;
          const d = (it.dir as Record<string, string> | undefined)?.[t];
          if (!['ab', 'ba', 'mutual', 'talk'].includes(d ?? '')) missing.push(`${file.split('/games/')[1]} ${it.id} ${t}`);
        }
      }
    }
    expect(n).toBeGreaterThan(900);
    expect(missing).toEqual([]);
  });
});
