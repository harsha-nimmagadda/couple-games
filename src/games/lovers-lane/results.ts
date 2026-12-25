/** "Tonight's walk": the results panel. Both routes on a little map, what each of you did, favours owed, the finale. */
import { fill } from '../../couple/content';
import type { CoupleSetup } from '../../couple/setup';
import { heatBadge } from '../../couple/ui';
import { seatColor } from '../../party/kit';
import { h } from '../../ui/dom';
import type { ResultsCtx } from '../types';
import { routeMap } from './art';
import { CARD_BY_ID } from './cards';
import type { LoversLanePub } from './engine';

/** The couple setup of the match on this device (names, pronouns), so the finale reads as it did in play. */
let couple: CoupleSetup | null = null;
export function rememberCouple(c: CoupleSetup): void {
  couple = c;
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Dialog title: this is a race to Bed. */
export function resultsTitle(rc: ResultsCtx<LoversLanePub>): string {
  const p = rc.pub;
  const name = (seat: 0 | 1) => rc.players[seat]?.name ?? couple?.partners[seat].name ?? `Partner ${seat + 1}`;
  if (p.endReason === 'bed' && p.winner !== null) return `${name(p.winner)} reached Bed first`;
  if (p.endReason === 'left') return 'The walk was cut short';
  const lead = p.pos[0] === p.pos[1] ? null : p.pos[0] > p.pos[1] ? 0 : 1;
  return lead === null ? 'Side by side, walk ended' : `Walk ended, ${name(lead)} ahead`;
}

export function renderResults(rc: ResultsCtx<LoversLanePub>): HTMLElement {
  const p = rc.pub;
  const name = (seat: 0 | 1) => rc.players[seat]?.name ?? couple?.partners[seat].name ?? `Partner ${seat + 1}`;
  const names: [string, string] = [name(0), name(1)];
  const bed = p.endReason === 'bed' && p.winner !== null;
  const lead =
    bed
      ? `${names[p.winner!]} reached the door first, on turn ${p.turn}.`
      : p.endReason === 'left'
        ? `${names[p.gone[0] ? 0 : 1]} had to go. The walk ends here.`
        : `You called it a night on turn ${p.turn}.`;

  const root = h('div', { class: 'll-res' }, h('h3', { class: 'll-res-title', text: "Tonight's walk" }), h('p', { class: 'll-res-lead', text: lead }));

  const body = h('div', { class: 'll-res-body' });
  if (p.trail) body.append(h('div', { class: 'll-res-map' }, routeMap(p.boardLength, p.trail, bed, names, p.stripEnabled)));
  else body.style.gridTemplateColumns = '1fr';

  const cards = h('div', { class: 'll-res-people' });
  for (const seat of [0, 1] as const) {
    const done = p.completed[seat];
    const skipped = p.skipped[seat];
    const favours = p.forfeits[seat];
    const lines = [
      p.pos[seat] >= p.boardLength ? 'Reached Bed' : `Square ${p.pos[seat]} of ${p.boardLength}`,
      `${plural(done, 'card')} done${skipped ? ` · ${skipped} skipped` : ''}`,
    ];
    const card = h(
      'section',
      { class: `ll-res-person${p.winner === seat && bed ? ' won' : ''}` },
      h('h4', {}, h('span', { class: 'll-lan', text: (names[seat][0] ?? '?').toUpperCase(), attrs: { 'aria-hidden': 'true' } }), h('span', { text: names[seat] })),
      ...lines.map((l) => h('p', { text: l })),
      favours > 0 ? h('p', { class: 'll-res-favour', text: `🎟️ ${plural(favours, 'favour')} to claim tonight` }) : null,
    );
    card.style.setProperty('--ink', seatColor(seat));
    cards.append(card);
  }
  body.append(cards);
  root.append(body);

  const fin = p.chosenFinale;
  if (fin && p.winner !== null) {
    const raw = CARD_BY_ID.get(fin.id);
    const text = raw && couple ? fill(raw.text, couple, p.winner) : null;
    if (text) {
      root.append(
        h(
          'div',
          { class: 'll-post ll-res-finale' },
          h('div', { class: 'll-post-top' }, h('span', { class: 'll-post-deck', text: '🛏 The finale' }), heatBadge(fin.heat), h('span', { class: 'll-post-stamp', text: names[p.winner] })),
          h('p', { class: 'll-post-text', text }),
        ),
      );
    }
  }
  return root;
}
