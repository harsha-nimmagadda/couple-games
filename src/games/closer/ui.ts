/**
 * Closer play screen, "Morning Light": each question is a ruled journal page that turns softly; one label only (the
 * arc stage) with the deck as a small icon; kept pages get a sage ribbon; the finale dims to one breathing circle.
 * Styles live in theme.css (scoped to html[data-game="closer"]). All motion is CSS and off with reduced motion.
 */
import { fill } from '../../couple/content';
import { HEATS } from '../../couple/setup';
import { Timer } from '../../couple/ui';
import { bigButton, buttonRow, PartyScreen } from '../../party/kit';
import { h } from '../../ui/dom';
import type { GameUI, Seat, UICtx } from '../types';
import { deckIconSvg, ribbonSvg } from './art';
import { ARC_LABEL, CARD_BY_ID, DECK_BY_ID } from './decks';
import type { CloserAction, CloserPriv, CloserPub, CloserSettings, CloserView } from './engine';
import { pageItem, rememberCouple, savedPages } from './results';
import { loadSavedCards, removeSavedCard, saveCardLocally } from './saved';
import { sounds } from './sounds';

const ARC_CLASS = { l: 'light', d: 'deep', w: 'warm' } as const;

export function createUI(ctx: UICtx<CloserAction, CloserSettings>): GameUI<CloserPub, CloserPriv> {
  const couple = ctx.settings.couple;
  rememberCouple(couple);
  const scr = new PartyScreen(ctx.mount, { className: 'closer' });
  const timer = new Timer({ onDone: () => sounds.bell() });
  const sessionSynced = new Set<string>();
  let lastCardId: string | null = null;
  let lastKept = false;
  let lastPhase: CloserPub['phase'] | null = null;
  let lastPub: CloserPub | null = null;

  const nameOf = (s: Seat) => ctx.players[s]?.name ?? couple.partners[s === 1 ? 1 : 0].name;
  const canActLocal = () => ctx.localSeats.length > 0;

  const actSeat = (viewer: Seat | null): Seat | null => {
    if (viewer !== null && ctx.localSeats.includes(viewer)) return viewer;
    return ctx.localSeats[0] ?? null;
  };
  const act = (a: CloserAction, viewer: Seat | null) => {
    const s = actSeat(viewer);
    if (s !== null) ctx.act(a, s);
  };

  /** Mirror this session's kept pages into the device's keepsake journal (localStorage), filled for whoever saw each. */
  function syncSavedStore(pub: CloserPub): void {
    for (const page of savedPages(pub, couple)) {
      if (sessionSynced.has(page.id)) continue;
      saveCardLocally({ id: page.id, deck: page.deck, text: page.text });
      sessionSynced.add(page.id);
    }
    for (const id of [...sessionSynced]) {
      if (!pub.savedIds.includes(id)) {
        removeSavedCard(id);
        sessionSynced.delete(id);
      }
    }
  }

  function setMood(mood: string): void {
    scr.el.classList.remove('arc-light', 'arc-deep', 'arc-warm', 'finale', 'over');
    scr.el.classList.add(mood);
  }

  /** The session's arc as a row of small ticks (light, deep, warm); the current page is the tall one. */
  function arcBar(pub: CloserPub): HTMLElement {
    const ticks = h('div', { class: 'cl-ticks', attrs: { 'aria-hidden': 'true' } });
    for (let i = 0; i < pub.arcs.length; i++) {
      const stage = ARC_CLASS[pub.arcs[i] as keyof typeof ARC_CLASS] ?? 'deep';
      ticks.append(h('i', { class: `cl-tick ${stage}${i < pub.index ? ' done' : ''}${i === pub.index ? ' now' : ''}` }));
    }
    const kept = pub.savedIds.length;
    return h(
      'div',
      { class: 'cl-arcbar' },
      h(
        'div',
        { class: 'cl-arcbar-row' },
        h('span', { class: 'cl-pageno', text: `Page ${pub.index + 1} of ${pub.total}` }),
        h('span', { class: `cl-keptno${kept ? '' : ' none'}`, text: kept ? `♥ ${kept} kept` : 'Nothing kept yet' }),
      ),
      ticks,
    );
  }

  function renderCard(pub: CloserPub, viewer: Seat | null): void {
    const active = pub.card!;
    const raw = CARD_BY_ID.get(active.id);
    const text = raw ? fill(raw.text, couple, pub.firstActor) : active.id;
    const turned = active.id !== lastCardId;
    const kept = pub.savedIds.includes(active.id);
    const ribbonNew = kept && !turned && !lastKept;
    if (turned && lastCardId !== null) sounds.page();
    else if (!turned && kept !== lastKept) (kept ? sounds.keep : sounds.unkeep)();
    lastCardId = active.id;
    lastKept = kept;

    setMood(`arc-${active.arc}`);

    const first: Seat = pub.firstActor;
    const second: Seat = first === 0 ? 1 : 0;
    const isTinyAct = active.deck === 'tiny-acts';
    const deckName = DECK_BY_ID.get(active.deck)?.name ?? active.deck;

    const icon = h('span', { class: 'cl-page-ico', attrs: { role: 'img', 'aria-label': `${deckName} deck`, title: `${deckName} deck` } });
    icon.innerHTML = deckIconSvg(active.deck);
    const who = h(
      'p',
      { class: 'cl-page-who' },
      h('b', { text: nameOf(first) }),
      isTinyAct ? ' leads · together with ' : ' first · then ',
      h('b', { text: nameOf(second) }),
    );
    const page = h(
      'article',
      { class: `cl-page${turned ? ' turn' : ''}${kept ? ' kept' : ''}` },
      h(
        'header',
        { class: 'cl-page-head' },
        icon,
        h('span', { class: 'cl-stage', text: ARC_LABEL[active.arc] }),
        active.heat > 1 ? h('span', { class: 'cl-heat', text: HEATS[active.heat].label }) : null,
      ),
      h('p', { class: 'cl-page-q', text }),
      who,
      active.secs
        ? h('p', { class: 'cl-page-sub', text: `A quiet ${active.secs >= 60 ? `${Math.round(active.secs / 60)}-minute` : `${active.secs}-second`} moment` })
        : null,
      timer.el,
    );
    if (kept) page.insertAdjacentHTML('afterbegin', ribbonSvg(`cl-ribbon cl-page-ribbon${ribbonNew ? ' new' : ''}`));
    timer.sync(pub.timer ? pub.timer.n : null, pub.timer?.limitMs ?? 0);

    scr.setHeader(`Page ${pub.index + 1} of ${pub.total}`, ARC_LABEL[active.arc]);
    scr.setPrompt();
    scr.setBody(arcBar(pub), h('div', { class: 'cl-desk' }, h('div', { class: 'cl-stack', attrs: { 'aria-hidden': 'true' } }), page));

    const isLast = pub.index + 1 >= pub.total;
    const nextLabel = isLast ? (pub.eyeContactFinale ? 'To the last moment' : 'Close the journal') : 'Next page';
    const keepBtn = bigButton(kept ? '♥ Kept' : '♡ Keep', () => act({ t: 'save' }, viewer), {
      disabled: !canActLocal(),
      sub: kept ? 'In your journal' : 'Tuck it in the journal',
    });
    keepBtn.classList.add('cl-keep');
    keepBtn.classList.toggle('on', kept);
    keepBtn.setAttribute('aria-pressed', String(kept));
    const skipBtn = bigButton('Skip', () => (sounds.skip(), act({ t: 'skip' }, viewer)), {
      variant: 'ghost',
      disabled: !canActLocal(),
      sub: 'No answer needed',
    });
    skipBtn.classList.add('cu-skip', 'cl-skip');

    scr.setFooter(
      bigButton(nextLabel, () => act({ t: 'next' }, viewer), {
        variant: 'primary',
        disabled: !canActLocal(),
        sub: 'Either of you can turn the page',
      }),
      buttonRow(keepBtn, skipBtn),
    );
  }

  function renderFinale(pub: CloserPub, viewer: Seat | null): void {
    if (lastPhase !== 'finale') sounds.dim();
    setMood('finale');
    lastCardId = null;
    scr.setHeader('Last moment', 'Eye contact');
    scr.setPrompt();
    timer.sync(pub.timer ? pub.timer.n : null, pub.timer?.limitMs ?? 0);

    const breath = h(
      'div',
      { class: 'cl-breath', attrs: { 'aria-hidden': 'true' } },
      h('i', { class: 'cl-breath-halo' }),
      h('i', { class: 'cl-breath-core' }),
      h('span', { class: 'cl-breath-in', text: 'breathe in' }),
      h('span', { class: 'cl-breath-out', text: 'breathe out' }),
    );
    scr.setBody(
      h(
        'div',
        { class: 'cl-finale' },
        breath,
        h('p', {
          class: 'cl-finale-text',
          text: couple.apart
            ? `${nameOf(0)} and ${nameOf(1)}: hold each other's gaze on camera, without words, for four quiet minutes.`
            : `${nameOf(0)} and ${nameOf(1)}: set the phone down, sit close, and look into each other's eyes, without words, for four quiet minutes.`,
        }),
        h('div', { class: 'cl-finale-clock' }, timer.el),
      ),
    );
    scr.setFooter(
      bigButton("We're done", () => act({ t: 'finishFinale' }, viewer), {
        variant: 'primary',
        disabled: !canActLocal(),
        sub: 'Whenever you are both ready',
      }),
    );
  }

  function renderOver(pub: CloserPub): void {
    setMood('over');
    timer.sync(null, 0);
    lastCardId = null;
    scr.setHeader('Your keepsake journal');
    scr.setPrompt();

    const tonight = savedPages(pub, couple);
    const tonightIds = new Set(tonight.map((p) => p.id));
    const past = loadSavedCards().filter((x) => !tonightIds.has(x.id));

    const journal = (label: string, items: HTMLElement[], cls = '') => {
      const el = h('section', { class: `cl-journal ${cls}`.trim() }, h('h4', { class: 'cl-journal-lbl', text: label }), h('ol', { class: 'cl-kept-list' }, ...items));
      el.insertAdjacentHTML('afterbegin', ribbonSvg('cl-ribbon cl-journal-ribbon'));
      return el;
    };

    const sections: HTMLElement[] = [
      h(
        'header',
        { class: 'cl-over-head' },
        h('h3', { class: 'cl-over-title', text: pub.endReason === 'empty' ? 'No pages tonight' : 'Your keepsake journal' }),
        h('p', {
          class: 'cl-over-sub',
          text:
            pub.endReason === 'empty'
              ? 'No questions matched your decks and limits. Try more decks, or check Us.'
              : `${pub.completedCount} page${pub.completedCount === 1 ? '' : 's'} shared · ${tonight.length} kept tonight`,
        }),
      ),
    ];
    if (tonight.length > 0) {
      sections.push(journal('Tonight', tonight.map((p) => pageItem({ ...p, who: `${nameOf(p.seat)}'s turn` }))));
    }
    if (past.length > 0) {
      sections.push(
        journal(
          'Kept from other nights',
          past.map((item) =>
            pageItem(
              item,
              h('button', {
                class: 'btn tiny ghost cl-remove',
                text: 'Remove',
                attrs: { type: 'button', 'aria-label': 'Remove this page from the journal' },
                on: {
                  click: () => {
                    removeSavedCard(item.id);
                    if (lastPub) renderOver(lastPub);
                  },
                },
              }),
            ),
          ),
          'past',
        ),
      );
    }
    if (tonight.length === 0 && past.length === 0 && pub.endReason !== 'empty') {
      sections.push(h('p', { class: 'cl-journal-empty', text: 'Tap ♡ Keep on any question to tuck it into this journal.' }));
    }
    scr.setBody(...sections);
    scr.setFooter();
  }

  function render(view: CloserView, viewer: Seat | null): void {
    const { pub } = view;
    lastPub = pub;
    if (pub.index === 0 && pub.completedCount === 0 && pub.skippedCount === 0 && pub.savedIds.length === 0) {
      sessionSynced.clear();
    }
    syncSavedStore(pub);
    if (pub.phase === 'over') renderOver(pub);
    else if (pub.phase === 'finale') renderFinale(pub, viewer);
    else renderCard(pub, viewer);
    lastPhase = pub.phase;
  }

  return {
    update(view, viewer) {
      render(view, viewer);
    },
    destroy() {
      lastPub = null;
      timer.destroy();
      scr.destroy();
    },
  };
}
