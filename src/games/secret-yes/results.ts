/** "Tonight's stack": the notes you starred on top, the other matches under them, and how many stayed sealed. */
import { fill } from '../../couple/content';
import { DEFAULT_COUPLE, type CoupleSetup } from '../../couple/setup';
import { h } from '../../ui/dom';
import type { ResultsCtx } from '../types';
import { envelopeEl, sealEl } from './art';
import { CATEGORY_MAP, DESIRE_BY_ID } from './desires';
import type { RevealedMatch, SecretYesPub } from './engine';

/**
 * The results dialog gets the final public view but not the match settings, so the play screen remembers the couple
 * (names, pronouns, words) here for filling the note texts.
 */
let matchCouple: CoupleSetup | null = null;
export function rememberCouple(c: CoupleSetup): void {
  matchCouple = c;
}

export const TIER_WORDS = { yes: 'Both yes', maybe: 'Worth talking about' } as const;

/** The text of a matched note, filled for the couple (pairs read giver -> receiver). */
export function matchText(m: RevealedMatch, couple: CoupleSetup): string {
  const item = DESIRE_BY_ID.get(m.itemId);
  return item ? fill(item.matchText ?? item.text, couple, m.giver) : m.key;
}

export function sealedLine(n: number): string {
  return n === 0
    ? 'Every note matched: nothing stayed sealed.'
    : `${n} note${n === 1 ? '' : 's'} stayed sealed. Nobody will ever see how they were answered.`;
}

export function renderResults(rc: ResultsCtx<SecretYesPub>): HTMLElement {
  const p = rc.pub;
  const couple = matchCouple ?? DEFAULT_COUPLE;
  const name = (s: 0 | 1) => rc.players[s]?.name ?? couple.partners[s].name;

  if (p.endReason === 'empty') {
    return h(
      'div',
      { class: 'sy-results' },
      envelopeEl('sy-res-env', 'plain', 'ink'),
      h('p', { class: 'sy-res-lede', text: 'No notes fit your heat, limits and categories tonight.' }),
      h('p', { class: 'sy-res-small', text: 'Try more categories or a higher heat on the game page.' }),
    );
  }
  if (p.endReason === 'left' && (!p.done[0] || !p.done[1])) {
    return h(
      'div',
      { class: 'sy-results' },
      envelopeEl('sy-res-env', 'plain', 'ink'),
      h('p', { class: 'sy-res-lede', text: 'Ended before you both finished.' }),
      h('p', { class: 'sy-res-small', text: 'Every answer stayed sealed. Nothing was revealed to anyone.' }),
    );
  }

  const yes = p.matches.filter((m) => m.tier === 'yes').length;
  const maybe = p.matches.length - yes;
  const starred = p.matches.filter((m) => p.tonight.includes(m.key));
  const rest = p.matches.filter((m) => !p.tonight.includes(m.key));

  const note = (m: RevealedMatch, i: number) => {
    const item = DESIRE_BY_ID.get(m.itemId);
    const cat = item ? CATEGORY_MAP.get(item.category) : undefined;
    const el = h(
      'li',
      { class: `sy-res-note ${m.tier}` },
      sealEl(m.tier === 'yes' ? 'heart' : 'talk', m.tier === 'yes' ? 'wax' : 'gold', 'sy-res-seal'),
      h(
        'div',
        { class: 'sy-res-note-main' },
        h('span', { class: 'sy-res-tier', text: `★ ${TIER_WORDS[m.tier]}${cat ? ` · ${cat.label}` : ''}` }),
        h('p', { class: 'sy-res-text', text: matchText(m, couple) }),
        item?.role ? h('span', { class: 'sy-res-who', text: `${name(m.giver)} → ${name(m.giver === 0 ? 1 : 0)}` }) : null,
      ),
    );
    el.style.setProperty('--tilt', `${i % 2 === 0 ? -1.2 : 1}deg`);
    el.style.setProperty('--d', `${Math.min(i, 6) * 90}ms`);
    return el;
  };

  const line = (m: RevealedMatch) =>
    h(
      'li',
      { class: `sy-res-line ${m.tier}` },
      h('span', { class: 'sy-res-line-tier', text: m.tier === 'yes' ? '♥ Both yes' : '… Talk' }),
      h('span', { class: 'sy-res-line-text', text: matchText(m, couple) }),
    );

  return h(
    'div',
    { class: 'sy-results' },
    h(
      'p',
      { class: 'sy-res-lede' },
      p.matches.length === 0
        ? 'No envelopes opened this time. Different nights, different answers.'
        : `${yes} both yes · ${maybe} worth talking about`,
    ),
    p.matches.length > 0
      ? h(
          'section',
          { class: 'sy-res-stack-wrap' },
          h('h4', { class: 'sy-res-h', text: starred.length ? `For tonight (${starred.length})` : 'For tonight' }),
          starred.length
            ? h('ol', { class: 'sy-res-stack' }, ...starred.map(note))
            : h('p', { class: 'sy-res-small', text: 'Nothing starred this time: your matches are below to come back to.' }),
        )
      : null,
    rest.length
      ? h(
          'section',
          { class: 'sy-res-rest' },
          h('h4', { class: 'sy-res-h', text: starred.length ? 'Also matched' : 'Your matches' }),
          h('ul', { class: 'sy-res-lines' }, ...rest.map(line)),
        )
      : null,
    h('p', { class: 'sy-res-sealed' }, envelopeEl('sy-res-mini', 'plain', 'ink'), h('span', { text: sealedLine(p.privateCount) })),
  );
}
