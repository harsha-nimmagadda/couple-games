/** "Tonight": the night's best cards as a little spread on velvet, the tallies, and favours as brass tickets. */
import { fill } from '../../couple/content';
import { DEFAULT_COUPLE, HEATS, type CoupleSetup } from '../../couple/setup';
import { h } from '../../ui/dom';
import type { ResultsCtx } from '../types';
import { ticketSvg } from './art';
import { CARD_BY_ID } from './cards';
import type { EndReason, ToDPub } from './engine';

/** The couple the cards were filled with on this device (set by the play UI), so the spread reads as it did in play. */
let shownCouple: CoupleSetup | null = null;
export function setResultsCouple(c: CoupleSetup | null): void {
  shownCouple = c;
}

const WHY: Record<EndReason, string> = {
  rounds: 'Every round played.',
  ended: 'You called it a night.',
  empty: 'The decks ran out of cards that fit you two.',
  left: 'A partner left the booth.',
};

export function renderResults(rc: ResultsCtx<ToDPub>): HTMLElement {
  const pub = rc.pub;
  const couple = shownCouple ?? DEFAULT_COUPLE;
  const name = (s: 0 | 1) => rc.players[s]?.name ?? couple.partners[s].name;
  const t = pub.tonight;
  const truths = t?.truths ?? [0, 0];
  const dares = t?.dares ?? [0, 0];
  const total = pub.completed[0] + pub.completed[1];

  const root = h(
    'div',
    { class: 'tod-results' },
    h('h3', { class: 'tod-res-title', text: 'Tonight' }),
    h('p', { class: 'tod-res-why', text: `${pub.endReason ? WHY[pub.endReason] : ''} ${total} card${total === 1 ? '' : 's'} played together.`.trim() }),
  );

  const tally = h('div', { class: 'tod-res-tally' });
  for (const s of [0, 1] as const) {
    const bits = [`${truths[s]} truth${truths[s] === 1 ? '' : 's'}`, `${dares[s]} dare${dares[s] === 1 ? '' : 's'}`];
    if (pub.skipped[s]) bits.push(`${pub.skipped[s]} skipped`);
    tally.append(h('div', { class: 'tod-res-who' }, h('b', { text: name(s) }), h('span', { text: bits.join(' · ') })));
  }
  root.append(tally);

  const picks = t?.picks ?? [];
  if (picks.length) {
    const spread = h('ol', { class: 'tod-res-spread', attrs: { 'aria-label': 'Highlights of the night' } });
    picks.forEach((p, i) => {
      const c = CARD_BY_ID.get(p.id);
      if (!c) return;
      const other: 0 | 1 = p.actor === 0 ? 1 : 0;
      const card = h(
        'li',
        { class: `tod-res-card ${c.kind}` },
        h('span', { class: 'tod-res-card-head', text: `${c.kind === 'truth' ? 'Truth' : 'Dare'} · ${name(p.actor)}` }),
        h('span', { class: 'tod-res-card-text', text: fill(c.text, couple, p.actor) }),
        h(
          'span',
          { class: 'tod-res-card-foot' },
          h('span', { class: 'tod-res-heat', text: HEATS[c.heat].label }),
          p.chosenBy !== undefined ? h('span', { class: 'tod-res-pick', text: `${name(other)}'s pick` }) : null,
        ),
      );
      card.style.setProperty('--tilt', `${(i % 2 === 0 ? -1 : 1) * (1 + (i % 3) * 0.6)}deg`);
      spread.append(card);
    });
    root.append(h('h4', { class: 'tod-res-sub', text: 'Best of the night' }), spread);
  } else {
    root.append(h('p', { class: 'tod-res-empty', text: 'No cards finished this time. The decks will be here next time.' }));
  }

  const favours = ([0, 1] as const).filter((s) => pub.forfeits[s] > 0);
  if (favours.length) {
    const box = h('div', { class: 'tod-res-favours' }, h('h4', { class: 'tod-res-sub', text: 'Favours to claim tonight' }));
    for (const s of favours) {
      const n = pub.forfeits[s];
      const other: 0 | 1 = s === 0 ? 1 : 0;
      const tk = h('div', { class: 'tod-res-ticket' }, h('span', { class: 'tod-res-ticket-n', text: `×${n}` }), h('span', { text: `${name(s)} may ask ${name(other)} for ${n === 1 ? 'one favour' : `${n} favours`}` }));
      tk.insertAdjacentHTML('afterbegin', ticketSvg('tod-res-ticket-ico'));
      box.append(tk);
    }
    root.append(box);
  }
  return root;
}
