import { it } from 'vitest';
import { DEFAULT_COUPLE, eligible } from '../src/couple';
import { DECKS, REWARD_CARDS } from '../src/games/slow-burn/cards';
it('count', () => {
  const out: string[] = [];
  const all: Record<string, readonly any[]> = { ...DECKS, reward: REWARD_CARDS };
  for (const [k, d] of Object.entries(all)) {
    const row: string[] = [];
    for (const apart of [false, true]) for (const h of [1,2,3,4] as const) {
      const n = eligible(d, { ...DEFAULT_COUPLE, apart, heat: h }, 0, { minHeat: h }).length;
      row.push(n + '');
    }
    out.push(k + ' T:' + row.slice(0,4).join('/') + ' A:' + row.slice(4).join('/'));
  }
  console.log(out.join('\n'));
});
