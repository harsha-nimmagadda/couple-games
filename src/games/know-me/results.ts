/** Results: the final podium (a real contest), each partner's bulbs, and the forfeits owed tonight. */
import { fill } from '../../couple/content';
import { DEFAULT_COUPLE, type CoupleSetup } from '../../couple/setup';
import { h } from '../../ui/dom';
import type { ResultsCtx } from '../types';
import { bestStreak, bulbTally } from './art';
import type { KnowMePub } from './engine';
import { FORFEIT_BY_ID } from './forfeits';

/**
 * The results dialog gets the final public view but not the match settings, so the play screen remembers the couple
 * (names, pronouns, words) here for filling the forfeit text.
 */
let matchCouple: CoupleSetup | null = null;
export function rememberCouple(c: CoupleSetup): void {
  matchCouple = c;
}

/** "Alex wins 7–5" or "A tie, 5–5". */
export function resultsTitle(rc: ResultsCtx<KnowMePub>): string {
  const p = rc.pub;
  const name = (s: number) => rc.players[s]?.name ?? (matchCouple ?? DEFAULT_COUPLE).partners[s === 1 ? 1 : 0].name;
  if (p.scores[0] === p.scores[1]) return `A tie, ${p.scores[0]}–${p.scores[1]}`;
  const w = p.scores[0] > p.scores[1] ? 0 : 1;
  return `${name(w)} wins ${p.scores[w]}–${p.scores[w === 0 ? 1 : 0]}`;
}

const STATUS = { done: 'Paid ✓', skip: 'Passed', owed: 'Still owed' } as const;

export function renderResults(rc: ResultsCtx<KnowMePub>): HTMLElement {
  const p = rc.pub;
  const couple = matchCouple ?? DEFAULT_COUPLE;
  const name = (s: 0 | 1) => rc.players[s]?.name ?? couple.partners[s].name;
  const tie = p.scores[0] === p.scores[1];
  const winner: 0 | 1 | null = tie ? null : p.scores[0] > p.scores[1] ? 0 : 1;

  const podium = (s: 0 | 1) => {
    const guesses = p.tally[s].length;
    const streak = bestStreak(p.tally[s]);
    const won = winner === s;
    const place = tie ? 'Tied' : won ? 'Winner' : 'Runner-up';
    return h(
      'section',
      { class: `km-res-pod s${s}${won ? ' won' : ''}${tie ? ' tie' : ''}` },
      h('span', { class: 'km-res-place', text: won ? `★ ${place}` : place }),
      h('div', { class: 'km-res-block' }, h('span', { class: 'km-res-name', text: name(s) }), h('span', { class: 'km-res-score', text: String(p.scores[s]) })),
      bulbTally(p.tally[s], 24, 'km-res-bulbs'),
      h(
        'ul',
        { class: 'km-res-facts' },
        h('li', { text: guesses ? `${p.scores[s]} of ${guesses} guessed right` : 'No guesses' }),
        streak > 1 ? h('li', { text: `Best streak: ${streak} in a row` }) : null,
      ),
    );
  };

  const items = p.forfeitLog.map((e) => {
    const raw = e.id ? FORFEIT_BY_ID.get(e.id) : undefined;
    return h(
      'li',
      { class: `km-res-ff ${e.o}` },
      h('span', { class: 'km-res-ff-who', text: name(e.t) }),
      h('span', { class: 'km-res-ff-text', text: raw ? fill(raw.text, couple, e.t) : 'Not drawn yet: your partner picks one.' }),
      h('span', { class: 'km-res-ff-status', text: STATUS[e.o] }),
    );
  });
  const owedBy = ([0, 1] as const).filter((s) => p.forfeitLog.some((e) => e.t === s && e.o === 'owed'));
  const forfeits = h(
    'section',
    { class: 'km-res-forfeits' },
    h('h4', { text: 'Forfeits owed' }),
    items.length
      ? h('ul', {}, ...items)
      : h('p', { class: 'km-res-none', text: p.misses[0] + p.misses[1] === 0 ? 'Not a single miss tonight: no forfeits!' : 'No forfeits drawn tonight.' }),
    owedBy.length ? h('p', { class: 'km-res-owe', text: `${owedBy.map(name).join(' and ')} still ${owedBy.length > 1 ? 'owe' : 'owes'} one. Collect it whenever you like.` }) : null,
  );

  const why =
    p.endReason === 'empty' ? 'The deck ran out of questions for your settings.' : p.endReason === 'left' ? 'A partner left the game.' : null;

  return h(
    'div',
    { class: 'km-results' },
    h('p', { class: 'km-res-kicker', text: 'Quiz Night · final scores' }),
    h('div', { class: 'km-res-stage' }, podium(0), podium(1)),
    forfeits,
    why ? h('p', { class: 'km-res-why', text: why }) : null,
  );
}
