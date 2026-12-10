import { cardSecs, fill } from '../../couple/content';
import { HEATS, type Heat } from '../../couple/setup';
import { CardView, heatBadge, skipButton, Timer } from '../../couple/ui';
import { avatar, bigButton, injectStyle, note, PartyScreen, revealList } from '../../party/kit';
import { h, svgEl } from '../../ui/dom';
import type { GameUI, Seat, UICtx } from '../types';
import { ACTION_BY_ID, formatDiceSentence, TIME_BY_ID, WHERE_BY_ID } from './dice';
import { parseDiceKey, type HeatDiceAction, HeatDicePriv, HeatDicePub, HeatDiceSettings, HeatDiceView } from './engine';
import { WHEEL_BY_ID, WHEEL_SIZE, wheelSecs, wheelText } from './wheel';

const DICE_ANIM_MS = 900;
const WHEEL_ANIM_MS = 2600;

const CSS = `
.hd .hd-turn {
  display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap;
  padding: 10px 14px; border-radius: 20px; background: var(--panel); border: 1px solid var(--border-soft);
}
.hd .hd-turn-name { font-family: var(--font-display); font-size: 1.2rem; font-weight: 900; color: var(--text); }
.hd .hd-turn-sub { font-size: .88rem; color: var(--dim); font-weight: 700; }
.hd .hd-heat-bar {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
  padding: 8px 12px; border-radius: 16px; background: rgba(255, 255, 255, .04); border: 1px solid var(--border-soft);
}
.hd .hd-heat-info { display: flex; align-items: center; gap: 8px; font-size: .88rem; font-weight: 700; color: var(--dim); }
.hd .hd-heat-btns { display: flex; gap: 6px; }
.hd .hd-tokens {
  display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; font-size: .86rem; font-weight: 800; color: var(--gold);
}
.hd .hd-token-pill {
  padding: 4px 10px; border-radius: 999px; background: rgba(245, 194, 107, .12); border: 1px solid rgba(245, 194, 107, .3);
}
.hd .hd-token-hint { flex-basis: 100%; text-align: center; font-weight: 600; color: var(--dim); }
.hd .hd-options { display: grid; gap: 10px; }
.hd .hd-option {
  display: block; width: 100%; text-align: left; padding: 12px 14px; border-radius: 16px; cursor: pointer;
  background: var(--panel); border: 1.5px solid var(--border-soft); color: var(--text); font: inherit; font-weight: 700;
}
.hd .hd-option:hover, .hd .hd-option:focus-visible { border-color: var(--accent); outline: none; }
.hd .hd-option .hd-option-meta { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; font-size: .78rem; color: var(--dim); }
.hd .hd-favours { text-align: center; font-weight: 800; color: var(--gold); margin-top: 10px; }

/* ---- Three chunky dice ---- */
.hd .hd-dice-tray {
  display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; width: 100%;
  perspective: 800px;
}
.hd .hd-die {
  --die-heat: var(--accent);
  position: relative;
  display: flex; flex-direction: column; align-items: center; justify-content: space-between;
  min-height: 112px; padding: 10px 8px 12px;
  border-radius: 22px;
  background: linear-gradient(165deg, rgba(255, 255, 255, .11), rgba(26, 10, 20, .86));
  border: 2.5px solid var(--die-heat);
  box-shadow: 0 6px 0 rgba(12, 2, 8, .75), 0 0 18px color-mix(in srgb, var(--die-heat) 26%, transparent);
  text-align: center;
  transform-origin: center center;
}
.hd .hd-die-tag {
  font-size: .78rem; font-weight: 900; text-transform: uppercase; letter-spacing: .09em;
  color: var(--die-heat);
}
.hd .hd-die-face {
  font-family: var(--font-display); font-size: clamp(.95rem, 3.6vw, 1.2rem); font-weight: 900;
  line-height: 1.15; color: var(--text); overflow-wrap: anywhere;
  margin: auto 0;
}
.hd .hd-die-pips {
  display: flex; gap: 4px; opacity: .7;
}
.hd .hd-die-pip {
  width: 6px; height: 6px; border-radius: 50%; background: var(--die-heat);
}
.hd .hd-die.rolling {
  animation: hd-tumble .88s cubic-bezier(.22, 1.28, .36, 1) both;
}
.hd .hd-die.rolling:nth-child(2) { animation-delay: .08s; }
.hd .hd-die.rolling:nth-child(3) { animation-delay: .16s; }
.hd .hd-die.rolling .hd-die-face {
  animation: hd-face-pop .88s ease-out both;
}
@keyframes hd-tumble {
  0%   { transform: translateY(0) rotate(0deg) scale(1); }
  22%  { transform: translateY(-18px) rotate(-18deg) scale(1.08); }
  48%  { transform: translateY(4px) rotate(14deg) scale(.94); }
  72%  { transform: translateY(-8px) rotate(-6deg) scale(1.04); }
  100% { transform: translateY(0) rotate(0deg) scale(1); }
}
@keyframes hd-face-pop {
  0%, 55% { opacity: .25; transform: scale(.82); }
  100%    { opacity: 1; transform: scale(1); }
}

/* ---- Spinning SVG Wheel ---- */
.hd .hd-wheel-wrap {
  position: relative; width: min(100%, 312px); aspect-ratio: 1; margin: 2px auto;
  display: flex; align-items: center; justify-content: center;
}
.hd .hd-wheel-pointer {
  position: absolute; top: -6px; left: 50%; transform: translateX(-50%);
  width: 28px; height: 28px; z-index: 2;
  filter: drop-shadow(0 3px 4px rgba(0, 0, 0, .65));
}
.hd .hd-wheel-svg {
  width: 100%; height: 100%; overflow: visible;
  filter: drop-shadow(0 8px 20px rgba(10, 2, 8, .65));
}
.hd .hd-wheel-rotor {
  transform-box: view-box;
  transform-origin: 170px 170px;
  transition: transform 2.55s cubic-bezier(.12, .85, .18, 1);
}
.hd .hd-wheel-rotor.idle {
  transition: none;
}

@media (prefers-reduced-motion: reduce) {
  .hd .hd-die.rolling,
  .hd .hd-die.rolling .hd-die-face {
    animation-duration: .01ms;
    animation-delay: 0s;
  }
  .hd .hd-wheel-rotor {
    transition-duration: .01ms;
  }
}
`;

function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function wedgePath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const [x1, y1] = polar(cx, cy, r, startDeg);
  const [x2, y2] = polar(cx, cy, r, endDeg);
  return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

function truncateLabel(s: string, max = 16): string {
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

export function createUI(ctx: UICtx<HeatDiceAction, HeatDiceSettings>): GameUI<HeatDicePub, HeatDicePriv> {
  injectStyle('heat-dice', CSS);
  const scr = new PartyScreen(ctx.mount, { className: 'hd' });
  const cardView = new CardView();
  const timer = new Timer({ onDone: () => ctx.sound('claim') });

  // Persistent Dice Tray
  const dieEls = [0, 1, 2].map((idx) => {
    const tag = h('span', { class: 'hd-die-tag', text: idx === 0 ? 'Action' : idx === 1 ? 'Where' : 'Time' });
    const face = h('span', { class: 'hd-die-face', text: '?' });
    const pips = h('span', { class: 'hd-die-pips' }, h('i', { class: 'hd-die-pip' }), h('i', { class: 'hd-die-pip' }), h('i', { class: 'hd-die-pip' }));
    const el = h('div', { class: 'hd-die' }, tag, face, pips);
    return { el, tag, face };
  });
  const diceTray = h('div', { class: 'hd-dice-tray' }, ...dieEls.map((d) => d.el));

  // Persistent Wheel SVG
  const wheelRotor = svgEl('g', { class: 'hd-wheel-rotor' });
  const outerRing = svgEl('circle', {
    cx: 170,
    cy: 170,
    r: 158,
    fill: '#1a0a14',
    stroke: '#f5c26b',
    'stroke-width': 4,
  });
  const centerHub = svgEl('circle', {
    cx: 170,
    cy: 170,
    r: 26,
    fill: '#2b0f22',
    stroke: '#f5c26b',
    'stroke-width': 3.5,
  });
  const hubDot = svgEl('circle', { cx: 170, cy: 170, r: 8, fill: '#ff5c8a' });
  const wheelSvg = svgEl(
    'svg',
    { class: 'hd-wheel-svg', viewBox: '0 0 340 340', 'aria-label': 'Prize wheel' },
    outerRing,
    wheelRotor,
    centerHub,
    hubDot,
  );
  const pointerSvg = svgEl(
    'svg',
    { class: 'hd-wheel-pointer', viewBox: '0 0 32 32', 'aria-hidden': 'true' },
    svgEl('path', {
      d: 'M16 30 L4 6 Q16 0 28 6 Z',
      fill: '#f5c26b',
      stroke: '#1a0a14',
      'stroke-width': 3,
    }),
  );
  const wheelWrap = h('div', { class: 'hd-wheel-wrap' }, pointerSvg, wheelSvg);

  let lastRollN = -1;
  let wheelDeg = 0;
  let lastWedgeKey = '';
  let animTimer: ReturnType<typeof setTimeout> | null = null;
  let lastPub: HeatDicePub | null = null;
  let lastViewer: Seat | null = null;

  const actAs = (a: HeatDiceAction, seat: Seat) => ctx.act(a, seat);
  const anyLocalSeat = (): Seat => ctx.localSeats[0] ?? 0;

  function clearAnimTimer(): void {
    if (animTimer !== null) {
      clearTimeout(animTimer);
      animTimer = null;
    }
  }

  function syncWheelWedges(wedges: readonly string[], highlightIndex: number | null, couple: HeatDiceSettings['couple'], actor: 0 | 1): void {
    const key = `${wedges.join(',')}|${highlightIndex ?? ''}|${actor}|${couple.words}`;
    if (key === lastWedgeKey) return;
    lastWedgeKey = key;

    const nodes: SVGElement[] = [];
    const step = 360 / WHEEL_SIZE;
    for (let i = 0; i < wedges.length; i++) {
      const card = WHEEL_BY_ID.get(wedges[i]!);
      const startDeg = -90 - step / 2 + i * step;
      const endDeg = startDeg + step;
      const centerDeg = -90 + i * step;
      const isWinner = highlightIndex === i;
      const heatColor = card ? HEATS[card.heat].color : '#ff5c8a';
      const fillColor = i % 2 === 0 ? '#381229' : '#4a1836';

      nodes.push(
        svgEl('path', {
          d: wedgePath(170, 170, 155, startDeg, endDeg),
          fill: isWinner ? heatColor : fillColor,
          'fill-opacity': isWinner ? '0.92' : '1',
          stroke: isWinner ? '#fff5f8' : 'rgba(255, 168, 200, .28)',
          'stroke-width': isWinner ? '2.5' : '1.4',
        }),
      );

      // Small heat dot near rim
      const [dx, dy] = polar(170, 170, 146, centerDeg);
      nodes.push(
        svgEl('circle', {
          cx: dx.toFixed(1),
          cy: dy.toFixed(1),
          r: '3.2',
          fill: isWinner ? '#1a0a14' : heatColor,
        }),
      );

      const labelRaw = card ? fill(card.label, couple, actor) : '?';
      const label = truncateLabel(labelRaw, 14);
      const norm = ((centerDeg % 360) + 360) % 360;
      const leftHalf = norm > 90 && norm < 270;
      const rot = leftHalf ? centerDeg + 180 : centerDeg;
      const textEl = svgEl('text', {
        x: leftHalf ? '-140' : '140',
        y: '4',
        fill: isWinner ? '#1a0a14' : '#fff5f8',
        'font-size': '12.5',
        'font-weight': '800',
        'font-family': 'var(--font-display)',
        'text-anchor': leftHalf ? 'start' : 'end',
        transform: `translate(170 170) rotate(${rot})`,
      });
      textEl.textContent = label;
      nodes.push(textEl);
    }
    wheelRotor.replaceChildren(...nodes);
  }

  function tokenStrip(pub: HeatDicePub): HTMLElement | null {
    if (pub.forfeits[0] === 0 && pub.forfeits[1] === 0) return null;
    return h(
      'div',
      { class: 'hd-tokens' },
      ...([0, 1] as const).map((s) =>
        pub.forfeits[s] > 0
          ? h('span', { class: 'hd-token-pill', text: `🎟️ ${ctx.players[s]?.name ?? `Partner ${s + 1}`}: ${pub.forfeits[s]} Partner's choice` })
          : null,
      ),
      h('span', { class: 'hd-token-hint', text: "Spend one on your partner's turn to pick their card" }),
    );
  }

  function heatControlBar(pub: HeatDicePub): HTMLElement {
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
      { class: 'hd-heat-bar' },
      h('div', { class: 'hd-heat-info' }, h('span', { text: 'Current heat:' }), heatBadge(pub.heat)),
      h('div', { class: 'hd-heat-btns' }, down, up),
    );
  }

  function chosenText(by: 0 | 1 | undefined): string {
    return by === undefined ? '' : ` · 🎟️ Chosen by ${ctx.players[by]?.name ?? ctx.settings.couple.partners[by].name}`;
  }

  function optionButton(pub: HeatDicePub, id: string, chooser: Seat): HTMLElement {
    const couple = ctx.settings.couple;
    let heat: Heat = pub.heat;
    let secs: number | null = null;
    let text = id;
    const k = parseDiceKey(id);
    if (pub.mode === 'dice' && k) {
      const act = ACTION_BY_ID.get(k.a)!;
      const wh = WHERE_BY_ID.get(k.w)!;
      const tm = TIME_BY_ID.get(k.t)!;
      heat = Math.max(act.heat, wh.heat, tm.heat) as Heat;
      secs = cardSecs(tm.secs, couple);
      text = formatDiceSentence(act, wh, tm, couple, pub.actor);
    } else {
      const card = WHEEL_BY_ID.get(id);
      if (card) {
        heat = card.heat;
        secs = wheelSecs(card, couple);
        text = fill(wheelText(card, couple), couple, pub.actor);
      }
    }
    return h(
      'button',
      { class: 'hd-option', attrs: { type: 'button' }, on: { click: () => (ctx.sound('flip'), actAs({ t: 'pickFor', id }, chooser)) } },
      h('span', { class: 'hd-option-meta' }, heatBadge(heat), secs ? h('span', { text: `${secs}s` }) : null),
      h('span', { text }),
    );
  }

  function renderDiceResult(pub: HeatDicePub, animating: boolean): void {
    const couple = ctx.settings.couple;
    const d = pub.dice!;
    const act = ACTION_BY_ID.get(d.actionId);
    const wh = WHERE_BY_ID.get(d.whereId);
    const tm = TIME_BY_ID.get(d.timeId);

    const faces = [
      { label: act ? fill(act.label, couple, pub.actor) : '?', heat: act?.heat ?? pub.heat },
      { label: wh ? fill(wh.label, couple, pub.actor) : '?', heat: wh?.heat ?? pub.heat },
      { label: tm ? tm.label : `${d.secs}s`, heat: tm?.heat ?? pub.heat },
    ];
    for (let i = 0; i < 3; i++) {
      const f = faces[i]!;
      const el = dieEls[i]!;
      el.face.textContent = f.label;
      el.el.style.setProperty('--die-heat', HEATS[f.heat as Heat].color);
    }

    const actorName = ctx.players[pub.actor]?.name ?? couple.partners[pub.actor].name;
    const sentence = act && wh && tm ? formatDiceSentence(act, wh, tm, couple, pub.actor) : 'Roll complete!';

    cardView.set({
      id: `dice-${pub.rollN}-${animating ? 'wait' : 'done'}`,
      heat: d.heat,
      label: `Heat Dice · ${actorName}`,
      text: animating ? 'Rolling the dice…' : sentence,
      sub: animating ? undefined : `${d.secs}-second turn${chosenText(d.chosenBy)}`,
    });
  }

  function renderWheelResult(pub: HeatDicePub, animating: boolean): void {
    const couple = ctx.settings.couple;
    const pick = pub.wheelPick!;
    const card = WHEEL_BY_ID.get(pick.id);
    const actorName = ctx.players[pub.actor]?.name ?? couple.partners[pub.actor].name;

    if (pub.wheelWedges) {
      syncWheelWedges(pub.wheelWedges, animating ? null : pick.index, couple, pub.actor);
    }

    const text = card ? fill(wheelText(card, couple), couple, pub.actor) : pick.id;
    const title = card ? fill(card.label, couple, pub.actor) : 'Wheel spin';
    cardView.set({
      id: `wheel-${pub.rollN}-${animating ? 'wait' : 'done'}`,
      heat: pick.heat,
      label: animating ? `Spinning · ${actorName}` : `${title} · ${actorName}`,
      text: animating ? 'Spinning the wheel…' : text,
      sub: animating ? undefined : `${pick.secs ? `${pick.secs}-second round` : ''}${chosenText(pick.chosenBy)}`.replace(/^ · /, '') || undefined,
    });
  }

  function render(view: HeatDiceView, viewer: Seat | null, _canAct: boolean): void {
    const { pub } = view;
    lastPub = pub;
    lastViewer = viewer;
    const couple = ctx.settings.couple;
    const actorName = ctx.players[pub.actor]?.name ?? couple.partners[pub.actor].name;
    const partnerSeat: Seat = pub.actor === 0 ? 1 : 0;
    const partnerName = ctx.players[partnerSeat]?.name ?? couple.partners[partnerSeat].name;
    const roundText = pub.rounds === 'endless' ? `Round ${pub.round}` : `Round ${pub.round} of ${pub.rounds}`;

    if (pub.phase === 'over') {
      clearAnimTimer();
      timer.sync(null, 0);
      scr.setHeader('Game over', pub.endReason === 'empty' ? 'No matching cards' : 'Finished');
      scr.setPrompt(
        h(
          'div',
          { class: 'pk-prompt tone-good' },
          h('div', { class: 'pk-prompt-label', text: 'Heat Dice' }),
          h('div', { class: 'pk-prompt-main', text: 'All done!' }),
          h('div', { class: 'pk-prompt-sub', text: `${pub.completed[0] + pub.completed[1]} turns completed` }),
        ),
      );
      const favours = ([0, 1] as const)
        .filter((q) => pub.forfeits[q] > 0)
        .map((q) => h('p', { class: 'hd-favours', text: `🎟️ ${ctx.players[q]?.name ?? `Partner ${q + 1}`} can claim ${pub.forfeits[q]} favour${pub.forfeits[q] === 1 ? '' : 's'} tonight` }));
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
      { class: 'hd-turn' },
      avatar(actorName, pub.actor, 'md'),
      h('span', { class: 'hd-turn-name', text: `${actorName}'s turn` }),
      h('span', {
        class: 'hd-turn-sub',
        text:
          pub.phase === 'ready'
            ? pub.mode === 'dice'
              ? 'Ready to roll'
              : 'Ready to spin'
            : pub.phase === 'choosing'
              ? `${partnerName} is choosing`
              : couple.apart
              ? 'Your remote turn'
              : `With ${partnerName}`,
      }),
    );

    if (pub.phase === 'ready') {
      clearAnimTimer();
      timer.sync(null, 0);
      lastRollN = pub.rollN;
      const heatColor = HEATS[pub.heat].color;

      if (pub.mode === 'dice') {
        for (const d of dieEls) {
          d.el.classList.remove('rolling');
          d.face.textContent = '?';
          d.el.style.setProperty('--die-heat', heatColor);
        }
      } else if (pub.wheelWedges) {
        wheelRotor.classList.add('idle');
        syncWheelWedges(pub.wheelWedges, null, couple, pub.actor);
      }

      const myTurn = ctx.localSeats.includes(pub.actor);
      const endBtn =
        pub.rounds === 'endless'
          ? bigButton('End game', () => actAs({ t: 'end' }, anyLocalSeat()), { variant: 'ghost' })
          : null;

      scr.setHeader(roundText, pub.mode === 'dice' ? 'Roll' : 'Spin');
      scr.setPrompt(turnBanner);
      scr.setBody(
        pub.mode === 'dice' ? diceTray : wheelWrap,
        heatControlBar(pub),
        tokenStrip(pub),
        note(
          myTurn
            ? `${actorName}, tap ${pub.mode === 'dice' ? 'Roll dice' : 'Spin wheel'}!`
            : `Waiting for ${actorName} to ${pub.mode === 'dice' ? 'roll' : 'spin'}…`,
          { pulse: !myTurn },
        ),
      );

      if (myTurn) {
        scr.setFooter(
          bigButton(
            pub.mode === 'dice' ? 'Roll dice' : 'Spin wheel',
            () => {
              ctx.sound(pub.mode === 'dice' ? 'shuffle' : 'flip');
              actAs({ t: 'roll' }, pub.actor);
            },
            { variant: 'primary' },
          ),
          endBtn,
        );
      } else {
        scr.setFooter(endBtn);
      }
      return;
    }

    if (pub.phase === 'choosing') {
      clearAnimTimer();
      timer.sync(null, 0);
      scr.setHeader(roundText, "Partner's choice");
      scr.setPrompt(turnBanner);
      const chooser: Seat = pub.chooser ?? partnerSeat;
      const options = pub.options ?? view.priv?.options ?? null;
      if (ctx.localSeats.includes(chooser) && options) {
        const chooserName = ctx.players[chooser]?.name ?? couple.partners[chooser].name;
        scr.setBody(
          note(`🎟️ ${chooserName}, pick what ${actorName} has to do:`),
          h('div', { class: 'hd-options' }, ...options.map((id) => optionButton(pub, id, chooser))),
          heatControlBar(pub),
        );
      } else {
        scr.setBody(note(`🎟️ ${partnerName} spent a Partner's choice token and is picking your card…`, { pulse: true }), heatControlBar(pub), tokenStrip(pub));
      }
      scr.setFooter();
      return;
    }

    // phase === 'result'
    const isFreshRoll = pub.rollN !== lastRollN;
    if (isFreshRoll) {
      lastRollN = pub.rollN;
      clearAnimTimer();

      if (pub.mode === 'dice') {
        for (const d of dieEls) d.el.classList.remove('rolling');
        // Force reflow once so consecutive rolls replay CSS keyframe cleanly.
        void diceTray.offsetWidth;
        for (const d of dieEls) d.el.classList.add('rolling');
        ctx.sound('shuffle');
        timer.sync(null, 0);
        renderDiceResult(pub, true);
        animTimer = setTimeout(() => {
          animTimer = null;
          if (!lastPub || lastPub.phase !== 'result' || lastPub.rollN !== pub.rollN) return;
          ctx.sound('deal');
          renderDiceResult(lastPub, false);
          timer.sync(lastPub.timer ? lastPub.timer.n : null, lastPub.timer?.limitMs ?? 0);
        }, DICE_ANIM_MS);
      } else if (pub.wheelPick) {
        wheelRotor.classList.remove('idle');
        void wheelWrap.getBoundingClientRect();
        const step = 360 / WHEEL_SIZE;
        const jitter = ((pub.rollN * 13) % 15) - 7;
        const targetMod = (360 - pub.wheelPick.index * step + jitter + 360) % 360;
        const curMod = ((wheelDeg % 360) + 360) % 360;
        const delta = (targetMod - curMod + 360) % 360;
        wheelDeg += 5 * 360 + delta;
        wheelRotor.style.transform = `rotate(${wheelDeg}deg)`;
        ctx.sound('flip');
        timer.sync(null, 0);
        renderWheelResult(pub, true);
        animTimer = setTimeout(() => {
          animTimer = null;
          if (!lastPub || lastPub.phase !== 'result' || lastPub.rollN !== pub.rollN) return;
          ctx.sound('deal');
          renderWheelResult(lastPub, false);
          timer.sync(lastPub.timer ? lastPub.timer.n : null, lastPub.timer?.limitMs ?? 0);
        }, WHEEL_ANIM_MS);
      }
    } else if (animTimer === null) {
      if (pub.mode === 'dice') renderDiceResult(pub, false);
      else renderWheelResult(pub, false);
      timer.sync(pub.timer ? pub.timer.n : null, pub.timer?.limitMs ?? 0);
    }

    scr.setHeader(roundText, pub.mode === 'dice' ? 'Rolled' : 'Landed');
    scr.setPrompt(turnBanner);
    scr.setBody(
      pub.mode === 'dice' ? diceTray : wheelWrap,
      cardView.el,
      timer.el,
      heatControlBar(pub),
      tokenStrip(pub),
    );

    const canSkip = ctx.localSeats.includes(pub.actor);
    const doneSeat = ctx.mode === 'pass' ? partnerSeat : (lastViewer ?? anyLocalSeat());

    const chosen = (pub.dice ?? pub.wheelPick)?.chosenBy !== undefined;
    const spendBtn =
      !chosen && ctx.localSeats.includes(partnerSeat) && pub.forfeits[partnerSeat] > 0
        ? bigButton(
            `🎟️ ${ctx.mode === 'pass' ? `${partnerName}: use` : 'Use'} Partner's choice (${pub.forfeits[partnerSeat]} left)`,
            () => (ctx.sound('shuffle'), actAs({ t: 'spend' }, partnerSeat)),
            { variant: 'ghost' },
          )
        : null;

    scr.setFooter(
      spendBtn,
      bigButton('Done', () => (ctx.sound('claim'), actAs({ t: 'done' }, doneSeat)), { variant: 'good' }),
      canSkip
        ? skipButton(() => (ctx.sound('click'), actAs({ t: 'skip' }, pub.actor)), {
            label: 'Skip',
            sub: chosen ? `${partnerName} gets the token back` : `Gives ${partnerName} a "Partner's choice" token`,
          })
        : null,
    );
  }

  return {
    update(view, viewer, canAct) {
      render(view, viewer, canAct);
    },
    destroy() {
      clearAnimTimer();
      timer.destroy();
      scr.destroy();
    },
  };
}
