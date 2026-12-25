/** "Your journal tonight": the pages you kept, tucked into a keepsake journal with a sage ribbon. */
import { fill } from '../../couple/content';
import { DEFAULT_COUPLE, type CoupleSetup } from '../../couple/setup';
import { h } from '../../ui/dom';
import type { ResultsCtx } from '../types';
import { deckIconSvg, ribbonSvg } from './art';
import { ARC_LABEL, CARD_BY_ID, DECK_BY_ID, type ArcStage, type DeckId } from './decks';
import type { CloserPub } from './engine';

/**
 * The results dialog gets the final public view but not the match settings, so the play screen remembers the couple
 * (names, pronouns, words) here for filling the kept pages.
 */
let matchCouple: CoupleSetup | null = null;
export function rememberCouple(c: CoupleSetup): void {
  matchCouple = c;
}

export interface SavedPage {
  id: string;
  deck: DeckId;
  arc: ArcStage;
  /** The seat whose turn it was when the page was kept: the text is filled for them. */
  seat: 0 | 1;
  text: string;
}

/** The kept pages of this session, each filled for the partner who saw it (not always seat 0). */
export function savedPages(pub: Pick<CloserPub, 'savedIds' | 'savedBy'>, couple: CoupleSetup): SavedPage[] {
  const out: SavedPage[] = [];
  pub.savedIds.forEach((id, i) => {
    const raw = CARD_BY_ID.get(id);
    if (!raw) return;
    const seat = pub.savedBy[i] === 1 ? 1 : 0;
    out.push({ id, deck: raw.deck, arc: raw.arc, seat, text: fill(raw.text, couple, seat) });
  });
  return out;
}

/** One kept page as a small ruled journal page (used by the results dialog and the end screen). */
export function pageItem(p: { deck: DeckId; arc?: ArcStage; text: string; who?: string }, extra?: HTMLElement | null): HTMLElement {
  const icon = h('span', { class: 'cl-kept-ico', attrs: { title: DECK_BY_ID.get(p.deck)?.name ?? '' } });
  icon.innerHTML = deckIconSvg(p.deck);
  const meta = [p.arc ? ARC_LABEL[p.arc] : DECK_BY_ID.get(p.deck)?.name ?? '', p.who].filter(Boolean).join(' · ');
  return h(
    'li',
    { class: 'cl-kept' },
    h('div', { class: 'cl-kept-meta' }, icon, h('span', { text: meta })),
    h('p', { class: 'cl-kept-text', text: p.text }),
    extra ?? null,
  );
}

export function renderResults(rc: ResultsCtx<CloserPub>): HTMLElement {
  const p = rc.pub;
  const couple = matchCouple ?? DEFAULT_COUPLE;
  const name = (s: 0 | 1) => rc.players[s]?.name ?? couple.partners[s].name;
  const pages = savedPages(p, couple);

  const stats = [`${p.completedCount} page${p.completedCount === 1 ? '' : 's'} shared`, `${pages.length} kept`];
  if (p.skippedCount > 0) stats.push(`${p.skippedCount} skipped`);

  const why =
    p.endReason === 'ended'
      ? 'You closed the journal early.'
      : p.endReason === 'empty'
        ? 'No pages matched your decks and limits. Try more decks, or check Us.'
        : p.endReason === 'left'
          ? 'A partner left the game.'
          : p.eyeContactFinale
            ? 'You ended with four quiet minutes of eye contact.'
            : null;

  const journal = h('div', { class: 'cl-journal' });
  journal.insertAdjacentHTML('afterbegin', ribbonSvg('cl-ribbon cl-journal-ribbon'));
  journal.append(
    pages.length > 0
      ? h('ol', { class: 'cl-kept-list' }, ...pages.map((pg) => pageItem({ ...pg, who: `${name(pg.seat)}'s turn` })))
      : h('p', { class: 'cl-journal-empty', text: 'No pages kept tonight. Tap ♥ Keep on a question next time to tuck it in here.' }),
  );

  return h(
    'div',
    { class: 'cl-results' },
    h('p', { class: 'cl-res-title', text: 'Your journal tonight' }),
    h('p', { class: 'cl-res-stats', text: stats.join(' · ') }),
    journal,
    why ? h('p', { class: 'cl-res-why', text: why }) : null,
  );
}
