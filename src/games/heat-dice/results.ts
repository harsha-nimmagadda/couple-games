/** "Tonight's tray": the end-of-night summary, the best cards as dice, and the favours still owed. */
import { cardSecs, fill } from '../../couple/content';
import { DEFAULT_COUPLE, HEATS, type CoupleSetup } from '../../couple/setup';
import { heatBadge } from '../../couple/ui';
import { h } from '../../ui/dom';
import type { PlayerInfo, ResultsCtx } from '../types';
import { faceOfAction, faceOfTime, faceOfWhere, iconSvg, miniDie } from './art';
import { ACTION_BY_ID, formatDiceSentence, TIME_BY_ID, WHERE_BY_ID } from './dice';
import { parseDiceKey, type HeatDicePub, type LogEntry } from './engine';
import { WHEEL_BY_ID, wheelText } from './wheel';

/** The couple the last match used (views carry ids only; the results dialog has no settings). */
let couple: CoupleSetup = DEFAULT_COUPLE;
export function rememberCouple(c: CoupleSetup): void {
  couple = c;
}

const nameOf = (players: PlayerInfo[], seat: 0 | 1): string => players[seat]?.name ?? couple.partners[seat]?.name ?? `Partner ${seat + 1}`;

function trayRow(e: LogEntry, players: PlayerInfo[]): HTMLElement | null {
  const by = nameOf(players, e.s);
  const meta = h(
    'div',
    { class: 'hd-tray-meta' },
    h('span', { class: 'hd-tray-by', text: by }),
    heatBadge(e.heat),
    e.c !== undefined ? h('span', { class: 'hd-tray-pick', text: `🎟 ${nameOf(players, e.c)}'s pick` }) : null,
  );
  const k = parseDiceKey(e.id);
  if (k) {
    const a = ACTION_BY_ID.get(k.a);
    const w = WHERE_BY_ID.get(k.w);
    const t = TIME_BY_ID.get(k.t);
    if (!a || !w || !t) return null;
    return h(
      'li',
      { class: 'hd-tray-row' },
      h(
        'div',
        { class: 'hd-tray-dice' },
        miniDie(faceOfAction(a, couple, e.s), 'action'),
        miniDie(faceOfWhere(w, couple, e.s), 'where'),
        miniDie(faceOfTime(t, cardSecs(t.secs, couple)), 'time'),
      ),
      h('p', { class: 'hd-tray-text', text: formatDiceSentence(a, w, t, couple, e.s) }),
      meta,
    );
  }
  const card = WHEEL_BY_ID.get(e.id);
  if (!card) return null;
  return h(
    'li',
    { class: 'hd-tray-row' },
    h('div', { class: 'hd-tray-dice' }, h('span', { class: `hd-mini hd-medal hd-h${card.heat}` }, iconSvg('star'), h('span', { class: 'hd-mini-word', text: fill(card.label, couple, e.s) }))),
    h('p', { class: 'hd-tray-text', text: fill(wheelText(card, couple), couple, e.s) }),
    meta,
  );
}

const WHY: Record<string, string> = {
  rounds: 'Every round played.',
  ended: 'You called it a night.',
  empty: 'No more cards fit your settings.',
  left: 'A partner left the game.',
};

/** Results panel (also shown on the play screen once the game is over). */
export function resultsPanel(pub: HeatDicePub, players: PlayerInfo[]): HTMLElement {
  const total = pub.completed[0] + pub.completed[1];
  const skipped = pub.skipped[0] + pub.skipped[1];
  const people = ([0, 1] as const).map((s) =>
    h(
      'div',
      { class: 'hd-res-person' },
      h('span', { class: 'hd-res-name', text: nameOf(players, s) }),
      h('span', { class: 'hd-res-num', text: String(pub.completed[s]) }),
      h('span', { class: 'hd-res-unit', text: pub.completed[s] === 1 ? 'card done' : 'cards done' }),
      pub.skipped[s] ? h('span', { class: 'hd-res-skip', text: `${pub.skipped[s]} skipped` }) : null,
    ),
  );
  const favours = ([0, 1] as const)
    .filter((s) => pub.forfeits[s] > 0)
    .map((s) =>
      h(
        'li',
        { class: 'hd-favour' },
        h('span', { class: 'hd-favour-ticket', text: '🎟' }),
        h('span', { text: `${nameOf(players, s)} can claim ${pub.forfeits[s]} favour${pub.forfeits[s] === 1 ? '' : 's'} from ${nameOf(players, s === 0 ? 1 : 0)} tonight` }),
      ),
    );
  const rows = (pub.tray ?? []).map((e) => trayRow(e, players)).filter((x): x is HTMLElement => !!x);
  return h(
    'div',
    { class: 'hd-results' },
    h('h3', { class: 'hd-res-title', text: "Tonight's tray" }),
    h('p', { class: 'hd-res-why', text: `${WHY[pub.endReason ?? ''] ?? 'Game over.'} ${total} card${total === 1 ? '' : 's'} done${skipped ? `, ${skipped} skipped` : ''}. Ended at ${HEATS[pub.heat].label}.` }),
    h('div', { class: 'hd-res-people' }, ...people),
    favours.length ? h('ul', { class: 'hd-favours' }, ...favours) : null,
    rows.length ? h('h4', { class: 'hd-res-sub', text: 'Best rolls of the night' }) : null,
    rows.length ? h('ol', { class: 'hd-tray' }, ...rows) : h('p', { class: 'hd-res-empty', text: 'No finished cards this time.' }),
  );
}

export function renderResults(rc: ResultsCtx<HeatDicePub>): HTMLElement {
  return resultsPanel(rc.pub, rc.players);
}
