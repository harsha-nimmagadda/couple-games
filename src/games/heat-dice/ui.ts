/**
 * Ember Dice play screen. Three resin dice tumble and settle, then the sentence assembles from their faces; wheel mode
 * is a brass ring that decelerates past its pegs onto the engine's result. A timed card waits for Start, so a
 * Partner's choice token can only be spent before the clock runs.
 *
 * The body is built once from persistent slots (stage, card, timer, extra, heat, tokens) so re-renders never re-insert
 * animated elements; only a slot whose content key changed is rebuilt.
 */
import { cardSecs, fill } from '../../couple/content';
import type { Heat } from '../../couple/setup';
import { heatBadge, skipButton, Timer } from '../../couple/ui';
import { avatar, bigButton, buttonRow, note, PartyScreen } from '../../party/kit';
import { h, svgEl } from '../../ui/dom';
import type { GameUI, Seat, UICtx } from '../types';
import { DIE_TAG, faceOfAction, faceOfTime, faceOfWhere, iconSvg, miniDie, type DieFace, type DieKind, type IconName } from './art';
import { ACTION_BY_ID, formatDiceSentence, TIME_BY_ID, WHERE_BY_ID } from './dice';
import { diceKey, parseDiceKey, type HeatDiceAction, type HeatDicePriv, type HeatDicePub, type HeatDiceSettings, type HeatDiceView } from './engine';
import { rememberCouple, resultsPanel } from './results';
import { sounds } from './sounds';
import { WHEEL_BY_ID, WHEEL_SIZE, wheelSecs, wheelText } from './wheel';

/** Dice tumble until they settle (last die's stagger included). */
const TUMBLE_MS = 980;
/** Dice re-set by a Partner's choice pick. */
const SWAP_MS = 460;
/** Wheel deceleration. */
const SPIN_MS = 3600;
const STEP = 360 / WHEEL_SIZE;

const reducedMotion = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const KINDS: DieKind[] = ['action', 'where', 'time'];
const IDLE_ICON: Record<DieKind, IconName> = { action: 'flame', where: 'heart', time: 'hourglass' };

function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function wedgePath(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const [x1, y1] = polar(cx, cy, r, a0);
  const [x2, y2] = polar(cx, cy, r, a1);
  return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

const clip = (s: string, max: number): string => (s.length > max ? `${s.slice(0, max - 1)}…` : s);

interface DieEl {
  el: HTMLElement;
  body: HTMLElement;
  ico: HTMLElement;
  word: HTMLElement;
  icon: IconName | null;
}

interface CardInfo {
  key: string;
  heat: Heat;
  title: string;
  text: string;
  secs: number | null;
  chosenBy?: 0 | 1;
}

export function createUI(ctx: UICtx<HeatDiceAction, HeatDiceSettings>): GameUI<HeatDicePub, HeatDicePriv> {
  const couple = ctx.settings.couple;
  rememberCouple(couple);
  const mode = ctx.settings.mode;
  const scr = new PartyScreen(ctx.mount, { className: `hd hd-mode-${mode}` });
  const timer = new Timer({ onDone: () => sounds.bell() });

  const nameOf = (seat: Seat): string => ctx.players[seat]?.name ?? couple.partners[seat === 1 ? 1 : 0].name;
  const actAs = (a: HeatDiceAction, seat: Seat) => ctx.act(a, seat);
  const anyLocalSeat = (): Seat => ctx.localSeats[0] ?? 0;

  // ---- timeouts ---------------------------------------------------------------------------------
  let animTimer: ReturnType<typeof setTimeout> | null = null;
  const timers = new Set<ReturnType<typeof setTimeout>>();
  function later(fn: () => void, ms: number): void {
    const t = setTimeout(() => {
      timers.delete(t);
      fn();
    }, ms);
    timers.add(t);
  }
  function clearAnim(): void {
    if (animTimer !== null) clearTimeout(animTimer);
    animTimer = null;
  }

  // ---- turn plate (prompt) ----------------------------------------------------------------------
  const plateAv = h('span', { class: 'hd-plate-av' });
  const plateName = h('span', { class: 'hd-plate-name' });
  const plateSub = h('span', { class: 'hd-plate-sub' });
  // The running countdown lives on the plate, so it is always in view (portrait and short landscape).
  const plate = h('div', { class: 'hd-plate' }, plateAv, h('span', { class: 'hd-plate-text', attrs: { 'aria-live': 'polite' } }, plateName, plateSub), timer.el);
  let plateSeat: Seat | null | undefined;
  function setPlate(seat: Seat | null, name: string, sub: string): void {
    if (seat !== plateSeat) {
      plateSeat = seat;
      plateAv.replaceChildren(seat === null ? iconSvg('flame') : avatar(nameOf(seat), seat, 'md'));
    }
    if (plateName.textContent !== name) plateName.textContent = name;
    if (plateSub.textContent !== sub) plateSub.textContent = sub;
  }
  scr.setPrompt(plate);

  // ---- dice tray --------------------------------------------------------------------------------
  const dice: DieEl[] = KINDS.map((kind) => {
    const ico = h('span', { class: 'hd-die-ico' });
    const word = h('span', { class: 'hd-die-word', text: '?' });
    const body = h('span', { class: 'hd-die-body' }, h('span', { class: 'hd-die-tag', text: DIE_TAG[kind] }), ico, word);
    const el = h('div', { class: 'hd-die', attrs: { 'data-kind': kind } }, body);
    return { el, body, ico, word, icon: null };
  });
  const tray = h('div', { class: 'hd-tray-table', attrs: { role: 'group', 'aria-label': 'Dice' } }, ...dice.map((d) => d.el));

  function setDie(i: number, face: DieFace | null, heat: Heat): void {
    const d = dice[i]!;
    const kind = KINDS[i]!;
    const icon = face?.icon ?? IDLE_ICON[kind];
    if (icon !== d.icon) {
      d.icon = icon;
      d.ico.replaceChildren(iconSvg(icon));
    }
    const word = face?.word ?? '?';
    if (d.word.textContent !== word) d.word.textContent = word;
    d.word.classList.toggle('long', word.length > 10);
    const cls = `hd-die hd-h${face?.heat ?? heat}${face ? '' : ' idle'}`;
    if (d.el.className !== cls) d.el.className = cls;
  }

  function diceFaces(pub: HeatDicePub): [DieFace, DieFace, DieFace] | null {
    const r = pub.dice;
    if (!r) return null;
    const a = ACTION_BY_ID.get(r.actionId);
    const w = WHERE_BY_ID.get(r.whereId);
    const t = TIME_BY_ID.get(r.timeId);
    if (!a || !w || !t) return null;
    return [faceOfAction(a, couple, pub.actor), faceOfWhere(w, couple, pub.actor), faceOfTime(t, r.secs)];
  }

  function paintDice(pub: HeatDicePub): void {
    const faces = pub.phase === 'ready' ? null : diceFaces(pub);
    for (let i = 0; i < 3; i++) setDie(i, faces?.[i] ?? null, pub.heat);
    tray.setAttribute('aria-label', faces ? `Dice: ${faces.map((f, i) => `${DIE_TAG[KINDS[i]!]} ${f.word}`).join(', ')}` : 'Dice, not thrown yet');
  }

  /** Restart a one-shot CSS animation class on the dice bodies. Returns how long to wait before the card shows. */
  function replayDice(cls: 'tumble' | 'swap', ms: number): number {
    if (reducedMotion()) return 0;
    for (const d of dice) d.body.classList.remove('tumble', 'swap');
    void tray.offsetWidth; // one reflow so the keyframes restart
    for (const d of dice) d.body.classList.add(cls);
    later(() => dice.forEach((d) => d.body.classList.remove(cls)), ms + 300);
    return ms;
  }

  // Drag-flick (or tap) the dice to throw them.
  let canThrow = false;
  let pressed = false;
  tray.addEventListener('pointerdown', () => {
    pressed = canThrow;
  });
  tray.addEventListener('pointerup', () => {
    if (!pressed || !canThrow || !lastPub) return;
    pressed = false;
    roll(lastPub);
  });

  // ---- wheel ------------------------------------------------------------------------------------
  const rotor = svgEl('g', { class: 'hd-wheel-rotor' });
  const wheelSvg = svgEl(
    'svg',
    { class: 'hd-wheel-svg', viewBox: '0 0 340 340', role: 'img', 'aria-label': 'Brass wheel' },
    svgEl(
      'defs',
      {},
      svgEl(
        'linearGradient',
        { id: 'hd-brass', x1: '0', y1: '0', x2: '1', y2: '1' },
        svgEl('stop', { offset: '0', 'stop-color': '#f3d488' }),
        svgEl('stop', { offset: '.5', 'stop-color': '#c8963c' }),
        svgEl('stop', { offset: '1', 'stop-color': '#6e4b1c' }),
      ),
      svgEl(
        'radialGradient',
        { id: 'hd-hub', cx: '.4', cy: '.35', r: '.7' },
        svgEl('stop', { offset: '0', 'stop-color': '#ffd28a' }),
        svgEl('stop', { offset: '1', 'stop-color': '#8a5a20' }),
      ),
    ),
    svgEl('circle', { cx: 170, cy: 176, r: 162, fill: '#000', 'fill-opacity': '.45' }),
    svgEl('circle', { cx: 170, cy: 170, r: 159, fill: 'none', stroke: 'url(#hd-brass)', 'stroke-width': 14 }),
    svgEl('circle', { cx: 170, cy: 170, r: 152, fill: '#1a110c' }),
    rotor,
    svgEl('circle', { cx: 170, cy: 170, r: 30, fill: 'url(#hd-hub)', stroke: '#6e4b1c', 'stroke-width': 3 }),
    svgEl('circle', { cx: 170, cy: 170, r: 9, fill: '#2a0e04' }),
  );
  const flapper = svgEl(
    'svg',
    { class: 'hd-wheel-pointer', viewBox: '0 0 32 40', 'aria-hidden': 'true' },
    svgEl('path', { d: 'M16 38 L5 8 Q16 0 27 8 Z', fill: '#e2b45c', stroke: '#2a0e04', 'stroke-width': 2.5 }),
    svgEl('circle', { cx: 16, cy: 9, r: 3.2, fill: '#2a0e04' }),
  );
  const wheelWrap = h('div', { class: 'hd-wheel-wrap' }, wheelSvg, flapper);
  let wheelDeg = 0;
  let wedgeKey = '';
  let rafId: number | null = null;
  rotor.style.transform = 'rotate(0deg)';

  function syncWheel(wedges: readonly string[], highlight: number | null, actor: 0 | 1): void {
    const key = `${wedges.join(',')}|${highlight ?? ''}|${actor}`;
    if (key === wedgeKey) return;
    wedgeKey = key;
    const nodes: SVGElement[] = [];
    for (let i = 0; i < wedges.length; i++) {
      const card = WHEEL_BY_ID.get(wedges[i]!);
      const a0 = -90 - STEP / 2 + i * STEP;
      const mid = -90 + i * STEP;
      const win = highlight === i;
      nodes.push(svgEl('path', { d: wedgePath(170, 170, 151, a0, a0 + STEP), class: `hd-wedge ${win ? 'win' : i % 2 ? 'b' : 'a'}` }));
      // Heat as pips near the rim (count = heat level), so it never relies on colour alone.
      const heat = card?.heat ?? 1;
      for (let p = 0; p < heat; p++) {
        const [px, py] = polar(170, 170, 140 - p * 7, mid);
        nodes.push(svgEl('circle', { cx: px.toFixed(1), cy: py.toFixed(1), r: 2.2, class: win ? 'hd-wpip win' : 'hd-wpip' }));
      }
      const norm = ((mid % 360) + 360) % 360;
      const flip = norm > 90 && norm < 270;
      const t = svgEl('text', {
        x: flip ? -106 : 106,
        y: 4,
        class: win ? 'hd-wlabel win' : 'hd-wlabel',
        'text-anchor': flip ? 'start' : 'end',
        transform: `translate(170 170) rotate(${flip ? mid + 180 : mid})`,
      });
      t.textContent = clip(card ? fill(card.label, couple, actor) : '?', 13);
      nodes.push(t);
    }
    // Brass pegs on the wedge borders turn with the wheel.
    for (let i = 0; i < WHEEL_SIZE; i++) {
      const [px, py] = polar(170, 170, 151, -90 - STEP / 2 + i * STEP);
      nodes.push(svgEl('circle', { cx: px.toFixed(1), cy: py.toFixed(1), r: 4.6, class: 'hd-peg' }));
    }
    rotor.replaceChildren(...nodes);
    const won = highlight !== null ? WHEEL_BY_ID.get(wedges[highlight] ?? '') : undefined;
    wheelSvg.setAttribute('aria-label', won ? `Brass wheel, landed on ${fill(won.label, couple, actor)}` : 'Brass wheel');
  }

  function stopSpin(): void {
    if (rafId !== null) cancelAnimationFrame(rafId);
    rafId = null;
  }

  /** Decelerate onto wedge `index` (top pointer), ticking past the pegs. Returns how long it takes. */
  function spinTo(index: number, rollN: number): number {
    stopSpin();
    const jitter = ((rollN * 13) % 11) - 5;
    const target = (((-index * STEP + jitter) % 360) + 360) % 360;
    const cur = ((wheelDeg % 360) + 360) % 360;
    const from = wheelDeg;
    const to = wheelDeg + 4 * 360 + ((target - cur + 360) % 360);
    wheelDeg = to;
    if (reducedMotion()) {
      rotor.style.transform = `rotate(${to}deg)`;
      sounds.clunk();
      return 0;
    }
    const t0 = performance.now();
    let lastPeg = Math.floor((from + STEP / 2) / STEP);
    let lastTick = 0;
    const frame = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - t0) / SPIN_MS));
      const e = 1 - Math.pow(1 - p, 4);
      const deg = from + (to - from) * e;
      rotor.style.transform = `rotate(${deg.toFixed(2)}deg)`;
      const peg = Math.floor((deg + STEP / 2) / STEP);
      if (peg !== lastPeg) {
        lastPeg = peg;
        if (now - lastTick > 45) {
          lastTick = now;
          sounds.peg();
          flapper.animate?.([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-18deg)' }, { transform: 'rotate(0deg)' }], { duration: 110 });
        }
      }
      if (p < 1) rafId = requestAnimationFrame(frame);
      else {
        rafId = null;
        sounds.clunk();
      }
    };
    rafId = requestAnimationFrame(frame);
    return SPIN_MS;
  }

  // ---- body slots (built once) ------------------------------------------------------------------
  const stage = h('div', { class: 'hd-stage' }, mode === 'dice' ? tray : wheelWrap);
  const cardSlot = h('div', { class: 'hd-card-slot' });
  const extraSlot = h('div', { class: 'hd-extra' });
  const heatSlot = h('div', { class: 'hd-heat-slot' });
  const tokenSlot = h('div', { class: 'hd-token-slot' });
  scr.setBody(stage, cardSlot, extraSlot, heatSlot, tokenSlot);

  const slotKeys = new WeakMap<HTMLElement, string>();
  function fillSlot(el: HTMLElement, key: string, build: () => (Node | null)[]): void {
    if (slotKeys.get(el) === key) return;
    slotKeys.set(el, key);
    el.replaceChildren(...build().filter((n): n is Node => !!n));
  }

  // ---- state ------------------------------------------------------------------------------------
  let lastView: HeatDiceView | null = null;
  let lastPub: HeatDicePub | null = null;
  let lastViewer: Seat | null = null;
  let first = true;
  let lastRollN = -1;
  let cardKey = '';

  function roll(pub: HeatDicePub): void {
    if (pub.phase !== 'ready' || !ctx.localSeats.includes(pub.actor)) return;
    canThrow = false;
    actAs({ t: 'roll' }, pub.actor);
  }

  // ---- the card ---------------------------------------------------------------------------------
  function cardInfo(pub: HeatDicePub): CardInfo | null {
    if (pub.mode === 'dice' && pub.dice) {
      const d = pub.dice;
      const a = ACTION_BY_ID.get(d.actionId);
      const w = WHERE_BY_ID.get(d.whereId);
      const t = TIME_BY_ID.get(d.timeId);
      if (!a || !w || !t) return null;
      return {
        key: `${pub.rollN}|${diceKey(d.actionId, d.whereId, d.timeId)}|${d.chosenBy ?? ''}`,
        heat: d.heat,
        title: 'Do this',
        text: formatDiceSentence(a, w, t, couple, pub.actor),
        secs: d.secs,
        chosenBy: d.chosenBy,
      };
    }
    if (pub.mode === 'wheel' && pub.wheelPick) {
      const p = pub.wheelPick;
      const card = WHEEL_BY_ID.get(p.id);
      if (!card) return null;
      return {
        key: `${pub.rollN}|${p.id}|${p.chosenBy ?? ''}`,
        heat: p.heat,
        title: fill(card.label, couple, pub.actor),
        text: fill(wheelText(card, couple), couple, pub.actor),
        secs: p.secs,
        chosenBy: p.chosenBy,
      };
    }
    return null;
  }

  function cardEl(pub: HeatDicePub, c: CardInfo, assemble: boolean): HTMLElement {
    const words = c.text.split(/\s+/).filter(Boolean);
    const stagger = Math.max(16, Math.min(55, 850 / Math.max(1, words.length)));
    const sentence = h(
      'p',
      { class: 'hd-sentence' },
      ...words.flatMap((w, i) => {
        const s = h('span', { class: 'hd-w', text: w });
        s.style.setProperty('--d', `${Math.round(i * stagger)}ms`);
        return [s, document.createTextNode(' ')];
      }),
    );
    return h(
      'article',
      { class: `hd-card hd-h${c.heat}${assemble ? ' assemble' : ''}${c.chosenBy !== undefined ? ' chosen' : ''}` },
      h('div', { class: 'hd-card-top' }, h('span', { class: 'hd-card-label', text: `${nameOf(pub.actor)} · ${c.title}` }), heatBadge(c.heat)),
      sentence,
      h(
        'div',
        { class: 'hd-card-meta' },
        c.secs ? h('span', { class: 'hd-meta-time' }, iconSvg('hourglass'), h('span', { text: `${c.secs} seconds` })) : h('span', { class: 'hd-meta-time', text: 'No timer' }),
        c.chosenBy !== undefined ? h('span', { class: 'hd-meta-pick', text: `🎟 Picked by ${nameOf(c.chosenBy)}` }) : null,
      ),
    );
  }

  /** Bring the card into view in the scrolling body (one layout read, once per card). */
  function revealCard(): void {
    const b = scr.body;
    const r = cardSlot.getBoundingClientRect();
    const br = b.getBoundingClientRect();
    if (r.bottom > br.bottom + 1) b.scrollBy({ top: Math.min(r.top - br.top - 6, r.bottom - br.bottom + 6), behavior: reducedMotion() ? 'auto' : 'smooth' });
  }

  function showCard(assemble: boolean): void {
    const pub = lastPub;
    if (!pub || pub.phase !== 'result') return;
    const c = cardInfo(pub);
    if (!c || c.key !== cardKey) return;
    if (pub.mode === 'wheel' && pub.wheelWedges && pub.wheelPick) syncWheel(pub.wheelWedges, pub.wheelPick.index, pub.actor);
    slotKeys.set(cardSlot, `card|${c.key}`);
    cardSlot.replaceChildren(cardEl(pub, c, assemble && !reducedMotion()));
    if (assemble) {
      sounds.glow();
      requestAnimationFrame(revealCard);
    }
  }

  /** A new card is showing: play the throw/spin (or the swap), then assemble the sentence. */
  function onNewCard(pub: HeatDicePub, c: CardInfo): void {
    const fresh = pub.rollN !== lastRollN;
    lastRollN = pub.rollN;
    cardKey = c.key;
    clearAnim();
    if (first) {
      // Joining mid-card (reload, curtain): no replay.
      if (pub.mode === 'wheel' && pub.wheelPick) {
        wheelDeg = -pub.wheelPick.index * STEP;
        rotor.style.transform = `rotate(${wheelDeg}deg)`;
      }
      showCard(false);
      return;
    }
    slotKeys.set(cardSlot, 'pending');
    cardSlot.replaceChildren();
    let wait = 0;
    if (pub.mode === 'dice') {
      if (fresh) {
        sounds.tumble();
        wait = replayDice('tumble', TUMBLE_MS);
      } else {
        sounds.clack();
        wait = replayDice('swap', SWAP_MS);
      }
    } else if (pub.wheelWedges && pub.wheelPick) {
      syncWheel(pub.wheelWedges, null, pub.actor);
      if (fresh) wait = spinTo(pub.wheelPick.index, pub.rollN);
      else {
        sounds.clack();
        wait = reducedMotion() ? 0 : 260;
      }
    }
    if (!wait) {
      showCard(true);
      return;
    }
    animTimer = setTimeout(() => {
      animTimer = null;
      showCard(true);
      if (lastView) paint(lastView, lastViewer);
    }, wait);
  }

  // ---- small widgets ----------------------------------------------------------------------------
  function heatBar(pub: HeatDicePub): HTMLElement {
    const seat = anyLocalSeat();
    const down = h(
      'button',
      { class: 'btn tiny hd-heat-btn', attrs: { type: 'button', 'aria-label': 'Cool down one heat level' }, on: { click: () => actAs({ t: 'heat', delta: -1 }, seat) } },
      iconSvg('snow'),
      h('span', { text: 'Cooler' }),
    );
    const up = h(
      'button',
      { class: 'btn tiny hd-heat-btn', attrs: { type: 'button', 'aria-label': 'Turn up one heat level' }, on: { click: () => actAs({ t: 'heat', delta: 1 }, seat) } },
      iconSvg('flame'),
      h('span', { text: 'Hotter' }),
    );
    down.disabled = pub.heat <= 1;
    up.disabled = pub.heat >= pub.maxHeat;
    const meter = h(
      'span',
      { class: 'hd-meter', attrs: { 'aria-hidden': 'true' } },
      ...([1, 2, 3, 4] as const).map((l) => h('i', { class: l <= pub.heat ? 'on' : l <= pub.maxHeat ? '' : 'off' })),
    );
    return h('div', { class: 'hd-heat' }, h('span', { class: 'hd-heat-label' }, meter, heatBadge(pub.heat)), h('span', { class: 'hd-heat-btns' }, down, up));
  }

  function tokenRow(pub: HeatDicePub): HTMLElement | null {
    if (pub.forfeits[0] === 0 && pub.forfeits[1] === 0) return null;
    return h(
      'div',
      { class: 'hd-tokens', attrs: { 'aria-label': "Partner's choice tokens" } },
      h('span', { class: 'hd-tokens-title', text: "🎟 Partner's choice" }),
      ...([0, 1] as const).map((s) => h('span', { class: `hd-stub${pub.forfeits[s] ? '' : ' none'}` }, h('b', { text: nameOf(s) }), h('span', { text: ` × ${pub.forfeits[s]}` }))),
    );
  }

  function optionButton(pub: HeatDicePub, id: string, chooser: Seat): HTMLElement {
    let heat: Heat = pub.heat;
    let secs: number | null = null;
    let text = id;
    let top: HTMLElement | null = null;
    const k = parseDiceKey(id);
    if (pub.mode === 'dice' && k) {
      const a = ACTION_BY_ID.get(k.a)!;
      const w = WHERE_BY_ID.get(k.w)!;
      const t = TIME_BY_ID.get(k.t)!;
      heat = Math.max(a.heat, w.heat, t.heat) as Heat;
      secs = cardSecs(t.secs, couple);
      text = formatDiceSentence(a, w, t, couple, pub.actor);
      top = h(
        'span',
        { class: 'hd-opt-dice' },
        miniDie(faceOfAction(a, couple, pub.actor), 'action'),
        miniDie(faceOfWhere(w, couple, pub.actor), 'where'),
        miniDie(faceOfTime(t, secs), 'time'),
      );
    } else {
      const card = WHEEL_BY_ID.get(id);
      if (card) {
        heat = card.heat;
        secs = wheelSecs(card, couple);
        text = fill(wheelText(card, couple), couple, pub.actor);
        top = h('span', { class: 'hd-opt-title', text: fill(card.label, couple, pub.actor) });
      }
    }
    return h(
      'button',
      { class: `hd-option hd-h${heat}`, attrs: { type: 'button' }, on: { click: () => (sounds.clack(), actAs({ t: 'pickFor', id }, chooser)) } },
      top,
      h('span', { class: 'hd-opt-text', text }),
      h('span', { class: 'hd-opt-meta' }, heatBadge(heat), h('span', { text: secs ? `${secs} seconds` : 'No timer' })),
    );
  }

  // ---- render -----------------------------------------------------------------------------------
  function paint(view: HeatDiceView, viewer: Seat | null): void {
    const { pub } = view;
    lastView = view;
    lastPub = pub;
    lastViewer = viewer;
    const actorName = nameOf(pub.actor);
    const partnerSeat: 0 | 1 = pub.actor === 0 ? 1 : 0;
    const partnerName = nameOf(partnerSeat);
    const roundText = pub.rounds === 'endless' ? `Round ${pub.round}` : `Round ${pub.round} / ${pub.rounds}`;
    const myTurn = ctx.localSeats.includes(pub.actor);
    const verb = pub.mode === 'dice' ? 'throw' : 'spin';
    canThrow = false;
    scr.el.dataset.phase = pub.phase;

    if (pub.phase === 'over') {
      clearAnim();
      stopSpin();
      timer.sync(null, 0);
      stage.hidden = true;
      scr.setHeader('Game over', 'Tonight');
      setPlate(null, "That's the night", 'Here is what you two got up to');
      fillSlot(cardSlot, 'over', () => [resultsPanel(pub, ctx.players)]);
      for (const s of [extraSlot, heatSlot, tokenSlot]) fillSlot(s, 'over', () => []);
      scr.setFooter();
      first = false;
      return;
    }
    stage.hidden = false;
    fillSlot(heatSlot, `heat|${pub.heat}|${pub.maxHeat}`, () => [heatBar(pub)]);
    fillSlot(tokenSlot, `tok|${pub.forfeits.join(',')}`, () => [tokenRow(pub)]);

    if (pub.phase === 'ready') {
      clearAnim();
      timer.sync(null, 0);
      cardKey = '';
      lastRollN = pub.rollN;
      if (pub.mode === 'dice') paintDice(pub);
      else if (pub.wheelWedges) syncWheel(pub.wheelWedges, null, pub.actor);
      canThrow = myTurn && pub.mode === 'dice';
      tray.classList.toggle('throwable', canThrow);
      scr.setHeader(roundText, pub.mode === 'dice' ? 'Throw' : 'Spin');
      setPlate(
        pub.actor,
        `${actorName}'s turn`,
        myTurn ? (pub.mode === 'dice' ? 'Flick or tap the dice to throw' : 'Spin the brass wheel') : `Waiting for ${actorName} to ${verb}…`,
      );
      fillSlot(cardSlot, 'none', () => []);
      fillSlot(extraSlot, `ready|${myTurn}`, () => [myTurn ? null : note(`${actorName} ${verb}s next.`, { pulse: true })]);
      const endBtn = pub.rounds === 'endless' ? bigButton('End the night', () => actAs({ t: 'end' }, anyLocalSeat()), { variant: 'ghost' }) : null;
      scr.setFooter(myTurn ? bigButton(pub.mode === 'dice' ? 'Throw the dice' : 'Spin the wheel', () => roll(pub), { variant: 'primary' }) : null, endBtn);
      first = false;
      return;
    }
    tray.classList.remove('throwable');

    if (pub.mode === 'dice') paintDice(pub);
    const c = cardInfo(pub);
    if (pub.phase === 'result' && c && c.key !== cardKey) onNewCard(pub, c);
    const animating = animTimer !== null;

    if (pub.phase === 'choosing') {
      clearAnim();
      timer.sync(null, 0);
      cardKey = '';
      const chooser: Seat = pub.chooser ?? partnerSeat;
      const chooserName = nameOf(chooser);
      const options = pub.options ?? view.priv?.options ?? null;
      const mine = ctx.localSeats.includes(chooser) && !!options;
      // The chooser needs the room for the three options; the old roll is being replaced anyway.
      stage.hidden = mine;
      scr.setHeader(roundText, "Partner's choice");
      setPlate(chooser, `${chooserName} chooses`, mine ? `Pick what ${actorName} does` : `${chooserName} is picking ${actorName}'s card…`);
      fillSlot(cardSlot, `choose|${mine}|${(options ?? []).join(',')}`, () =>
        mine
          ? [
              h('p', { class: 'hd-choose-head', text: `🎟 ${chooserName}, pick ${actorName}'s card` }),
              h('div', { class: 'hd-options' }, ...options!.map((id) => optionButton(pub, id, chooser))),
            ]
          : [h('div', { class: 'hd-wait-card' }, iconSvg('star'), h('p', { text: `${chooserName} spent a Partner's choice token and is picking ${actorName}'s card.` }))],
      );
      fillSlot(extraSlot, 'none', () => []);
      scr.setFooter();
      first = false;
      return;
    }

    // phase === 'result'
    const timed = !!c?.secs;
    const chosenBy = c?.chosenBy;
    const chosen = chosenBy !== undefined;
    scr.setHeader(roundText, pub.started ? 'Timer running' : pub.mode === 'dice' ? 'Rolled' : 'Landed');
    let sub: string;
    if (animating) sub = pub.mode === 'dice' ? 'The dice are rolling…' : 'The wheel is spinning…';
    else if (pub.started) sub = 'Timer running: tap Done when you finish';
    else if (timed) sub = chosen ? `${nameOf(chosenBy!)} picked this · press Start when ready` : 'Read it together, then press Start';
    else sub = chosen ? `${nameOf(chosenBy!)} picked this · tap Done after` : 'Do it, then tap Done';
    setPlate(pub.actor, `${actorName}'s turn`, sub);
    if (pub.started && pub.timer) timer.sync(pub.timer.n, pub.timer.limitMs);
    else timer.sync(null, 0);

    // Partner's choice: only before Start, once per card.
    const canSpend = !animating && !pub.started && !chosen && pub.forfeits[partnerSeat] > 0;
    const spendLocal = canSpend && ctx.localSeats.includes(partnerSeat);
    fillSlot(extraSlot, `res|${canSpend}|${spendLocal}|${pub.forfeits[partnerSeat]}|${pub.rollN}`, () => {
      if (spendLocal) {
        return [
          h(
            'button',
            { class: 'hd-ticket', attrs: { type: 'button' }, on: { click: () => (sounds.ticket(), actAs({ t: 'spend' }, partnerSeat)) } },
            h('span', { class: 'hd-ticket-stub', text: '🎟' }),
            h(
              'span',
              { class: 'hd-ticket-body' },
              h('b', { text: ctx.mode === 'pass' ? `${partnerName}: use Partner's choice` : "Use Partner's choice" }),
              h('span', { text: `Swap ${actorName}'s card for one of 3 you pick · ${pub.forfeits[partnerSeat]} left` }),
            ),
          ),
        ];
      }
      if (canSpend) return [note(`🎟 ${partnerName} can swap this card with a Partner's choice token until you press Start.`)];
      return [];
    });

    const startSeat: Seat = ctx.mode === 'pass' ? pub.actor : (lastViewer ?? anyLocalSeat());
    const doneSeat: Seat = ctx.mode === 'pass' ? partnerSeat : (lastViewer ?? anyLocalSeat());
    const startBtn =
      timed && !pub.started
        ? bigButton(
            `Start · ${c!.secs}s`,
            () => {
              sounds.ignite();
              actAs({ t: 'start' }, startSeat);
            },
            { variant: 'primary', sub: canSpend ? "Starts the timer · ends Partner's choice" : 'Starts the timer', disabled: animating },
          )
        : null;
    const doneBtn = bigButton('Done', () => (sounds.done(), actAs({ t: 'done' }, doneSeat)), { variant: timed && !pub.started ? 'ghost' : 'good', disabled: animating });
    doneBtn.classList.add('hd-done');
    const skip = myTurn
      ? skipButton(() => (sounds.hiss(), actAs({ t: 'skip' }, pub.actor)), {
          label: 'Skip',
          sub: chosen ? `${partnerName} gets the token back` : `${partnerName} earns a token`,
          disabled: animating,
        })
      : null;
    scr.setFooter(startBtn, buttonRow(doneBtn, skip));
    first = false;
  }

  return {
    update(view, viewer) {
      paint(view, viewer);
    },
    destroy() {
      clearAnim();
      stopSpin();
      for (const t of timers) clearTimeout(t);
      timers.clear();
      timer.destroy();
      scr.destroy();
    },
  };
}
