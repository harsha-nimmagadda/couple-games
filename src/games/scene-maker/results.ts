/**
 * Results. Scene mode: "Credits": the picture you made (setting, cast, mood, twist), both secret motives typed on
 * their script pages with the verdicts, and why the scene wrapped. Date night: the itinerary ticket with its torn stub.
 */
import { fill } from '../../couple/content';
import { DEFAULT_COUPLE, HEATS, type CoupleSetup } from '../../couple/setup';
import { h } from '../../ui/dom';
import type { ResultsCtx } from '../types';
import { DATE_BY_ID, type DateSlotKey } from './datenight';
import { DATE_SLOT_KEYS, type EndReason, type ScenePub } from './engine';
import { MOTIVE_BY_ID, REEL_BY_ID } from './reels';

/** The couple the cards were filled with on this device (set by the play UI), so the credits read as they did in play. */
let shownCouple: CoupleSetup | null = null;
export function setResultsCouple(c: CoupleSetup | null): void {
  shownCouple = c;
}

export const SLOT_LABEL: Record<DateSlotKey, string> = {
  warmup: 'Warm-up',
  dinner: 'Dinner & drink',
  activity: 'Activity',
  gettingClose: 'Getting close',
  finale: 'Finale',
};

const WHY_SCENE: Record<EndReason, string> = {
  timer: 'Wrapped when the clock ran out.',
  ended: 'Cut on your call.',
  left: 'A partner left the set.',
  empty: 'The reels ran out of scenes that fit you two.',
};

export function verdictWord(v: boolean | null): string {
  return v === true ? 'Pulled it off ✓' : v === false ? 'Busted ✗' : 'No verdict';
}

export function resultsTitle(rc: ResultsCtx<ScenePub>): string {
  return rc.pub.mode === 'scene' && rc.pub.reels ? 'Credits' : 'Tonight';
}

export function renderResults(rc: ResultsCtx<ScenePub>): HTMLElement {
  const pub = rc.pub;
  const couple = shownCouple ?? DEFAULT_COUPLE;
  const name = (s: 0 | 1) => rc.players[s]?.name ?? couple.partners[s].name;
  if (pub.mode === 'datenight') return dateResults(pub, couple, name);

  const reel = (k: 'setting' | 'characters' | 'mood' | 'twist'): string => {
    const id = pub.reels?.[k];
    const c = id ? REEL_BY_ID.get(id) : undefined;
    return c ? fill(c.text, couple, 0) : '';
  };

  const root = h('div', { class: 'sm-credits' });
  if (!pub.reels) {
    root.append(h('p', { class: 'sm-cr-why', text: pub.endReason === 'left' ? WHY_SCENE.left : 'No scene was shot tonight.' }));
    return root;
  }
  root.append(
    h('p', { class: 'sm-cr-kicker', text: 'Scene Maker presents' }),
    h('h3', { class: 'sm-cr-title', text: reel('setting') }),
    h(
      'dl',
      { class: 'sm-cr-roll' },
      h('dt', { text: 'Starring' }),
      h('dd', { text: `${name(0)} & ${name(1)}` }),
      h('dt', { text: 'As' }),
      h('dd', { text: reel('characters') }),
      h('dt', { text: 'Mood' }),
      h('dd', { text: reel('mood') }),
      h('dt', { text: 'Twist' }),
      h('dd', { text: reel('twist') }),
    ),
  );

  if (pub.motives) {
    const pages = h('div', { class: 'sm-cr-pages' });
    for (const s of [0, 1] as const) {
      const m = MOTIVE_BY_ID.get(pub.motives[s]);
      const v = pub.achieved[s];
      pages.append(
        h(
          'div',
          { class: `sm-cr-page${v === true ? ' won' : v === false ? ' lost' : ''}` },
          h('span', { class: 'sm-cr-page-who', text: `${name(s)}'s secret motive` }),
          h('span', { class: 'sm-cr-page-text', text: m ? fill(m.text, couple, s) : '' }),
          h('span', { class: 'sm-cr-page-verdict', text: verdictWord(v) }),
        ),
      );
    }
    root.append(h('h4', { class: 'sm-cr-sub', text: 'Secret motives' }), pages);
  }

  root.append(
    h(
      'p',
      { class: 'sm-cr-why' },
      `${pub.endReason ? WHY_SCENE[pub.endReason] : ''} Running time ${pub.sceneLength} min · ${HEATS[pub.sceneHeat].label}.`.trim(),
    ),
  );
  return root;
}

function dateResults(pub: ScenePub, couple: CoupleSetup, name: (s: 0 | 1) => string): HTMLElement {
  const done = pub.checked.filter(Boolean).length;
  const root = h('div', { class: 'sm-credits date' });
  if (!pub.plan) {
    root.append(h('p', { class: 'sm-cr-why', text: 'No plan was printed tonight.' }));
    return root;
  }
  const list = h('ol', { class: 'sm-cr-steps' });
  DATE_SLOT_KEYS.forEach((slot, i) => {
    const c = DATE_BY_ID.get(pub.plan![slot]);
    const ok = pub.checked[i]!;
    list.append(
      h(
        'li',
        { class: ok ? 'done' : '' },
        h('span', { class: 'sm-cr-step-mark', text: ok ? '✓' : '–', attrs: { 'aria-hidden': 'true' } }),
        h('span', { class: 'sm-cr-step-body' }, h('b', { text: `${SLOT_LABEL[slot]}${ok ? '' : ' (skipped)'}` }), h('span', { text: c ? fill(c.text, couple, 0) : '' })),
      ),
    );
  });
  root.append(
    h(
      'div',
      { class: 'sm-cr-ticket' },
      h('p', { class: 'sm-cr-admit', text: `Admit two · ${name(0)} & ${name(1)}` }),
      list,
      h('p', { class: 'sm-cr-stub', text: `Stub torn · ${done} of 5 done` }),
    ),
  );
  if (pub.endReason === 'left') root.append(h('p', { class: 'sm-cr-why', text: 'A partner left before the night was over.' }));
  return root;
}
