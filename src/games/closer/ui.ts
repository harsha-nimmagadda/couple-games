import { fill } from '../../couple/content';
import { CardView, skipButton, Timer } from '../../couple/ui';
import { avatar, bigButton, buttonRow, injectStyle, note, PartyScreen, promptCard } from '../../party/kit';
import { h } from '../../ui/dom';
import type { GameUI, Seat, UICtx } from '../types';
import { CARD_BY_ID, DECK_BY_ID, type ArcStage } from './decks';
import type { CloserAction, CloserPriv, CloserPub, CloserSettings, CloserView } from './engine';
import { loadSavedCards, removeSavedCard, saveCardLocally } from './saved';

const ARC_LABEL: Record<ArcStage, string> = {
  light: 'Warm-up · Light',
  deep: 'Heart · Going deeper',
  warm: 'Closing · Appreciation',
};

const CSS = `
.closer .cl-progress {
  height: 6px; width: 100%; border-radius: 999px; background: rgba(255, 255, 255, .08); overflow: hidden;
}
.closer .cl-progress-fill {
  height: 100%; border-radius: 999px;
  background: linear-gradient(90deg, var(--heat-1), var(--accent), var(--gold));
  transition: width .35s ease;
}
.closer .cl-turn {
  display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
  padding: 10px 14px; border-radius: 20px;
  background: rgba(51, 18, 39, .75); border: 1px solid var(--border-soft);
}
.closer .cl-turn-copy { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
.closer .cl-turn-name { font-family: var(--font-display); font-size: 1.08rem; font-weight: 900; color: var(--text); }
.closer .cl-turn-sub { font-size: .86rem; color: var(--dim); font-weight: 600; }
.closer .cu-card {
  animation: cl-soft-in .35s ease-out;
  padding: 24px 20px;
  box-shadow: 0 12px 32px rgba(12, 2, 8, .45), 0 0 38px -16px var(--heat);
}
.closer .cu-card-text {
  font-size: clamp(1.26rem, 5vw, 1.75rem);
  line-height: 1.38;
  font-weight: 800;
}
@keyframes cl-soft-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
.closer .cl-save-btn {
  border-color: var(--border);
  transition: background .2s, border-color .2s, color .2s;
}
.closer .cl-save-btn.saved {
  border-color: var(--accent);
  background: rgba(255, 92, 138, .18);
  color: var(--text);
}
.closer .cl-finale-card {
  display: flex; flex-direction: column; align-items: center; text-align: center; gap: 14px;
  padding: 24px 18px; border-radius: 26px;
  background: var(--panel-solid); border: 2px solid var(--border);
  box-shadow: 0 12px 32px rgba(12, 2, 8, .45);
  animation: cl-soft-in .4s ease-out;
}
.closer .cl-finale-title { font-family: var(--font-display); font-size: 1.5rem; font-weight: 900; color: var(--gold); }
.closer .cl-finale-text { margin: 0; font-size: 1.1rem; line-height: 1.48; color: var(--text); max-width: 34ch; }
.closer .cl-saved-section { display: flex; flex-direction: column; gap: 8px; margin-top: 4px; }
.closer .cl-saved-heading {
  font-size: .82rem; font-weight: 900; text-transform: uppercase; letter-spacing: .08em; color: var(--gold);
  margin: 4px 0 0;
}
.closer .cl-saved-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.closer .cl-saved-item {
  display: flex; align-items: flex-start; gap: 10px; padding: 12px 14px; border-radius: 18px;
  background: var(--panel); border: 1px solid var(--border-soft);
  animation: cl-soft-in .3s ease-out;
}
.closer .cl-saved-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.closer .cl-saved-deck { font-size: .76rem; font-weight: 800; color: var(--accent); text-transform: uppercase; letter-spacing: .06em; }
.closer .cl-saved-text { font-size: .96rem; line-height: 1.4; color: var(--text); overflow-wrap: anywhere; }
.closer .cl-remove-btn {
  min-height: 36px; padding: 4px 10px; font-size: .78rem; flex: none;
}
@media (max-width: 400px) {
  .closer .cu-card { padding: 18px 16px; }
}
`;

export function createUI(ctx: UICtx<CloserAction, CloserSettings>): GameUI<CloserPub, CloserPriv> {
  injectStyle('closer', CSS);
  const scr = new PartyScreen(ctx.mount, { className: 'closer' });
  const cardView = new CardView();
  const timer = new Timer({ onDone: () => ctx.sound('claim') });
  const sessionSynced = new Set<string>();
  const filledCache = new Map<string, string>();
  let lastCardId: string | null = null;
  let lastPub: CloserPub | null = null;

  const actSeat = (viewer: Seat | null): Seat | null => {
    if (viewer !== null && ctx.localSeats.includes(viewer)) return viewer;
    return ctx.localSeats[0] ?? null;
  };

  const act = (a: CloserAction, viewer: Seat | null) => {
    const s = actSeat(viewer);
    if (s !== null) ctx.act(a, s);
  };

  function syncSavedStore(pub: CloserPub): void {
    const couple = ctx.settings.couple;
    for (const id of pub.savedIds) {
      if (sessionSynced.has(id)) continue;
      const raw = CARD_BY_ID.get(id);
      if (!raw) continue;
      const text = filledCache.get(id) ?? fill(raw.text, couple, pub.firstActor);
      saveCardLocally({ id, deck: raw.deck, text });
      sessionSynced.add(id);
    }
    for (const id of [...sessionSynced]) {
      if (!pub.savedIds.includes(id)) {
        removeSavedCard(id);
        sessionSynced.delete(id);
      }
    }
  }

  function renderOver(pub: CloserPub): void {
    timer.sync(null, 0);
    scr.setHeader('Session complete', 'Closer');

    const empty = pub.endReason === 'empty';
    scr.setPrompt(
      promptCard(
        'Closer',
        empty ? 'No cards matched your filters' : 'Thank you for slowing down together',
        {
          tone: empty ? 'normal' : 'good',
          sub: empty
            ? 'Try enabling more decks or adjusting your limits in Us.'
            : `${pub.completedCount} card${pub.completedCount === 1 ? '' : 's'} shared · ${pub.savedIds.length} saved`,
        },
      ),
    );

    const couple = ctx.settings.couple;
    const savedThisMatch = pub.savedIds
      .map((id) => {
        const raw = CARD_BY_ID.get(id);
        if (!raw) return null;
        return {
          id,
          deck: raw.deck,
          text: filledCache.get(id) ?? fill(raw.text, couple, 0),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const sessionIdSet = new Set(savedThisMatch.map((x) => x.id));
    const storedAll = loadSavedCards().filter((x) => !sessionIdSet.has(x.id));

    const buildList = (entries: { id: string; deck: typeof savedThisMatch[number]['deck']; text: string }[], removable: boolean) =>
      h(
        'ul',
        { class: 'cl-saved-list' },
        ...entries.map((item) => {
          const deckMeta = DECK_BY_ID.get(item.deck);
          return h(
            'li',
            { class: 'cl-saved-item' },
            h(
              'div',
              { class: 'cl-saved-body' },
              h('span', { class: 'cl-saved-deck', text: `${deckMeta?.emoji ?? ''} ${deckMeta?.name ?? item.deck}`.trim() }),
              h('span', { class: 'cl-saved-text', text: item.text }),
            ),
            removable
              ? h('button', {
                  class: 'btn ghost cl-remove-btn',
                  text: 'Remove',
                  attrs: { type: 'button', 'aria-label': 'Remove saved card' },
                  on: {
                    click: () => {
                      removeSavedCard(item.id);
                      if (lastPub) renderOver(lastPub);
                    },
                  },
                })
              : null,
          );
        }),
      );

    const sections: HTMLElement[] = [];
    if (savedThisMatch.length > 0) {
      sections.push(
        h('div', { class: 'cl-saved-section' }, h('h3', { class: 'cl-saved-heading', text: '♥ Saved this session' }), buildList(savedThisMatch, false)),
      );
    }
    if (storedAll.length > 0) {
      sections.push(
        h('div', { class: 'cl-saved-section' }, h('h3', { class: 'cl-saved-heading', text: 'Saved from past sessions' }), buildList(storedAll, true)),
      );
    }
    if (sections.length === 0 && !empty) {
      sections.push(note('Tap ♥ Save on any card during a session to keep your favourite prompts here.'));
    }

    scr.setBody(...sections);
    scr.setFooter();
  }

  function renderFinale(pub: CloserPub, viewer: Seat | null): void {
    const couple = ctx.settings.couple;
    const p0 = ctx.players[0]?.name ?? couple.partners[0].name;
    const p1 = ctx.players[1]?.name ?? couple.partners[1].name;
    const canActLocal = ctx.localSeats.length > 0;

    scr.setHeader('Final moment', '4 min');
    scr.setPrompt();
    timer.sync(pub.timer ? pub.timer.n : null, pub.timer?.limitMs ?? 0);

    const finaleCard = h(
      'div',
      { class: 'cl-finale-card' },
      h('div', { class: 'cl-finale-title', text: 'Eye Contact Finale' }),
      h('p', {
        class: 'cl-finale-text',
        text: couple.apart
          ? `${p0} and ${p1}, hold each other's gaze on camera without speaking for 4 quiet minutes.`
          : `${p0} and ${p1}, set the phone down, sit close, and look gently into each other's eyes for 4 minutes without speaking.`,
      }),
      timer.el,
    );

    scr.setBody(finaleCard);
    scr.setFooter(
      bigButton('Complete session', () => (ctx.sound('claim'), act({ t: 'finishFinale' }, viewer)), {
        variant: 'primary',
        disabled: !canActLocal,
        sub: 'Tap whenever you are both ready',
      }),
    );
  }

  function renderCard(pub: CloserPub, viewer: Seat | null): void {
    const active = pub.card!;
    const rawCard = CARD_BY_ID.get(active.id);
    const couple = ctx.settings.couple;
    const filledText = rawCard ? fill(rawCard.text, couple, pub.firstActor) : active.id;
    filledCache.set(active.id, filledText);

    if (active.id !== lastCardId) {
      lastCardId = active.id;
      ctx.sound('deal');
    }

    const firstSeat = pub.firstActor;
    const secondSeat: Seat = firstSeat === 0 ? 1 : 0;
    const firstName = ctx.players[firstSeat]?.name ?? couple.partners[firstSeat].name;
    const secondName = ctx.players[secondSeat]?.name ?? couple.partners[secondSeat].name;
    const deckMeta = DECK_BY_ID.get(active.deck);
    const deckLabel = deckMeta ? `${deckMeta.emoji} ${deckMeta.name}` : active.deck;
    const isTinyAct = active.deck === 'tiny-acts';
    const isSaved = pub.savedIds.includes(active.id);
    const isLast = pub.index + 1 >= pub.total;
    const canActLocal = ctx.localSeats.length > 0;

    const progressPct = pub.total > 0 ? Math.round(((pub.index + 1) / pub.total) * 100) : 100;
    const progressFill = h('div', { class: 'cl-progress-fill' });
    progressFill.style.width = `${progressPct}%`;
    const progressBar = h('div', { class: 'cl-progress', attrs: { 'aria-hidden': 'true' } }, progressFill);

    const turnBanner = h(
      'div',
      { class: 'cl-turn' },
      avatar(firstName, firstSeat, 'md'),
      h(
        'div',
        { class: 'cl-turn-copy' },
        h('span', { class: 'cl-turn-name', text: isTinyAct ? `${firstName} leads this moment` : `${firstName} goes first` }),
        h('span', {
          class: 'cl-turn-sub',
          text: isTinyAct ? `Do this together with ${secondName}` : `Both answer — ${secondName} shares next`,
        }),
      ),
    );

    cardView.set({
      id: active.id,
      heat: active.heat,
      label: deckLabel,
      text: filledText,
      sub: active.secs ? `${active.secs >= 60 ? `${Math.round(active.secs / 60)} min` : `${active.secs}s`} timer` : undefined,
    });

    timer.sync(pub.timer ? pub.timer.n : null, pub.timer?.limitMs ?? 0);

    scr.setHeader(`Card ${pub.index + 1} of ${pub.total}`, ARC_LABEL[active.arc]);
    scr.setPrompt(turnBanner);
    scr.setBody(progressBar, cardView.el, timer.el);

    const saveBtn = bigButton(isSaved ? '♥ Saved' : '♥ Save', () => (ctx.sound('click'), act({ t: 'save' }, viewer)), {
      disabled: !canActLocal,
      sub: isSaved ? 'Kept in favourites' : 'Keep for later',
    });
    saveBtn.classList.add('cl-save-btn');
    if (isSaved) saveBtn.classList.add('saved');
    saveBtn.setAttribute('aria-pressed', String(isSaved));

    const skipBtn = skipButton(() => (ctx.sound('click'), act({ t: 'skip' }, viewer)), {
      label: 'Skip',
      sub: 'Move on gently',
      disabled: !canActLocal,
    });

    const nextLabel = isLast ? (pub.eyeContactFinale ? 'Continue to finale' : 'Finish') : 'Next';

    scr.setFooter(
      bigButton(nextLabel, () => (ctx.sound('click'), act({ t: 'next' }, viewer)), {
        variant: 'primary',
        disabled: !canActLocal,
      }),
      buttonRow(saveBtn, skipBtn),
    );
  }

  function render(view: CloserView, viewer: Seat | null): void {
    const { pub } = view;
    lastPub = pub;
    if (pub.index === 0 && pub.completedCount === 0 && pub.skippedCount === 0 && pub.savedIds.length === 0) {
      sessionSynced.clear();
    }
    syncSavedStore(pub);

    if (pub.phase === 'over') {
      renderOver(pub);
    } else if (pub.phase === 'finale') {
      renderFinale(pub, viewer);
    } else {
      renderCard(pub, viewer);
    }
  }

  return {
    update(view, viewer, _canAct) {
      render(view, viewer);
    },
    destroy() {
      lastPub = null;
      timer.destroy();
      scr.destroy();
    },
  };
}
