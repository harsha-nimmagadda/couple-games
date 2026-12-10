import { fill } from '../../couple/content';
import { CardView, heatBadge, skipButton, Timer } from '../../couple/ui';
import { avatar, bigButton, injectStyle, note, PartyScreen, revealList } from '../../party/kit';
import { h } from '../../ui/dom';
import type { GameUI, Seat, UICtx } from '../types';
import { CARD_BY_ID, ROUND_TYPES } from './cards';
import type { SlowBurnAction, SlowBurnPriv, SlowBurnPub, SlowBurnSettings, SlowBurnView } from './engine';

const CSS = `
.sb .sb-top {
  display: flex; flex-direction: column; align-items: center; gap: 8px;
  padding: 12px 14px; border-radius: 22px; background: var(--panel); border: 1px solid var(--border-soft);
}
.sb .sb-type-row {
  display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap;
}
.sb .sb-type-icon { font-size: 1.45rem; line-height: 1; }
.sb .sb-type-title {
  font-family: var(--font-display); font-size: 1.35rem; font-weight: 900; color: var(--text);
}
.sb .sb-roles {
  display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap;
  font-size: .95rem; font-weight: 800; color: var(--gold); text-align: center;
}
.sb .sb-scores {
  display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap;
  font-size: .85rem; font-weight: 800; color: var(--dim);
}
.sb .sb-score-pill {
  display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px 3px 4px;
  border-radius: 999px; background: rgba(255, 255, 255, .06); border: 1px solid var(--border-soft);
  color: var(--text);
}

.sb .sb-timer-stage {
  position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center;
  padding: 10px 8px; border-radius: 26px; overflow: hidden; flex: none;
}
.sb .sb-glow {
  position: absolute; width: 220px; height: 220px; border-radius: 50%; pointer-events: none;
  background: radial-gradient(circle, rgba(255, 92, 138, .26) 0%, rgba(245, 194, 107, .12) 48%, transparent 72%);
  opacity: .55; transform: scale(.94);
  animation: sb-breathe 4.4s ease-in-out infinite;
}
@keyframes sb-breathe {
  0%, 100% { opacity: .45; transform: scale(.94); }
  50% { opacity: .92; transform: scale(1.07); }
}
.sb .sb-timer-stage .cu-timer {
  width: 152px; height: 152px; margin: 0; position: relative; z-index: 1;
}
.sb .sb-timer-stage .cu-timer-text { font-size: 2rem; }
.sb .sb-ready-ring {
  position: relative; z-index: 1; width: 120px; height: 120px; border-radius: 50%;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
  background: var(--panel-solid); border: 6px solid rgba(255, 92, 138, .45);
}
.sb .sb-ready-time {
  font-family: var(--font-display); font-size: 1.7rem; font-weight: 900; font-variant-numeric: tabular-nums; color: var(--text);
}
.sb .sb-ready-lbl { font-size: .78rem; font-weight: 800; color: var(--dim); text-transform: uppercase; letter-spacing: .08em; }

.sb .sb-steps {
  display: flex; flex-direction: column; gap: 8px; padding: 12px 14px; border-radius: 20px;
  background: rgba(255, 92, 138, .09); border: 1.5px solid rgba(255, 92, 138, .32);
}
.sb .sb-steps-head {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
}
.sb .sb-steps-badge {
  font-size: .82rem; font-weight: 900; text-transform: uppercase; letter-spacing: .08em; color: var(--gold);
}
.sb .sb-step-dots { display: flex; gap: 5px; align-items: center; }
.sb .sb-dot {
  width: 10px; height: 10px; border-radius: 50%; background: rgba(255, 255, 255, .18);
  transition: transform .2s, opacity .2s;
}
.sb .sb-dot.done { background: var(--good); opacity: .75; }
.sb .sb-dot.now { background: var(--accent); transform: scale(1.25); }
.sb .sb-step-text {
  font-family: var(--font-display); font-size: 1.12rem; font-weight: 800; line-height: 1.3; color: var(--text);
}
.sb .sb-rule-pill {
  font-size: .82rem; font-weight: 700; color: var(--dim);
}

.sb .sb-heat-bar {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
  padding: 8px 12px; border-radius: 16px; background: rgba(255, 255, 255, .04); border: 1px solid var(--border-soft);
}
.sb .sb-heat-info { display: flex; align-items: center; gap: 8px; font-size: .85rem; font-weight: 700; color: var(--dim); }
.sb .sb-heat-btns { display: flex; gap: 6px; }
.sb .sb-heat-btns .btn.tiny { min-height: 36px; font-size: .82rem; }

.sb .sb-followup {
  padding: 16px; border-radius: 22px; background: var(--panel-solid);
  border: 2px solid var(--gold); text-align: center;
  display: flex; flex-direction: column; gap: 6px;
}
.sb .sb-followup-lbl {
  font-size: .8rem; font-weight: 900; text-transform: uppercase; letter-spacing: .1em; color: var(--gold);
}
.sb .sb-followup-text {
  font-family: var(--font-display); font-size: 1.18rem; font-weight: 800; line-height: 1.3; color: var(--text);
}

.sb .sb-tokens {
  display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; font-size: .86rem; font-weight: 800; color: var(--gold);
}
.sb .sb-token-pill {
  padding: 4px 10px; border-radius: 999px; background: rgba(245, 194, 107, .12); border: 1px solid rgba(245, 194, 107, .3);
}
.sb .sb-token-hint { width: 100%; text-align: center; font-size: .8rem; font-weight: 600; color: var(--dim); }
.sb .sb-options { display: grid; gap: 10px; }
.sb .sb-option {
  display: block; width: 100%; text-align: left; padding: 14px 16px; border-radius: 18px; cursor: pointer;
  background: var(--panel); border: 2px solid var(--border-soft); color: var(--text); font: inherit; font-size: 1rem; font-weight: 700;
  line-height: 1.35;
}
.sb .sb-option:hover, .sb .sb-option:focus-visible { border-color: var(--accent); outline: none; }
.sb .sb-option .sb-option-meta { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; font-size: .78rem; color: var(--dim); }
.sb .sb-favours { text-align: center; font-weight: 800; color: var(--gold); margin-top: 10px; }

@media (max-width: 400px) {
  .sb .sb-timer-stage .cu-timer { width: 134px; height: 134px; }
  .sb .sb-timer-stage .cu-timer-text { font-size: 1.75rem; }
  .sb .sb-ready-ring { width: 106px; height: 106px; }
  .sb .sb-type-title { font-size: 1.2rem; }
}
@media (prefers-reduced-motion: reduce) {
  .sb .sb-glow { animation: none; opacity: .65; transform: none; }
}
`;

function formatSecs(secs: number): string {
  if (secs >= 60) {
    const m = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${m}:${String(rem).padStart(2, '0')}`;
  }
  return `${secs}s`;
}

export function createUI(ctx: UICtx<SlowBurnAction, SlowBurnSettings>): GameUI<SlowBurnPub, SlowBurnPriv> {
  injectStyle('slow-burn', CSS);
  const scr = new PartyScreen(ctx.mount, { className: 'sb' });
  const cardView = new CardView();
  const rewardView = new CardView();
  const timer = new Timer({ onDone: () => ctx.sound('claim') });
  let lastCardId: string | null = null;
  let lastStepKey: string | null = null;

  const actAs = (a: SlowBurnAction, seat: Seat) => ctx.act(a, seat);
  const anyLocalSeat = (): Seat => ctx.localSeats[0] ?? 0;

  function nameOf(seat: 0 | 1): string {
    return ctx.players[seat]?.name ?? ctx.settings.couple.partners[seat].name;
  }

  function scoreStrip(pub: SlowBurnPub): HTMLElement {
    return h(
      'div',
      { class: 'sb-scores' },
      h('span', { text: 'Willpower:' }),
      ...([0, 1] as const).map((s) =>
        h(
          'span',
          { class: 'sb-score-pill' },
          avatar(nameOf(s), s, 'sm'),
          h('span', { text: `${nameOf(s)} ${pub.scores[s]}` }),
        ),
      ),
    );
  }

  function tokenStrip(pub: SlowBurnPub): HTMLElement | null {
    if (pub.forfeits[0] === 0 && pub.forfeits[1] === 0) return null;
    return h(
      'div',
      { class: 'sb-tokens' },
      ...([0, 1] as const).map((s) =>
        pub.forfeits[s] > 0
          ? h('span', { class: 'sb-token-pill', text: `🎟️ ${nameOf(s)}: ${pub.forfeits[s]} Partner's choice` })
          : null,
      ),
      h('span', { class: 'sb-token-hint', text: "Spend one on your partner's turn to pick their card" }),
    );
  }

  function heatControlBar(pub: SlowBurnPub): HTMLElement {
    const up = h('button', {
      class: 'btn tiny',
      text: '🔥 Turn up',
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
      { class: 'sb-heat-bar' },
      h('div', { class: 'sb-heat-info' }, h('span', { text: 'Heat:' }), heatBadge(pub.heat)),
      h('div', { class: 'sb-heat-btns' }, down, up),
    );
  }

  function stepPanel(pub: SlowBurnPub, steps: readonly string[]): HTMLElement {
    const idx = Math.max(0, Math.min(steps.length - 1, pub.stepIndex));
    const stepText = fill(steps[idx]!, ctx.settings.couple, pub.actor);
    const isCountdown = pub.card?.deck === 'countdown-tease';
    return h(
      'div',
      { class: 'sb-steps' },
      h(
        'div',
        { class: 'sb-steps-head' },
        h('span', { class: 'sb-steps-badge', text: `Step ${idx + 1} of ${steps.length}` }),
        h(
          'div',
          { class: 'sb-step-dots', attrs: { 'aria-hidden': 'true' } },
          ...steps.map((_, i) =>
            h('span', { class: `sb-dot${i < idx ? ' done' : i === idx ? ' now' : ''}` }),
          ),
        ),
      ),
      h('div', { class: 'sb-step-text', text: stepText }),
      isCountdown ? h('div', { class: 'sb-rule-pill', text: 'No going further until the timer ends.' }) : null,
    );
  }

  function brokeSubtext(deck: string, actorName: string, resisterName: string): string {
    switch (deck) {
      case 'massage':
        return `Tap if ${resisterName} reached back or couldn't hold back (+1 to ${actorName})`;
      case 'look-only':
        return `Tap if ${resisterName} looked away or reached out (+1 to ${actorName})`;
      case 'statue':
        return `Tap if ${resisterName} moved (+1 to ${actorName})`;
      case 'countdown-tease':
        return `Tap if ${resisterName} gave in before zero (+1 to ${actorName})`;
      default:
        return `Tap if ${resisterName} reacted or broke (+1 to ${actorName})`;
    }
  }

  function render(view: SlowBurnView, _viewer: Seat | null, _canAct: boolean): void {
    const { pub } = view;
    const couple = ctx.settings.couple;
    const actorName = nameOf(pub.actor);
    const resister: 0 | 1 = pub.actor === 0 ? 1 : 0;
    const resisterName = nameOf(resister);
    const roundText = `Round ${pub.round} of ${pub.rounds}`;

    if (pub.phase === 'over' || pub.phase === 'reward') {
      timer.sync(null, 0);
      lastCardId = null;
      lastStepKey = null;

      const tied = pub.scores[0] === pub.scores[1];
      const winnerName = nameOf(pub.rewardActor);
      const rawReward = pub.rewardCard ? CARD_BY_ID.get(pub.rewardCard.id) : undefined;
      if (pub.rewardCard && rawReward) {
        rewardView.set({
          id: pub.rewardCard.id,
          heat: pub.rewardCard.heat,
          label: tied ? "Shared Winner's Request" : `Winner's Request · ${winnerName}`,
          text: fill(rawReward.text, couple, pub.rewardActor),
          sub: tied ? 'Tied willpower — enjoy this together' : `${winnerName} earned this request`,
        });
      }

      if (pub.phase === 'reward') {
        scr.setHeader('Final Reward', "Winner's Request");
        scr.setPrompt(
          h(
            'div',
            { class: 'pk-prompt tone-good' },
            h('div', { class: 'pk-prompt-label', text: 'Slow Burn Complete' }),
            h('div', { class: 'pk-prompt-main', text: tied ? 'Tied Willpower!' : `${winnerName} wins!` }),
            h('div', { class: 'pk-prompt-sub', text: `${nameOf(0)} ${pub.scores[0]} – ${pub.scores[1]} ${nameOf(1)}` }),
          ),
        );
        scr.setBody(pub.rewardCard ? rewardView.el : note('All rounds complete!'));
        scr.setFooter(
          bigButton('Done · Finish match', () => (ctx.sound('win'), actAs({ t: 'done' }, anyLocalSeat())), {
            variant: 'good',
          }),
        );
        return;
      }

      // phase === 'over'
      scr.setHeader('Game over', pub.endReason === 'empty' ? 'Deck finished' : 'Finished');
      scr.setPrompt(
        h(
          'div',
          { class: 'pk-prompt tone-good' },
          h('div', { class: 'pk-prompt-label', text: 'Slow Burn' }),
          h('div', { class: 'pk-prompt-main', text: tied ? 'Draw!' : `${winnerName} wins!` }),
          h('div', { class: 'pk-prompt-sub', text: `Willpower: ${pub.scores[0]} – ${pub.scores[1]}` }),
        ),
      );
      const favours = ([0, 1] as const)
        .filter((s) => pub.forfeits[s] > 0)
        .map((s) =>
          h('p', { class: 'sb-favours', text: `🎟️ ${nameOf(s)} can claim ${pub.forfeits[s]} favour${pub.forfeits[s] === 1 ? '' : 's'} tonight` }),
        );
      scr.setBody(
        pub.rewardCard ? rewardView.el : null,
        ...favours,
        revealList(ctx.players, [
          { label: nameOf(0), value: `${pub.scores[0]} Willpower`, seat: 0, highlight: pub.scores[0] >= pub.scores[1] },
          { label: nameOf(1), value: `${pub.scores[1]} Willpower`, seat: 1, highlight: pub.scores[1] >= pub.scores[0] },
        ]),
      );
      scr.setFooter();
      return;
    }

    const active = pub.card!;
    const meta = ROUND_TYPES[active.deck];
    const rawCard = CARD_BY_ID.get(active.id);
    const filledText = rawCard ? fill(rawCard.text, couple, pub.actor) : active.id;

    if (active.id !== lastCardId) {
      lastCardId = active.id;
      lastStepKey = null;
      ctx.sound('deal');
    }

    const topBanner = h(
      'div',
      { class: 'sb-top' },
      h(
        'div',
        { class: 'sb-type-row' },
        h('span', { class: 'sb-type-icon', text: meta.icon, attrs: { 'aria-hidden': 'true' } }),
        h('span', { class: 'sb-type-title', text: meta.label }),
        heatBadge(active.heat),
      ),
      h('div', { class: 'sb-roles', text: `${actorName} teases · ${resisterName} resists` }),
      scoreStrip(pub),
    );

    scr.setHeader(roundText, meta.label);
    scr.setPrompt(topBanner);

    if (pub.phase === 'choosing') {
      timer.sync(null, 0);
      scr.setHeader(roundText, "Partner's choice");
      const chooser = pub.chooser ?? resister;
      const options = pub.options ?? view.priv?.options ?? null;
      if (ctx.localSeats.includes(chooser) && options) {
        const list = h(
          'div',
          { class: 'sb-options' },
          ...options.map((id) => {
            const c = CARD_BY_ID.get(id);
            return h(
              'button',
              {
                class: 'sb-option',
                attrs: { type: 'button' },
                on: { click: () => (ctx.sound('flip'), actAs({ t: 'pickFor', id }, chooser)) },
              },
              h('span', { class: 'sb-option-meta' }, c ? heatBadge(c.heat) : null, c?.secs ? h('span', { text: formatSecs(c.secs) }) : null),
              h('span', { text: c ? fill(c.text, couple, pub.actor) : id }),
            );
          }),
        );
        scr.setBody(note(`🎟️ ${nameOf(chooser)}, pick the card ${actorName} has to do:`), list, heatControlBar(pub));
      } else {
        scr.setBody(
          note(`🎟️ ${nameOf(chooser)} spent a Partner's choice token and is picking your card…`, { pulse: true }),
          heatControlBar(pub),
          tokenStrip(pub),
        );
      }
      scr.setFooter();
      return;
    }

    if (pub.phase === 'ready') {
      timer.sync(null, 0);
      cardView.set({
        id: active.id,
        heat: active.heat,
        label: `${meta.icon} ${meta.label}`,
        text: filledText,
        sub: [
          active.chosenBy !== undefined ? `🎟️ Chosen by ${nameOf(active.chosenBy)}` : '',
          active.stepsCount > 0
            ? `${active.stepsCount} guided steps · ${formatSecs(active.secs)}`
            : `${formatSecs(active.secs)} timed round`,
        ]
          .filter(Boolean)
          .join(' · '),
      });

      const timerStage = h(
        'div',
        { class: 'sb-timer-stage' },
        h('div', { class: 'sb-glow', attrs: { 'aria-hidden': 'true' } }),
        h(
          'div',
          { class: 'sb-ready-ring' },
          h('span', { class: 'sb-ready-time', text: formatSecs(active.secs) }),
          h('span', { class: 'sb-ready-lbl', text: 'Ready' }),
        ),
      );

      // The resister may spend a Partner's choice token now to pick the teaser's card.
      const spendBtn =
        ctx.localSeats.includes(resister) && pub.forfeits[resister] > 0
          ? bigButton(
              `🎟️ ${ctx.mode === 'pass' ? `${resisterName}: use` : 'Use'} Partner's choice (${pub.forfeits[resister]} left)`,
              () => (ctx.sound('shuffle'), actAs({ t: 'spend' }, resister)),
            )
          : null;
      const skipSeatReady: Seat = ctx.localSeats.includes(pub.actor) ? pub.actor : anyLocalSeat();

      scr.setBody(timerStage, cardView.el, heatControlBar(pub), tokenStrip(pub));
      scr.setFooter(
        bigButton('Start timer', () => (ctx.sound('start'), actAs({ t: 'start' }, anyLocalSeat())), {
          variant: 'primary',
          sub: `${formatSecs(active.secs)} · ${resisterName} holds`,
        }),
        spendBtn,
        skipButton(() => (ctx.sound('click'), actAs({ t: 'skip' }, skipSeatReady)), {
          label: 'Skip',
          sub:
            active.chosenBy !== undefined
              ? `${nameOf(active.chosenBy)} gets the token back`
              : `No points · gives ${nameOf(skipSeatReady === 0 ? 1 : 0)} a "Partner's choice" token`,
        }),
      );
      return;
    }

    if (pub.phase === 'active') {
      timer.sync(pub.timer ? pub.timer.n : null, pub.timer?.limitMs ?? 0);

      const stepKey = `${active.id}:${pub.stepIndex}`;
      if (lastStepKey !== null && lastStepKey !== stepKey && active.stepsCount > 1) {
        ctx.sound('turn');
      }
      lastStepKey = stepKey;

      cardView.set({
        id: active.id,
        heat: active.heat,
        label: `${meta.icon} ${meta.label}`,
        text: filledText,
        sub:
          active.deck === 'look-only'
            ? 'Hold the gaze without touching — describe what you love when it ends'
            : active.deck === 'countdown-tease'
              ? 'No going further until the timer ends'
              : undefined,
      });

      const timerStage = h(
        'div',
        { class: 'sb-timer-stage' },
        h('div', { class: 'sb-glow', attrs: { 'aria-hidden': 'true' } }),
        timer.el,
      );

      const stepsEl = rawCard?.steps && rawCard.steps.length > 0 ? stepPanel(pub, rawCard.steps) : null;
      scr.setBody(timerStage, stepsEl, cardView.el);

      const canBreak = ctx.localSeats.includes(resister);
      const skipSeat: Seat = ctx.localSeats.includes(pub.actor) ? pub.actor : canBreak ? resister : anyLocalSeat();

      scr.setFooter(
        canBreak
          ? bigButton('I broke!', () => (ctx.sound('hit'), actAs({ t: 'broke' }, resister)), {
              variant: 'danger',
              sub: brokeSubtext(active.deck, actorName, resisterName),
            })
          : note(`Tease ${resisterName}! Waiting for timer or if ${resisterName} breaks…`, { pulse: true }),
        skipButton(() => (ctx.sound('click'), actAs({ t: 'skip' }, skipSeat)), {
          label: 'Skip',
          sub:
            active.chosenBy !== undefined
              ? `Stop anytime — ${nameOf(active.chosenBy)} gets the token back`
              : `Stop anytime — no points · gives ${nameOf(skipSeat === 0 ? 1 : 0)} a token`,
        }),
      );
      return;
    }

    // phase === 'resolved'
    timer.sync(null, 0);
    lastStepKey = null;
    const held = pub.roundOutcome === 'held';
    const outcomeCard = h(
      'div',
      { class: `pk-prompt ${held ? 'tone-good' : 'tone-secret'}` },
      h('div', { class: 'pk-prompt-label', text: held ? 'Held Steady' : 'Broke!' }),
      h('div', {
        class: 'pk-prompt-main',
        text: held ? `${resisterName} +1 Willpower` : `${actorName} +1 Willpower`,
      }),
      h('div', {
        class: 'pk-prompt-sub',
        text: held
          ? `${resisterName} resisted the full ${formatSecs(active.secs)}.`
          : `${resisterName} reacted — ${actorName} takes the point.`,
      }),
    );

    const followUpEl =
      rawCard?.followUp
        ? h(
            'div',
            { class: 'sb-followup' },
            h('span', { class: 'sb-followup-lbl', text: 'Describe what you love' }),
            h('div', { class: 'sb-followup-text', text: fill(rawCard.followUp, couple, pub.actor) }),
          )
        : null;

    scr.setBody(outcomeCard, followUpEl, heatControlBar(pub));
    const isLast = pub.round >= pub.rounds;
    scr.setFooter(
      bigButton(isLast ? "See Winner's Request" : 'Next round', () => (ctx.sound('flip'), actAs({ t: 'next' }, anyLocalSeat())), {
        variant: 'primary',
      }),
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
