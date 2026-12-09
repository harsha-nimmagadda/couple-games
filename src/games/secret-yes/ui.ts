import { fill } from '../../couple/content';
import { HEATS } from '../../couple/setup';
import { heatBadge } from '../../couple/ui';
import { avatar, bigButton, buttonRow, injectStyle, note, PartyScreen, promptCard } from '../../party/kit';
import { h } from '../../ui/dom';
import type { GameUI, Seat, UICtx } from '../types';
import { CATEGORY_MAP, DESIRE_BY_ID } from './desires';
import type { Choice, RevealedMatch, SecretYesAction, SecretYesPriv, SecretYesPub, SecretYesSettings, SecretYesView } from './engine';
import { clearSavedOverlaps, findNewMatches, loadSavedOverlaps, saveOverlaps, type SavedOverlaps } from './history';

const CSS = `
.sy .sy-prog-wrap {
  display: flex; flex-direction: column; gap: 6px;
}
.sy .sy-prog-meta {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
  font-size: .86rem; font-weight: 700; color: var(--dim);
}
.sy .sy-prog-track {
  width: 100%; height: 10px; border-radius: 999px; background: rgba(255, 255, 255, .1); overflow: hidden;
}
.sy .sy-prog-fill {
  height: 100%; border-radius: 999px; background: linear-gradient(90deg, var(--accent), var(--gold));
  transition: width .2s ease-out;
}
.sy .sy-card-meta {
  display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
}
.sy .sy-pill {
  display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 999px;
  font-size: .8rem; font-weight: 800; background: rgba(255, 255, 255, .08); color: var(--text);
}
.sy .sy-pill.role {
  background: rgba(245, 194, 107, .16); color: var(--gold); border: 1px solid rgba(245, 194, 107, .35);
}
.sy .sy-pill.prev {
  background: rgba(61, 220, 132, .16); color: var(--good); border: 1px solid rgba(61, 220, 132, .35);
}
.sy .sy-pill.new {
  background: rgba(245, 194, 107, .22); color: var(--gold); border: 1px solid rgba(245, 194, 107, .45);
}
.sy .sy-choice-picked {
  outline: 3px solid var(--gold); outline-offset: 2px;
}
.sy .sy-back-row {
  display: flex; justify-content: center;
}
.sy .sy-wait-list {
  display: flex; flex-direction: column; gap: 8px;
}
.sy .sy-wait-row {
  display: flex; align-items: center; gap: 10px; padding: 10px 14px;
  border-radius: 18px; background: var(--panel); border: 1px solid var(--border-soft);
}
.sy .sy-wait-name { flex: 1; font-weight: 800; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sy .sy-wait-stat { font-weight: 800; font-size: .9rem; color: var(--gold); }
.sy .sy-new-banner {
  padding: 10px 14px; border-radius: 16px; text-align: center; font-weight: 800; font-size: .92rem;
  background: rgba(245, 194, 107, .15); border: 1px solid rgba(245, 194, 107, .38); color: var(--gold);
}
.sy .sy-tabs {
  display: flex; gap: 8px;
}
.sy .sy-tab {
  flex: 1; min-height: 44px; padding: 8px 12px; border-radius: 14px; font-weight: 800; font-size: .9rem;
  border: 2px solid var(--border-soft); background: var(--input-bg); color: var(--dim);
}
.sy .sy-tab.on {
  border-color: var(--gold); background: rgba(245, 194, 107, .16); color: var(--gold);
}
.sy .sy-sec-head {
  font-size: .84rem; font-weight: 900; text-transform: uppercase; letter-spacing: .08em;
  color: var(--gold); margin: 4px 0 2px;
}
.sy .sy-sec-head.maybe { color: var(--dim); }
.sy .sy-match-list {
  display: flex; flex-direction: column; gap: 8px;
}
.sy .sy-match {
  display: flex; align-items: center; gap: 10px; padding: 12px 12px 12px 14px;
  border-radius: 18px; background: var(--panel); border: 2px solid var(--border-soft);
  transition: border-color .15s, background .15s;
}
.sy .sy-match.yes { border-left: 5px solid var(--good); }
.sy .sy-match.maybe { border-left: 5px solid var(--gold); }
.sy .sy-match.starred { border-color: var(--gold); background: rgba(245, 194, 107, .11); }
.sy .sy-match-main {
  flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px;
}
.sy .sy-match-text {
  font-weight: 800; font-size: 1rem; line-height: 1.32; color: var(--text); overflow-wrap: anywhere;
}
.sy .sy-star {
  flex: none; min-width: 48px; min-height: 48px; padding: 6px 10px; border-radius: 14px;
  border: 2px solid var(--border); background: var(--input-bg); color: var(--dim);
  display: inline-flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px;
  font-size: 1.15rem; font-weight: 900; line-height: 1;
}
.sy .sy-star.on {
  border-color: var(--gold); background: rgba(245, 194, 107, .2); color: var(--gold);
}
.sy .sy-star-lbl { font-size: .75rem; font-weight: 800; }
.sy .sy-priv-box {
  padding: 10px 14px; border-radius: 16px; text-align: center; font-size: .9rem; font-weight: 700;
  color: var(--dim); background: rgba(255, 255, 255, .04); border: 1px dashed var(--border-soft);
}
.sy .sy-save-bar {
  display: flex; flex-direction: column; gap: 6px; padding: 12px; border-radius: 18px;
  background: rgba(255, 255, 255, .04); border: 1px solid var(--border-soft);
}
.sy .sy-save-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.sy .sy-save-row > .btn { flex: 1 1 180px; }
.sy .sy-save-hint { font-size: .8rem; color: var(--dim); text-align: center; margin: 0; }
`;

const CHOICE_LABEL: Record<Choice, string> = {
  yes: 'Yes 🔥',
  maybe: 'Maybe 🤔',
  no: 'No 🙅',
};

export function createUI(ctx: UICtx<SecretYesAction, SecretYesSettings>): GameUI<SecretYesPub, SecretYesPriv> {
  injectStyle('secret-yes', CSS);
  const scr = new PartyScreen(ctx.mount, { className: 'sy' });

  let lastCardKey = '';
  let enteredReveal = false;
  let tonightOnly = false;
  let baselineSaved: SavedOverlaps | null = null;
  let savedThisRound = false;
  let latestView: SecretYesView | null = null;
  let latestViewer: Seat | null = null;

  const partnerName = (seat: Seat): string =>
    ctx.players[seat]?.name ?? ctx.settings.couple.partners[seat as 0 | 1]?.name ?? `Partner ${seat + 1}`;

  const actSeat = (viewer: Seat | null): Seat => viewer ?? ctx.localSeats[0] ?? 0;

  function renderAnswering(pub: SecretYesPub, priv: SecretYesPriv | null, viewer: Seat | null): void {
    const couple = ctx.settings.couple;
    const seat = actSeat(viewer);
    const otherSeat: Seat = seat === 0 ? 1 : 0;

    if (!priv || pub.done[seat]) {
      scr.setHeader('Answered', 'Waiting');
      scr.setPrompt(
        promptCard('Your answers are locked in', 'All set!', {
          sub: 'Your "No" answers stay 100% private — only overlaps will ever be shown.',
          tone: 'good',
        }),
      );
      scr.setBody(
        h(
          'div',
          { class: 'sy-wait-list' },
          ...([0, 1] as const).map((s) =>
            h(
              'div',
              { class: 'sy-wait-row' },
              avatar(partnerName(s), s, 'sm'),
              h('span', { class: 'sy-wait-name', text: s === seat && ctx.localSeats.length === 1 ? `${partnerName(s)} (You)` : partnerName(s) }),
              h('span', {
                class: 'sy-wait-stat',
                text: pub.done[s] ? `${pub.total}/${pub.total} ✓` : `${pub.answered[s]}/${pub.total}`,
              }),
            ),
          ),
        ),
        note(`Waiting for ${partnerName(otherSeat)} to finish…`, { pulse: true }),
      );
      scr.setFooter();
      return;
    }

    if (priv.itemId === null) {
      lastCardKey = '';
      scr.setHeader(`${priv.total} of ${priv.total}`, 'Ready');
      scr.setPrompt(
        promptCard('All answered!', `${priv.total} / ${priv.total} ready`, {
          sub:
            ctx.mode === 'pass'
              ? `Lock in your answers, then hand the phone to ${partnerName(otherSeat)}.`
              : 'Lock in your answers to reveal only what you both said Yes or Maybe to.',
          tone: 'secret',
        }),
      );
      scr.setBody(
        note('Nothing is revealed until both partners finish. Any "No" stays strictly private.'),
      );
      scr.setFooter(
        bigButton(
          ctx.mode === 'pass' ? `Lock in & pass to ${partnerName(otherSeat)}` : 'Lock in my answers',
          () => {
            ctx.sound('claim');
            ctx.act({ t: 'lock' }, seat);
          },
          { variant: 'good' },
        ),
        priv.index > 0
          ? bigButton(
              '← Review last item',
              () => {
                ctx.sound('click');
                ctx.act({ t: 'back' }, seat);
              },
              { variant: 'ghost' },
            )
          : null,
      );
      return;
    }

    const item = DESIRE_BY_ID.get(priv.itemId);
    const cat = item ? CATEGORY_MAP.get(item.category) : undefined;
    const text = item ? fill(item.text, couple, seat as 0 | 1) : priv.itemId;
    const cardKey = `${seat}:${priv.index}:${priv.itemId}`;
    if (cardKey !== lastCardKey) {
      lastCardKey = cardKey;
      ctx.sound('deal');
    }

    const pct = priv.total > 0 ? Math.round(((priv.index + 1) / priv.total) * 100) : 0;
    const progFill = h('div', { class: 'sy-prog-fill' });
    progFill.style.width = `${pct}%`;
    const progressBar = h(
      'div',
      { class: 'sy-prog-wrap' },
      h(
        'div',
        { class: 'sy-prog-meta' },
        h('span', { text: `${partnerName(seat)}: ${priv.index + 1} of ${priv.total}` }),
        ctx.mode === 'online'
          ? h('span', {
              text: pub.done[otherSeat]
                ? `${partnerName(otherSeat)}: Done ✓`
                : `${partnerName(otherSeat)}: ${pub.answered[otherSeat]}/${pub.total}`,
            })
          : null,
      ),
      h('div', { class: 'sy-prog-track' }, progFill),
    );

    const heat = item?.heat ?? 1;
    const meta = HEATS[heat];
    const card = h(
      'div',
      { class: `cu-card heat-${heat}` },
      h(
        'div',
        { class: 'cu-card-top' },
        h('span', { class: 'cu-card-label', text: cat ? `${cat.emoji} ${cat.label}` : 'Desire' }),
        heatBadge(heat),
      ),
      h('div', { class: 'cu-card-text', text }),
      h(
        'div',
        { class: 'sy-card-meta' },
        item?.role === 'give'
          ? h('span', { class: 'sy-pill role', text: `You doing this for ${partnerName(otherSeat)}` })
          : item?.role === 'receive'
            ? h('span', { class: 'sy-pill role', text: `${partnerName(otherSeat)} doing this for you` })
            : null,
        priv.choice ? h('span', { class: 'sy-pill prev', text: `Saved: ${CHOICE_LABEL[priv.choice]}` }) : null,
      ),
    );
    card.style.setProperty('--heat', meta.color);

    const submitChoice = (choice: Choice) => {
      ctx.sound(choice === 'yes' ? 'claim' : 'click');
      ctx.act({ t: 'answer', itemId: priv.itemId!, choice }, seat);
    };

    const yesBtn = bigButton('Yes 🔥', () => submitChoice('yes'), { variant: 'good', sub: 'I want this' });
    const maybeBtn = bigButton('Maybe 🤔', () => submitChoice('maybe'), { variant: 'primary', sub: 'Open to it' });
    const noBtn = bigButton('No 🙅', () => submitChoice('no'), { variant: 'ghost', sub: 'Stays private' });
    if (priv.choice === 'yes') yesBtn.classList.add('sy-choice-picked');
    if (priv.choice === 'maybe') maybeBtn.classList.add('sy-choice-picked');
    if (priv.choice === 'no') noBtn.classList.add('sy-choice-picked');

    scr.setHeader(`${priv.index + 1} / ${priv.total}`, cat ? `${cat.emoji} ${cat.label}` : 'Secret Yes');
    scr.setPrompt();
    scr.setBody(progressBar, card);
    scr.setFooter(
      buttonRow(yesBtn, maybeBtn),
      noBtn,
      priv.index > 0
        ? h(
            'div',
            { class: 'sy-back-row' },
            h('button', {
              class: 'btn small ghost',
              text: '← Back to previous',
              attrs: { type: 'button' },
              on: {
                click: () => {
                  ctx.sound('click');
                  ctx.act({ t: 'back' }, seat);
                },
              },
            }),
          )
        : null,
    );
  }

  function renderMatchRow(m: RevealedMatch, pub: SecretYesPub, newKeys: Set<string>, seat: Seat): HTMLElement {
    const couple = ctx.settings.couple;
    const item = DESIRE_BY_ID.get(m.itemId);
    const cat = item ? CATEGORY_MAP.get(item.category) : undefined;
    const text = item ? fill(item.matchText ?? item.text, couple, m.giver) : m.key;
    const starred = pub.tonight.includes(m.key);
    const isOver = pub.phase === 'over';
    const giverName = partnerName(m.giver);
    const recvName = partnerName(m.giver === 0 ? 1 : 0);

    const starBtn = h(
      'button',
      {
        class: `sy-star${starred ? ' on' : ''}`,
        attrs: {
          type: 'button',
          'aria-pressed': String(starred),
          'aria-label': starred ? 'Remove from Tonight shortlist' : 'Add to Tonight shortlist',
        },
        on: {
          click: () => {
            ctx.sound('chip');
            ctx.act({ t: 'star', key: m.key }, seat);
          },
        },
      },
      h('span', { text: starred ? '⭐' : '☆' }),
      h('span', { class: 'sy-star-lbl', text: 'Tonight' }),
    );
    starBtn.disabled = isOver;

    return h(
      'div',
      { class: `sy-match ${m.tier}${starred ? ' starred' : ''}` },
      h(
        'div',
        { class: 'sy-match-main' },
        h(
          'div',
          { class: 'sy-card-meta' },
          cat ? h('span', { class: 'sy-pill', text: `${cat.emoji} ${cat.label}` }) : null,
          item ? heatBadge(item.heat) : null,
          item?.role ? h('span', { class: 'sy-pill role', text: `${giverName} → ${recvName}` }) : null,
          newKeys.has(m.key) ? h('span', { class: 'sy-pill new', text: '✨ New' }) : null,
        ),
        h('div', { class: 'sy-match-text', text }),
      ),
      starBtn,
    );
  }

  function renderReveal(pub: SecretYesPub, viewer: Seat | null): void {
    if (!enteredReveal) {
      enteredReveal = true;
      baselineSaved = loadSavedOverlaps();
      if (pub.phase === 'reveal') ctx.sound('claim');
    }

    const seat = actSeat(viewer);
    const isOver = pub.phase === 'over';

    if (pub.endReason === 'empty') {
      scr.setHeader('No items', 'Empty');
      scr.setPrompt(
        promptCard('Secret Yes', 'No matching items', {
          sub: 'No desires matched your current heat, limit, and category filters.',
          tone: 'normal',
        }),
      );
      scr.setBody(note('Try raising heat, picking more categories, or relaxing a filter.'));
      scr.setFooter();
      return;
    }

    if (pub.endReason === 'left' && (!pub.done[0] || !pub.done[1])) {
      scr.setHeader('Ended early', 'Private');
      scr.setPrompt(
        promptCard('Secret Yes', 'Match ended early', {
          sub: 'A partner disconnected before both finished — all answers stayed private.',
          tone: 'normal',
        }),
      );
      scr.setBody();
      scr.setFooter();
      return;
    }

    const newKeys = findNewMatches(pub.matches, baselineSaved);
    const yesMatches = pub.matches.filter((m) => m.tier === 'yes');
    const maybeMatches = pub.matches.filter((m) => m.tier === 'maybe');

    const shownList = tonightOnly ? pub.matches.filter((m) => pub.tonight.includes(m.key)) : pub.matches;
    const shownYes = shownList.filter((m) => m.tier === 'yes');
    const shownMaybe = shownList.filter((m) => m.tier === 'maybe');

    scr.setHeader(
      isOver ? 'Finished' : 'Reveal',
      `${pub.matches.length} overlap${pub.matches.length === 1 ? '' : 's'}`,
    );

    if (pub.matches.length === 0) {
      scr.setPrompt(
        promptCard('All done', 'No overlaps this time', {
          sub: `${pub.privateCount} item${pub.privateCount === 1 ? '' : 's'} stayed private.`,
          tone: 'normal',
        }),
      );
    } else {
      scr.setPrompt(
        promptCard(
          'Mutual desires',
          `${pub.matches.length} overlap${pub.matches.length === 1 ? '' : 's'}`,
          {
            sub: `${yesMatches.length} both Yes · ${maybeMatches.length} worth talking about · ${pub.privateCount} private`,
            tone: 'good',
          },
        ),
      );
    }

    const bodyNodes: (HTMLElement | null)[] = [];

    if (baselineSaved && newKeys.size > 0) {
      bodyNodes.push(
        h('div', {
          class: 'sy-new-banner',
          text: `✨ ${newKeys.size} new match${newKeys.size === 1 ? '' : 'es'} since last time!`,
        }),
      );
    }

    if (pub.matches.length > 0) {
      const rerender = () => {
        if (latestView) render(latestView, latestViewer, !isOver);
      };
      bodyNodes.push(
        h(
          'div',
          { class: 'sy-tabs', attrs: { role: 'tablist' } },
          h('button', {
            class: `sy-tab${!tonightOnly ? ' on' : ''}`,
            text: `All matches (${pub.matches.length})`,
            attrs: { type: 'button', role: 'tab', 'aria-selected': String(!tonightOnly) },
            on: {
              click: () => {
                tonightOnly = false;
                rerender();
              },
            },
          }),
          h('button', {
            class: `sy-tab${tonightOnly ? ' on' : ''}`,
            text: `Tonight ⭐ (${pub.tonight.length})`,
            attrs: { type: 'button', role: 'tab', 'aria-selected': String(tonightOnly) },
            on: {
              click: () => {
                tonightOnly = true;
                rerender();
              },
            },
          }),
        ),
      );

      if (tonightOnly && shownList.length === 0) {
        bodyNodes.push(note('Tap ☆ Tonight on any match to build your shortlist for tonight.'));
      }
      if (shownYes.length > 0) {
        bodyNodes.push(h('div', { class: 'sy-sec-head', text: 'You both want this 🔥' }));
        bodyNodes.push(
          h('div', { class: 'sy-match-list' }, ...shownYes.map((m) => renderMatchRow(m, pub, newKeys, seat))),
        );
      }
      if (shownMaybe.length > 0) {
        bodyNodes.push(h('div', { class: 'sy-sec-head maybe', text: 'Worth talking about' }));
        bodyNodes.push(
          h('div', { class: 'sy-match-list' }, ...shownMaybe.map((m) => renderMatchRow(m, pub, newKeys, seat))),
        );
      }
    }

    bodyNodes.push(
      h('div', {
        class: 'sy-priv-box',
        text: `🔒 ${pub.privateCount} other item${pub.privateCount === 1 ? '' : 's'} stayed private`,
      }),
    );

    if (pub.matches.length > 0) {
      const hasSavedNow = savedThisRound || baselineSaved !== null;
      const saveBtn = h('button', {
        class: `btn small${savedThisRound ? ' good' : ''}`,
        text: savedThisRound ? '✓ Saved on this device' : '💾 Save overlaps on this device',
        attrs: { type: 'button' },
        on: {
          click: () => {
            saveOverlaps(pub.matches);
            savedThisRound = true;
            ctx.sound('claim');
            if (latestView) render(latestView, latestViewer, !isOver);
          },
        },
      });
      saveBtn.disabled = savedThisRound;

      const clearBtn = hasSavedNow
        ? h('button', {
            class: 'btn small ghost',
            text: 'Clear saved',
            attrs: { type: 'button' },
            on: {
              click: () => {
                clearSavedOverlaps();
                baselineSaved = null;
                savedThisRound = false;
                ctx.sound('click');
                if (latestView) render(latestView, latestViewer, !isOver);
              },
            },
          })
        : null;

      bodyNodes.push(
        h(
          'div',
          { class: 'sy-save-bar' },
          h('div', { class: 'sy-save-row' }, saveBtn, clearBtn),
          h('p', {
            class: 'sy-save-hint',
            text: 'Optional · Stored only in this browser (overlaps only — never saves No’s).',
          }),
        ),
      );
    }

    scr.setBody(...bodyNodes);

    if (!isOver) {
      scr.setFooter(
        bigButton(
          'Finish & wrap up',
          () => {
            ctx.sound('win');
            ctx.act({ t: 'finish' }, seat);
          },
          { variant: 'primary' },
        ),
      );
    } else {
      scr.setFooter();
    }
  }

  function render(view: SecretYesView, viewer: Seat | null, _canAct: boolean): void {
    latestView = view;
    latestViewer = viewer;
    const { pub, priv } = view;

    if (pub.phase === 'answer') {
      enteredReveal = false;
      tonightOnly = false;
      savedThisRound = false;
      renderAnswering(pub, priv, viewer);
      return;
    }

    renderReveal(pub, viewer);
  }

  return {
    update(view, viewer, canAct) {
      render(view, viewer, canAct);
    },
    destroy() {
      scr.destroy();
    },
  };
}
