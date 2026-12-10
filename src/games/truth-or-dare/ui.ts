import { CardView, heatBadge, skipButton, Timer } from '../../couple/ui';
import { avatar, bigButton, buttonRow, injectStyle, note, PartyScreen, revealList } from '../../party/kit';
import { h } from '../../ui/dom';
import type { GameUI, Seat, UICtx } from '../types';
import { CARD_BY_ID } from './cards';
import type { ToDAction, ToDPriv, ToDPub, ToDSettings, ToDView } from './engine';
import { fill } from '../../couple/content';

const CSS = `
.tod .tod-turn {
  display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap;
  padding: 10px 14px; border-radius: 20px; background: var(--panel); border: 1px solid var(--border-soft);
}
.tod .tod-turn-name { font-family: var(--font-display); font-size: 1.25rem; font-weight: 900; color: var(--text); }
.tod .tod-turn-sub { font-size: .88rem; color: var(--dim); font-weight: 700; }
.tod .tod-heat-bar {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
  padding: 8px 12px; border-radius: 16px; background: rgba(255, 255, 255, .04); border: 1px solid var(--border-soft);
}
.tod .tod-heat-info { display: flex; align-items: center; gap: 8px; font-size: .88rem; font-weight: 700; color: var(--dim); }
.tod .tod-heat-btns { display: flex; gap: 6px; }
.tod .tod-tokens {
  display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; font-size: .86rem; font-weight: 800; color: var(--gold);
}
.tod .tod-token-pill {
  padding: 4px 10px; border-radius: 999px; background: rgba(245, 194, 107, .12); border: 1px solid rgba(245, 194, 107, .3);
}
.tod .tod-token-hint { width: 100%; text-align: center; font-size: .8rem; font-weight: 600; color: var(--dim); }
.tod .tod-options { display: grid; gap: 10px; }
.tod .tod-option {
  display: block; width: 100%; text-align: left; padding: 14px 16px; border-radius: 18px; cursor: pointer;
  background: var(--panel); border: 2px solid var(--border-soft); color: var(--text); font: inherit; font-size: 1rem; font-weight: 700;
  line-height: 1.35;
}
.tod .tod-option:hover, .tod .tod-option:focus-visible { border-color: var(--accent); outline: none; }
.tod .tod-option .tod-option-meta { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; font-size: .78rem; color: var(--dim); }
.tod .tod-favours { text-align: center; font-weight: 800; color: var(--gold); margin-top: 10px; }
`;

export function createUI(ctx: UICtx<ToDAction, ToDSettings>): GameUI<ToDPub, ToDPriv> {
  injectStyle('truth-or-dare', CSS);
  const scr = new PartyScreen(ctx.mount, { className: 'tod' });
  const cardView = new CardView();
  const timer = new Timer({ onDone: () => ctx.sound('claim') });
  let lastCardId: string | null = null;

  const actAs = (a: ToDAction, seat: Seat) => ctx.act(a, seat);
  const anyLocalSeat = (): Seat => ctx.localSeats[0] ?? 0;

  function tokenStrip(pub: ToDPub): HTMLElement | null {
    if (pub.forfeits[0] === 0 && pub.forfeits[1] === 0) return null;
    return h(
      'div',
      { class: 'tod-tokens' },
      ...([0, 1] as const).map((s) =>
        pub.forfeits[s] > 0
          ? h('span', { class: 'tod-token-pill', text: `🎟️ ${ctx.players[s]?.name ?? `Partner ${s + 1}`}: ${pub.forfeits[s]} Partner's choice` })
          : null,
      ),
      h('span', { class: 'tod-token-hint', text: "Spend one on your partner's turn to pick their dare." }),
    );
  }

  function heatControlBar(pub: ToDPub): HTMLElement {
    const up = h('button', {
      class: 'btn tiny',
      text: '🔥 Turn up the heat',
      attrs: { type: 'button' },
      on: { click: () => actAs({ t: 'heat', delta: 1 }, anyLocalSeat()) },
    });
    up.disabled = pub.heat >= pub.maxHeat;
    const down = h('button', {
      class: 'btn tiny',
      text: '❄️ Cool down',
      attrs: { type: 'button' },
      on: { click: () => actAs({ t: 'heat', delta: -1 }, anyLocalSeat()) },
    });
    down.disabled = pub.heat <= 1;

    return h(
      'div',
      { class: 'tod-heat-bar' },
      h('div', { class: 'tod-heat-info' }, h('span', { text: 'Current heat:' }), heatBadge(pub.heat)),
      h('div', { class: 'tod-heat-btns' }, down, up),
    );
  }

  function render(view: ToDView, viewer: Seat | null, _canAct: boolean): void {
    const { pub } = view;
    const couple = ctx.settings.couple;
    const actorName = ctx.players[pub.actor]?.name ?? couple.partners[pub.actor].name;
    const partnerSeat: Seat = pub.actor === 0 ? 1 : 0;
    const partnerName = ctx.players[partnerSeat]?.name ?? couple.partners[partnerSeat].name;
    const roundText = pub.rounds === 'endless' ? `Round ${pub.round}` : `Round ${pub.round} of ${pub.rounds}`;

    if (pub.phase === 'over') {
      timer.sync(null, 0);
      scr.setHeader('Game over', pub.endReason === 'empty' ? 'Deck finished' : 'Finished');
      scr.setPrompt(
        h(
          'div',
          { class: 'pk-prompt tone-good' },
          h('div', { class: 'pk-prompt-label', text: 'Truth or Dare' }),
          h('div', { class: 'pk-prompt-main', text: 'All done!' }),
          h('div', { class: 'pk-prompt-sub', text: `${pub.completed[0] + pub.completed[1]} cards completed` }),
        ),
      );
      const favours = ([0, 1] as const)
        .filter((s) => pub.forfeits[s] > 0)
        .map((s) => h('p', { class: 'tod-favours', text: `🎟️ ${ctx.players[s]?.name ?? `Partner ${s + 1}`} can claim ${pub.forfeits[s]} favour${pub.forfeits[s] === 1 ? '' : 's'} tonight` }));
      scr.setBody(
        revealList(ctx.players, [
          { label: `${ctx.players[0]?.name ?? 'Partner 1'}`, value: `${pub.completed[0]} done · ${pub.forfeits[0]} 🎟️`, seat: 0 },
          { label: `${ctx.players[1]?.name ?? 'Partner 2'}`, value: `${pub.completed[1]} done · ${pub.forfeits[1]} 🎟️`, seat: 1 },
        ]),
        ...favours,
      );
      scr.setFooter();
      return;
    }

    const turnBanner = h(
      'div',
      { class: 'tod-turn' },
      avatar(actorName, pub.actor, 'md'),
      h('span', { class: 'tod-turn-name', text: `${actorName}'s turn` }),
      h('span', {
        class: 'tod-turn-sub',
        text: pub.phase === 'pick' ? 'Truth or Dare?' : pub.phase === 'choosing' ? `${partnerName} is choosing` : pub.card?.kind === 'truth' ? `Answer ${partnerName}` : 'Your dare',
      }),
    );

    if (pub.phase === 'choosing') {
      lastCardId = null;
      timer.sync(null, 0);
      scr.setHeader(roundText, "Partner's choice");
      scr.setPrompt(turnBanner);
      const chooser = pub.chooser ?? partnerSeat;
      const options = pub.options ?? view.priv?.options ?? null;
      const iChoose = ctx.localSeats.includes(chooser) && !!options;
      if (iChoose) {
        const list = h(
          'div',
          { class: 'tod-options' },
          ...options!.map((id) => {
            const c = CARD_BY_ID.get(id);
            return h(
              'button',
              { class: 'tod-option', attrs: { type: 'button' }, on: { click: () => (ctx.sound('flip'), actAs({ t: 'pickFor', id }, chooser)) } },
              h('span', { class: 'tod-option-meta' }, c ? heatBadge(c.heat) : null, c?.secs ? h('span', { text: `${c.secs}s` }) : null),
              h('span', { text: c ? fill(c.text, couple, pub.actor) : id }),
            );
          }),
        );
        scr.setBody(note(`🎟️ ${partnerName}, pick the dare ${actorName} has to do:`), list, heatControlBar(pub));
      } else {
        scr.setBody(note(`🎟️ ${partnerName} spent a Partner's choice token and is picking your dare…`, { pulse: true }), heatControlBar(pub), tokenStrip(pub));
      }
      scr.setFooter();
      return;
    }

    if (pub.phase === 'pick') {
      lastCardId = null;
      timer.sync(null, 0);
      scr.setHeader(roundText, 'Choose');
      scr.setPrompt(turnBanner);
      scr.setBody(heatControlBar(pub), tokenStrip(pub), note(ctx.localSeats.includes(pub.actor) ? `${actorName}, pick Truth, Dare, or Surprise me.` : `Waiting for ${actorName} to pick…`, { pulse: !ctx.localSeats.includes(pub.actor) }));

      const myTurn = ctx.localSeats.includes(pub.actor);
      // The partner may spend a Partner's choice token now to pick this turn's dare.
      const spendBtn =
        ctx.localSeats.includes(partnerSeat) && pub.forfeits[partnerSeat] > 0
          ? bigButton(
              `🎟️ ${ctx.mode === 'pass' ? `${partnerName}: use` : 'Use'} Partner's choice (${pub.forfeits[partnerSeat]} left)`,
              () => (ctx.sound('shuffle'), actAs({ t: 'spend' }, partnerSeat)),
              { variant: 'ghost' },
            )
          : null;
      const endBtn =
        pub.rounds === 'endless'
          ? bigButton('End game', () => actAs({ t: 'end' }, anyLocalSeat()), { variant: 'ghost' })
          : null;
      if (myTurn) {
        scr.setFooter(
          buttonRow(
            bigButton('Truth', () => (ctx.sound('flip'), actAs({ t: 'choose', kind: 'truth' }, pub.actor)), { variant: 'primary' }),
            bigButton('Dare', () => (ctx.sound('flip'), actAs({ t: 'choose', kind: 'dare' }, pub.actor)), { variant: 'primary' }),
          ),
          bigButton('Surprise me', () => (ctx.sound('shuffle'), actAs({ t: 'choose', kind: 'random' }, pub.actor))),
          spendBtn,
          endBtn,
        );
      } else {
        scr.setFooter(spendBtn, endBtn);
      }
      return;
    }

    // phase === 'card'
    const active = pub.card!;
    const rawCard = CARD_BY_ID.get(active.id);
    const filledText = rawCard ? fill(rawCard.text, couple, pub.actor) : active.id;
    const isTruth = active.kind === 'truth';
    if (active.id !== lastCardId) {
      lastCardId = active.id;
      ctx.sound('deal');
    }

    cardView.set({
      id: active.id,
      heat: active.heat,
      label: isTruth ? `Truth · ${actorName}` : `Dare · ${actorName}`,
      text: filledText,
      sub: isTruth
        ? `Answer out loud, then ${partnerName} taps Answered.`
        : [active.chosenBy !== undefined ? `🎟️ Chosen by ${partnerName}` : '', active.secs ? `${active.secs}-second dare` : ''].filter(Boolean).join(' · ') || undefined,
    });

    scr.setHeader(roundText, isTruth ? 'Truth' : 'Dare');
    scr.setPrompt(turnBanner);
    timer.sync(pub.timer ? pub.timer.n : null, pub.timer?.limitMs ?? 0);
    scr.setBody(cardView.el, timer.el, heatControlBar(pub), tokenStrip(pub));

    const canSkip = ctx.localSeats.includes(pub.actor);
    const doneLabel = isTruth ? 'Answered' : 'Done';
    const doneSeat = ctx.mode === 'pass' ? partnerSeat : (viewer ?? anyLocalSeat());

    scr.setFooter(
      bigButton(doneLabel, () => (ctx.sound('claim'), actAs({ t: 'done' }, doneSeat)), { variant: 'good' }),
      canSkip
        ? skipButton(() => (ctx.sound('click'), actAs({ t: 'skip' }, pub.actor)), {
            label: 'Skip',
            sub: active.chosenBy !== undefined ? `${partnerName} gets the token back` : `Gives ${partnerName} a "Partner's choice" token`,
          })
        : null,
    );
  }

  return {
    update(view, viewer, canAct) {
      render(view, viewer, canAct);
    },
    destroy() {
      timer.destroy();
      scr.destroy();
    },
  };
}
