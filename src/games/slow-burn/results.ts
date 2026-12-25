/** "Tonight by candlelight": who held out, for how long, the winner's request and favours owed. */
import { fill } from '../../couple/content';
import { DEFAULT_COUPLE, type CoupleSetup } from '../../couple/setup';
import { h } from '../../ui/dom';
import type { ResultsCtx } from '../types';
import { clock, dropSvg } from './candle';
import { CARD_BY_ID, requestText, ROUND_TYPES } from './cards';
import type { RoundLog, SlowBurnPub } from './engine';

/**
 * The results dialog gets the final public view but not the match settings, so the play screen remembers the couple
 * (names, pronouns, words) here for filling the winner's request text.
 */
let matchCouple: CoupleSetup | null = null;
export function rememberCouple(c: CoupleSetup): void {
  matchCouple = c;
}

export interface Holdout {
  /** Rounds this partner resisted to the end of the candle. */
  held: number;
  /** Rounds this partner broke while resisting. */
  broke: number;
  /** Rounds this partner made the other one break while teasing. */
  made: number;
  /** Whole seconds spent resisting (held, broken and skipped rounds). */
  secs: number;
}

export function holdouts(log: readonly RoundLog[]): [Holdout, Holdout] {
  const out: [Holdout, Holdout] = [
    { held: 0, broke: 0, made: 0, secs: 0 },
    { held: 0, broke: 0, made: 0, secs: 0 },
  ];
  for (const e of log) {
    const r = e.a === 0 ? 1 : 0;
    out[r].secs += e.s;
    if (e.o === 'held') out[r].held++;
    if (e.o === 'broke') {
      out[r].broke++;
      out[e.a].made++;
    }
  }
  return out;
}

/** The single longest stretch anyone resisted (held or broke; skips do not count). */
export function longestHold(log: readonly RoundLog[]): RoundLog | null {
  let best: RoundLog | null = null;
  for (const e of log) if (e.o !== 'skip' && e.s > 0 && (!best || e.s > best.s)) best = e;
  return best;
}

/** The results dialog title: "Alex wins 6–4" or "A tie, 5–5". */
export function resultsTitle(rc: ResultsCtx<SlowBurnPub>): string {
  const p = rc.pub;
  const w = rc.outcome.winners;
  const name = (s: number) => rc.players[s]?.name ?? (matchCouple ?? DEFAULT_COUPLE).partners[s === 1 ? 1 : 0].name;
  if (w.length === 1) {
    const s = w[0]!;
    return `${name(s)} wins ${p.scores[s]}–${p.scores[s === 0 ? 1 : 0]}`;
  }
  return `A tie, ${Math.max(p.scores[0], p.scores[1])}–${Math.min(p.scores[0], p.scores[1])}`;
}

export function renderResults(rc: ResultsCtx<SlowBurnPub>): HTMLElement {
  const p = rc.pub;
  const couple = matchCouple ?? DEFAULT_COUPLE;
  const name = (s: 0 | 1) => rc.players[s]?.name ?? couple.partners[s].name;
  const stats = holdouts(p.log);
  const winners = rc.outcome.winners;

  const col = (s: 0 | 1) => {
    const st = stats[s];
    const drops = h('span', { class: 'sb-drops', attrs: { 'aria-hidden': 'true' } });
    for (let i = 0; i < Math.min(p.scores[s], 10); i++) drops.append(dropSvg());
    if (p.scores[s] === 0) drops.append(dropSvg('sb-drop empty'));
    const won = winners.length === 1 && winners[0] === s;
    return h(
      'section',
      { class: `sb-res-col${won ? ' won' : ''}` },
      h('h4', { text: won ? `${name(s)} · held out best` : name(s) }),
      drops,
      h('p', { class: 'sb-res-big', text: `${p.scores[s]} drop${p.scores[s] === 1 ? '' : 's'} of willpower` }),
      h(
        'ul',
        { class: 'sb-res-facts' },
        h('li', { text: `Held out ${st.held} of ${st.held + st.broke} round${st.held + st.broke === 1 ? '' : 's'}` }),
        h('li', { text: `Made ${name(s === 0 ? 1 : 0)} break ${st.made}×` }),
        h('li', { text: `${clock(st.secs)} resisting in all` }),
      ),
    );
  };

  const best = longestHold(p.log);
  const bestLine = best
    ? `Longest hold: ${name(best.a === 0 ? 1 : 0)}, ${clock(best.s)} of ${ROUND_TYPES[best.d].label}${best.o === 'held' ? ', all the way down' : ''}.`
    : null;

  const raw = p.rewardCard ? CARD_BY_ID.get(p.rewardCard.id) : undefined;
  const tied = p.scores[0] === p.scores[1];
  const request =
    raw && p.rewardCard
      ? h(
          'article',
          { class: 'sb-res-request' },
          h('span', { class: 'sb-res-request-lbl', text: tied ? 'Shared request' : `${name(p.rewardActor)}'s request` }),
          h('p', { text: requestText(fill(raw.text, couple, p.rewardActor)) }),
        )
      : null;

  const favours = ([0, 1] as const)
    .filter((s) => p.forfeits[s] > 0)
    .map((s) => h('li', { text: `🎟 ${name(s)} can claim ${p.forfeits[s]} favour${p.forfeits[s] === 1 ? '' : 's'} tonight` }));

  const why =
    p.endReason === 'ended'
      ? 'You ended the night early.'
      : p.endReason === 'empty'
        ? 'The deck ran out of cards for your settings.'
        : p.endReason === 'left'
          ? 'A partner left the game.'
          : null;

  return h(
    'div',
    { class: 'sb-results' },
    h('p', { class: 'sb-res-title', text: 'Tonight by candlelight' }),
    h('p', { class: 'sb-res-score', text: `${name(0)} ${p.scores[0]} · ${p.scores[1]} ${name(1)}` }),
    h('div', { class: 'sb-res-duo' }, col(0), col(1)),
    bestLine ? h('p', { class: 'sb-res-best', text: bestLine }) : null,
    request,
    favours.length ? h('ul', { class: 'sb-res-favours' }, ...favours) : null,
    why ? h('p', { class: 'sb-res-why', text: why }) : null,
  );
}
