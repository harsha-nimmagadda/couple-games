/**
 * Lovers' Lane play screen ("Night Walk"). The board is a static SVG street built once; the card arrives as a
 * postcard docked BESIDE it (landscape, desktop) or BELOW a strip of the board centred on your square (portrait), so
 * you always see where you landed. Motion: lantern pawns hop square by square and the board follows them.
 */
import { fill } from '../../couple/content';
import type { Heat } from '../../couple/setup';
import { heatBadge, skipButton, Timer } from '../../couple/ui';
import { bigButton, buttonRow, note, PartyScreen, seatColor } from '../../party/kit';
import { h, svgEl } from '../../ui/dom';
import type { GameUI, Seat, UICtx } from '../types';
import { boardHeight, buildBoardArt, KIND, pawnXY, squareInfo, squareXY, zoneName, type BoardArt } from './art';
import { CARD_BY_ID } from './cards';
import {
  buildBoard,
  type BoardLen,
  type CardOrigin,
  type ChoiceDeck,
  type LoversLaneAction,
  type LoversLanePriv,
  type LoversLanePub,
  type LoversLaneSettings,
  type LoversLaneView,
  type SquareKind,
} from './engine';
import { rememberCouple } from './results';
import { sounds } from './sounds';

const HOP_MS = 190;

const DIE_PIPS: Record<number, [number, number][]> = {
  1: [[24, 24]],
  2: [[14, 14], [34, 34]],
  3: [[14, 14], [24, 24], [34, 34]],
  4: [[14, 14], [34, 14], [14, 34], [34, 34]],
  5: [[14, 14], [34, 14], [24, 24], [14, 34], [34, 34]],
  6: [[14, 14], [34, 14], [14, 24], [34, 24], [14, 34], [34, 34]],
};

function dieFace(val: number, spin: boolean): HTMLElement {
  const pips = DIE_PIPS[val] ?? DIE_PIPS[1]!;
  return h(
    'div',
    { class: `ll-die${spin ? ' spin' : ''}`, attrs: { role: 'img', 'aria-label': `Die shows ${val}` } },
    svgEl('svg', { viewBox: '0 0 48 48', width: 40, height: 40, 'aria-hidden': 'true' }, ...pips.map(([cx, cy]) => svgEl('circle', { cx, cy, r: 4.4 }))),
  );
}

/** Deck / origin label words for postcards. */
const ORIGIN: Record<CardOrigin, { word: string; kind: SquareKind }> = {
  kiss: { word: 'Kiss', kind: 'kiss' },
  tease: { word: 'Tease', kind: 'tease' },
  truth: { word: 'Truth', kind: 'truth' },
  strip: { word: 'Strip', kind: 'strip' },
  wild: { word: 'Wild card', kind: 'wild' },
  collision: { word: 'Collision', kind: 'kiss' },
  rest: { word: 'Rest stop', kind: 'rest' },
  shortcut: { word: 'Glowing alley', kind: 'shortcut' },
  slide: { word: 'Steps down', kind: 'slide' },
  swap: { word: 'Swap', kind: 'swap' },
};

const fmtSecs = (ms: number) => {
  const s = Math.round(ms / 1000);
  return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s} s`;
};

export function createUI(ctx: UICtx<LoversLaneAction, LoversLaneSettings>): GameUI<LoversLanePub, LoversLanePriv> {
  const couple = ctx.settings.couple;
  rememberCouple(couple);
  const scr = new PartyScreen(ctx.mount, { className: 'll' });
  const timer = new Timer({ onDone: () => sounds.bell() });
  const reduced = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  const still = () => !!reduced?.matches;

  const boardBox = h('div', { class: 'll-board', attrs: { tabindex: '0', 'aria-label': 'Board (scrolls)' } });
  const side = h('div', { class: 'll-side' });
  const stage = h('div', { class: 'll-stage' }, boardBox, side);
  const peek = h('div', { class: 'll-peek', attrs: { 'aria-live': 'polite' } });
  let bodyMounted = false;

  let art: BoardArt | null = null;
  let builtKey = '';
  let len: BoardLen = 40;
  let visualPos: [number, number] = [0, 0];
  let lastSeq = -1;
  let animTimers: ReturnType<typeof setTimeout>[] = [];
  let animating = false;
  let focusSq = 0;
  let selectedSq: number | null = null;
  let arriveKey = '';
  let soundKey = '';
  let lastView: LoversLaneView | null = null;
  let litShown = false;
  /** Built once per board so it stays open across updates. */
  let legendEl: HTMLElement | null = null;

  const nameOf = (seat: Seat): string => ctx.players[seat]?.name ?? couple.partners[seat as 0 | 1]!.name;
  const anyLocalSeat = (): Seat => ctx.localSeats[0] ?? 0;
  const act = (a: LoversLaneAction, seat: Seat) => ctx.act(a, seat);
  const local = (seat: Seat) => ctx.localSeats.includes(seat);

  // ---- board --------------------------------------------------------------------------------

  function ensureBoard(pub: LoversLanePub): void {
    const key = `${pub.boardLength}|${pub.stripEnabled}|${pub.maxHeat}`;
    if (key === builtKey && art) return;
    builtKey = key;
    len = pub.boardLength;
    art = buildBoardArt(pub.boardLength, pub.stripEnabled, pub.maxHeat, [nameOf(0), nameOf(1)]);
    art.svg.addEventListener('click', (e) => {
      const g = (e.target as Element).closest?.('[data-sq]');
      if (!g) return;
      const i = Number(g.getAttribute('data-sq'));
      selectedSq = selectedSq === i ? null : i;
      if (lastView) updatePeek(lastView.pub);
      placeRings(lastView?.pub ?? pub);
    });
    boardBox.replaceChildren(art.svg);
    legendEl = legend(pub);
    placePawns(visualPos, false);
  }

  function placePawns(pos: [number, number], glide: boolean): void {
    if (!art) return;
    for (const seat of [0, 1] as const) {
      const p = pawnXY(pos[seat], len, seat);
      const root = art.pawns[seat].root;
      root.classList.toggle('glide', glide);
      root.style.transform = `translate(${p.x}px, ${p.y}px)`;
    }
  }

  function placeRings(pub: LoversLanePub): void {
    if (!art) return;
    const c = squareXY(focusSq, len);
    art.here.style.transform = `translate(${c.x}px, ${c.y}px)`;
    art.here.style.setProperty('--ink', seatColor(pub.actor));
    art.pick.classList.toggle('on', selectedSq !== null);
    if (selectedSq !== null) {
      const s = squareXY(selectedSq, len);
      art.pick.style.transform = `translate(${s.x}px, ${s.y}px)`;
    }
  }

  function hop(seat: 0 | 1): void {
    if (!art || still()) return;
    art.pawns[seat].inner.animate?.(
      [
        { transform: 'translateY(0) scale(1)' },
        { transform: 'translateY(-11px) scale(1.08)', offset: 0.45 },
        { transform: 'translateY(0) scale(1)' },
      ],
      { duration: HOP_MS - 10, easing: 'ease-out' },
    );
  }

  /** Scroll the board so square `i` sits in the middle (one layout read, never per frame). */
  function centre(i: number, smooth: boolean): void {
    if (!art) return;
    const r = art.svg.getBoundingClientRect();
    if (!r.height) return;
    const offset = r.top - boardBox.getBoundingClientRect().top + boardBox.scrollTop;
    const y = offset + (squareXY(i, len).y / boardHeight(len)) * r.height;
    const top = Math.max(0, y - boardBox.clientHeight / 2);
    boardBox.scrollTo({ top, behavior: smooth && !still() ? 'smooth' : 'auto' });
  }

  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => centre(focusSq, false)) : null;
  ro?.observe(boardBox);

  function setFocus(i: number, smooth: boolean): void {
    const changed = i !== focusSq;
    focusSq = i;
    if (lastView) placeRings(lastView.pub);
    if (changed) centre(i, smooth);
  }

  function clearAnim(): void {
    for (const t of animTimers) clearTimeout(t);
    animTimers = [];
    animating = false;
  }

  function landingSound(pub: LoversLanePub): void {
    const ev = pub.lastMove?.event;
    if (ev === 'shortcut') sounds.alley();
    else if (ev === 'slide') sounds.stepsDown();
    else if (ev === 'swap') sounds.swap();
    else if (ev === 'collision') sounds.bump();
  }

  function animateMove(pub: LoversLanePub): void {
    const mv = pub.lastMove;
    const first = lastSeq === -1;
    if (pub.phase === 'over' || !mv || mv.seq === lastSeq || first) {
      if (mv) lastSeq = mv.seq;
      if (first) lastSeq = mv?.seq ?? 0;
      if (!animating) {
        visualPos = [pub.pos[0], pub.pos[1]];
        placePawns(visualPos, false);
      }
      return;
    }
    lastSeq = mv.seq;
    selectedSq = null;
    clearAnim();

    const steps: number[] = [];
    for (let p = mv.from + 1; p <= mv.landed; p++) steps.push(p);
    const finalPos: [number, number] = [pub.pos[0], pub.pos[1]];
    if (still() || steps.length === 0) {
      visualPos = finalPos;
      placePawns(visualPos, false);
      setFocus(pub.pos[mv.actor], false);
      landingSound(pub);
      return;
    }

    animating = true;
    const other: 0 | 1 = mv.actor === 0 ? 1 : 0;
    visualPos = [pub.pos[0], pub.pos[1]];
    visualPos[mv.actor] = mv.from;
    if (mv.event === 'swap') visualPos[other] = mv.to; // the partner stood where the actor ends up
    placePawns(visualPos, false);
    setFocus(mv.from, true);

    steps.forEach((sq, i) => {
      animTimers.push(
        setTimeout(() => {
          visualPos[mv.actor] = sq;
          placePawns(visualPos, false);
          hop(mv.actor);
          setFocus(sq, true);
          sounds.step(i);
        }, 120 + i * HOP_MS),
      );
    });
    let end = 120 + steps.length * HOP_MS;
    if (mv.to !== mv.landed || mv.event === 'swap') {
      animTimers.push(
        setTimeout(() => {
          visualPos = finalPos;
          placePawns(visualPos, true);
          setFocus(pub.pos[mv.actor], true);
          landingSound(pub);
        }, end + 160),
      );
      end += 160 + 480;
    } else {
      animTimers.push(setTimeout(() => landingSound(pub), end));
      end += 200;
    }
    animTimers.push(
      setTimeout(() => {
        animating = false;
        if (lastView) render(lastView);
      }, end),
    );
  }

  // ---- small pieces -------------------------------------------------------------------------

  function lantern(seat: Seat): HTMLElement {
    const el = h('span', { class: 'll-lan', text: (nameOf(seat)[0] ?? '?').toUpperCase(), attrs: { 'aria-hidden': 'true' } });
    el.style.setProperty('--ink', seatColor(seat));
    return el;
  }

  function ribbon(seat: Seat, title: string, sub: string, turn: number | null): HTMLElement {
    return h(
      'div',
      { class: 'll-ribbon' },
      lantern(seat),
      h('div', { class: 'll-ribbon-txt' }, h('strong', { text: title }), h('span', { text: sub })),
      turn !== null ? h('span', { class: 'll-ribbon-turn', text: `Turn ${turn}` }) : null,
    );
  }

  function updatePeek(pub: LoversLanePub): void {
    const board = buildBoard(pub.boardLength, pub.stripEnabled);
    const i = selectedSq ?? pub.pos[pub.actor];
    const sq = board[i] ?? board[0]!;
    const look = KIND[sq.kind];
    const who = ([0, 1] as const).filter((s) => pub.pos[s] === i).map((s) => nameOf(s));
    peek.replaceChildren(
      h('span', { class: 'll-peek-sign', text: look.glyph }),
      h(
        'span',
        { class: 'll-peek-txt' },
        h('strong', { text: `${i === 0 ? 'Start' : i >= pub.boardLength ? 'Bed' : `Square ${i}`} · ${look.word}` }),
        h('span', { text: `${squareInfo(sq)} · ${zoneName(i, pub.boardLength, pub.maxHeat)}${who.length ? ` · ${who.join(' & ')} here` : ''}` }),
      ),
    );
    peek.style.setProperty('--ink', look.ink);
  }

  function legend(pub: LoversLanePub): HTMLElement {
    const kinds: SquareKind[] = ['kiss', 'tease', 'truth', ...(pub.stripEnabled ? (['strip'] as const) : []), 'wild', 'choice', 'swap', 'rest', 'shortcut', 'slide'];
    return h(
      'details',
      { class: 'll-legend' },
      h('summary', { text: 'Square key' }),
      h(
        'ul',
        {},
        ...kinds.map((k) => {
          const li = h('li', {}, h('span', { class: `ll-key-sign k-${k}`, text: KIND[k].glyph }), h('b', { text: KIND[k].word }), h('span', { text: squareInfo({ index: 0, kind: k, label: KIND[k].word, delta: k === 'shortcut' ? 4 : k === 'slide' ? -4 : undefined }).replace(/ \d+$/, '') }));
          li.style.setProperty('--ink', KIND[k].ink);
          return li;
        }),
      ),
    );
  }

  function tickets(pub: LoversLanePub): HTMLElement | null {
    if (pub.forfeits[0] === 0 && pub.forfeits[1] === 0) return null;
    return h(
      'div',
      { class: 'll-tickets' },
      ...([0, 1] as const).map((s) =>
        pub.forfeits[s] > 0 ? h('span', { class: 'll-ticket', text: `🎟️ ${nameOf(s)} × ${pub.forfeits[s]}`, attrs: { title: "Partner's choice tokens" } }) : null,
      ),
      h('span', { class: 'll-ticket-hint', text: "Partner's choice: when your partner lands on a card, spend a token before Start to pick their card." }),
    );
  }

  interface PostOpts {
    key: string;
    kind: SquareKind;
    word: string;
    heat: Heat | null;
    text: string;
    stamp: string;
    lines: (string | null)[];
    chosenBy?: Seat;
    timedMs: number;
    running: boolean;
  }

  function postcard(o: PostOpts): HTMLElement {
    const look = KIND[o.kind];
    const fresh = o.key !== arriveKey;
    arriveKey = o.key;
    const el = h(
      'article',
      { class: `ll-post${fresh ? ' arrive' : ''}` },
      h(
        'div',
        { class: 'll-post-top' },
        h('span', { class: 'll-post-deck' }, h('span', { class: 'll-post-glyph', text: look.glyph, attrs: { 'aria-hidden': 'true' } }), h('span', { text: o.word })),
        o.heat ? heatBadge(o.heat) : null,
        h('span', { class: 'll-post-stamp', text: o.stamp }),
      ),
      h('p', { class: 'll-post-text', text: o.text }),
      h(
        'div',
        { class: 'll-post-foot' },
        h(
          'div',
          { class: 'll-post-lines' },
          o.chosenBy !== undefined ? h('span', { class: 'll-chosen', text: `🎟️ Chosen for you by ${nameOf(o.chosenBy)}` }) : null,
          ...o.lines.filter((l): l is string => !!l).map((l) => h('span', { text: l })),
        ),
        o.timedMs > 0 ? (o.running ? timer.el : h('span', { class: 'll-post-secs', text: fmtSecs(o.timedMs) })) : null,
      ),
    );
    el.style.setProperty('--ink', look.ink);
    return el;
  }

  function eventSign(kind: SquareKind, title: string, sub: string): HTMLElement {
    const el = h(
      'div',
      { class: `ll-event k-${kind}` },
      h('span', { class: 'll-event-glyph', text: KIND[kind].glyph, attrs: { 'aria-hidden': 'true' } }),
      h('div', {}, h('strong', { text: title }), h('span', { text: sub })),
    );
    el.style.setProperty('--ink', KIND[kind].ink);
    return el;
  }

  function moveLine(pub: LoversLanePub): string | null {
    const mv = pub.lastMove;
    if (!mv) return null;
    return mv.landed !== mv.to && mv.event !== 'swap' ? `Rolled ${mv.die} · square ${mv.landed} → ${mv.to}` : `Rolled ${mv.die} · square ${mv.landed}`;
  }

  // ---- render -------------------------------------------------------------------------------

  function setDock(docked: boolean): void {
    if (stage.classList.contains('docked') === docked) return;
    stage.classList.toggle('docked', docked);
    // The board's box changed size: the ResizeObserver re-centres it on the current square.
  }

  function render(view: LoversLaneView): void {
    const { pub } = view;
    ensureBoard(pub);
    if (!bodyMounted) {
      scr.setBody(stage);
      bodyMounted = true;
    }
    scr.setHeader('', '');
    const lit = pub.pos[0] >= pub.boardLength || pub.pos[1] >= pub.boardLength;
    art?.house.classList.toggle('lit', lit && !animating);
    if (lit && !animating && !litShown) {
      litShown = true;
      sounds.door();
    }

    const actor = pub.actor;
    const partner: 0 | 1 = actor === 0 ? 1 : 0;
    const aName = nameOf(actor);
    const pName = nameOf(partner);
    if (!animating) setFocus(pub.phase === 'over' && pub.winner !== null ? pub.boardLength : pub.pos[actor], true);
    placeRings(pub);
    updatePeek(pub);

    // While the lantern walks, the board has the whole stage.
    if (animating && pub.lastMove) {
      timer.sync(null, 0);
      setDock(false);
      const d = pub.lastMove.die;
      scr.setPrompt(ribbon(actor, `${aName} rolled ${d}`, 'Walking the lane…', pub.turn));
      side.replaceChildren(peek);
      scr.setFooter(h('div', { class: 'll-roll-row' }, dieFace(d, true), note(`${aName} walks ${d} square${d === 1 ? '' : 's'}…`)));
      return;
    }

    switch (pub.phase) {
      case 'roll':
        return renderRoll(pub, actor, aName);
      case 'choice':
        return renderChoice(pub, actor, partner, aName, pName);
      case 'choosing':
        return renderChoosing(view, actor, partner, aName);
      case 'finale':
        return renderFinale(pub);
      case 'over':
        return renderOver(pub);
      case 'card':
        return renderCard(pub, actor, partner, aName, pName);
    }
  }

  function renderRoll(pub: LoversLanePub, actor: 0 | 1, aName: string): void {
    timer.sync(null, 0);
    setDock(false);
    const prev = pub.lastMove;
    const sub = `On ${pub.pos[actor] === 0 ? 'Start' : `square ${pub.pos[actor]}`} of ${pub.boardLength}${prev ? ` · ${nameOf(prev.actor)} rolled ${prev.die} last` : ''}`;
    scr.setPrompt(ribbon(actor, `${aName}'s turn to roll`, sub, pub.turn));
    side.replaceChildren(peek, tickets(pub) ?? '', legendEl ?? '');
    const die = dieFace(prev?.die ?? 6, false);
    if (local(actor)) {
      scr.setFooter(
        h(
          'div',
          { class: 'll-roll-row' },
          die,
          bigButton(ctx.mode === 'pass' ? `${aName}: roll` : 'Roll the die', () => (sounds.rattle(), act({ t: 'roll' }, actor)), { variant: 'primary' }),
        ),
      );
    } else {
      scr.setFooter(h('div', { class: 'll-roll-row' }, die, note(`Waiting for ${aName} to roll…`, { pulse: true })));
    }
  }

  function renderChoice(pub: LoversLanePub, actor: 0 | 1, partner: 0 | 1, aName: string, pName: string): void {
    timer.sync(null, 0);
    setDock(true);
    scr.setPrompt(ribbon(partner, `${pName} picks`, `${aName} landed on ★ Their pick (square ${pub.pos[actor]})`, pub.turn));
    const can = local(partner);
    const decks: ChoiceDeck[] = ['kiss', 'tease', 'truth', ...(pub.stripEnabled ? (['strip'] as const) : []), 'wild'];
    const grid = h(
      'div',
      { class: 'll-decks' },
      ...decks.map((d) => {
        const b = h(
          'button',
          { class: `ll-deck k-${d}`, attrs: { type: 'button' }, on: { click: () => (sounds.postcard(), act({ t: 'chooseKind', kind: d }, partner)) } },
          h('span', { class: 'll-deck-glyph', text: KIND[d].glyph, attrs: { 'aria-hidden': 'true' } }),
          h('span', { text: KIND[d].word }),
        );
        b.style.setProperty('--ink', KIND[d].ink);
        b.disabled = !can;
        return b;
      }),
    );
    side.replaceChildren(eventSign('choice', 'Their pick', `${pName} chooses which deck ${aName} draws from.`), grid, tickets(pub) ?? '');
    scr.setFooter(can ? null : note(`Waiting for ${pName} to pick a deck…`, { pulse: true }));
  }

  function renderChoosing(view: LoversLaneView, actor: 0 | 1, partner: 0 | 1, aName: string): void {
    const pub = view.pub;
    timer.sync(null, 0);
    setDock(true);
    const chooser = pub.chooser ?? partner;
    const cName = nameOf(chooser);
    scr.setPrompt(ribbon(chooser, `${cName} is choosing`, `Spending a Partner's choice token on ${aName}'s card`, pub.turn));
    const options = pub.options ?? view.priv?.options ?? null;
    if (local(chooser) && options) {
      const list = h(
        'div',
        { class: 'll-options' },
        ...options.map((id, i) => {
          const c = CARD_BY_ID.get(id);
          return h(
            'button',
            { class: 'll-option', attrs: { type: 'button' }, on: { click: () => (sounds.postcard(), act({ t: 'pickFor', id }, chooser)) } },
            h('span', { class: 'll-option-meta' }, h('b', { text: `Option ${i + 1}` }), c ? heatBadge(c.heat) : null, c?.secs ? h('span', { text: `${c.secs} s` }) : null),
            h('span', { class: 'll-option-text', text: c ? fill(c.text, couple, actor) : id }),
          );
        }),
      );
      side.replaceChildren(note(`🎟️ ${cName}, pick the card ${aName} does:`), list);
    } else {
      side.replaceChildren(eventSign('choice', `${cName} spent a token`, `${cName} is picking ${aName}'s card from three of the same deck…`));
    }
    scr.setFooter(local(chooser) && options ? null : note(`Waiting for ${cName}…`, { pulse: true }));
  }

  function renderFinale(pub: LoversLanePub): void {
    timer.sync(null, 0);
    setDock(true);
    const win = (pub.winner ?? pub.actor) as 0 | 1;
    const wName = nameOf(win);
    const can = local(win);
    scr.setPrompt(ribbon(win, `${wName} reached Bed`, can ? 'Pick the finale for tonight' : `${wName} picks the finale`, null));
    const list = h(
      'div',
      { class: 'll-options' },
      ...pub.finaleChoices.map((fc, i) => {
        const raw = CARD_BY_ID.get(fc.id);
        const b = h(
          'button',
          { class: 'll-option finale', attrs: { type: 'button' }, on: { click: () => (ctx.sound('win'), act({ t: 'pickFinale', index: i }, win)) } },
          h('span', { class: 'll-option-meta' }, h('b', { text: `Finale ${i + 1}` }), heatBadge(fc.heat), fc.secs ? h('span', { text: fmtSecs(fc.secs * 1000) }) : null),
          h('span', { class: 'll-option-text', text: raw ? fill(raw.text, couple, win) : fc.id }),
        );
        b.disabled = !can;
        return b;
      }),
    );
    side.replaceChildren(eventSign('bed', 'The window lights up', `${wName} reached the door first. Choose how tonight ends.`), list);
    scr.setFooter(can ? null : note(`Waiting for ${wName} to pick…`, { pulse: true }));
  }

  function renderOver(pub: LoversLanePub): void {
    timer.sync(null, 0);
    setDock(true);
    const bed = pub.endReason === 'bed' && pub.winner !== null;
    const win = (pub.winner ?? 0) as 0 | 1;
    scr.setPrompt(
      ribbon(
        win,
        bed ? `${nameOf(win)} reached Bed` : pub.endReason === 'left' ? 'Your partner left' : 'Walk ended',
        `${pub.completed[0] + pub.completed[1]} moments shared along the lane`,
        null,
      ),
    );
    const nodes: HTMLElement[] = [];
    if (pub.chosenFinale) {
      const raw = CARD_BY_ID.get(pub.chosenFinale.id);
      nodes.push(
        postcard({
          key: `fin-${pub.chosenFinale.id}`,
          kind: 'bed',
          word: 'The finale',
          heat: pub.chosenFinale.heat,
          text: raw ? fill(raw.text, couple, win) : pub.chosenFinale.id,
          stamp: nameOf(win),
          lines: [pub.chosenFinale.secs ? `${fmtSecs(pub.chosenFinale.secs * 1000)} or as long as you like` : 'Take your time tonight'],
          timedMs: 0,
          running: false,
        }),
      );
    }
    for (const s of [0, 1] as const) {
      const row = h(
        'div',
        { class: 'll-sum' },
        lantern(s),
        h('span', { text: `${nameOf(s)}: ${pub.pos[s] >= pub.boardLength ? 'Bed' : `square ${pub.pos[s]}`} · ${pub.completed[s]} done` }),
        pub.forfeits[s] > 0 ? h('span', { class: 'll-ticket', text: `🎟️ ${pub.forfeits[s]} favour${pub.forfeits[s] === 1 ? '' : 's'}` }) : null,
      );
      nodes.push(row);
    }
    side.replaceChildren(...nodes);
    scr.setFooter();
  }

  function renderCard(pub: LoversLanePub, actor: 0 | 1, partner: 0 | 1, aName: string, pName: string): void {
    setDock(true);
    const origin: CardOrigin = pub.origin ?? 'kiss';
    const here = pub.pos[actor];

    // Board moves (no card): a street sign and Continue.
    if (origin === 'shortcut' || origin === 'slide' || origin === 'swap') {
      timer.sync(null, 0);
      const mv = pub.lastMove;
      const title = origin === 'shortcut' ? 'Glowing alley' : origin === 'slide' ? 'Steps down' : 'Swap places';
      const sub =
        origin === 'swap'
          ? `${aName} and ${pName} traded places: ${aName} on ${here}, ${pName} on ${pub.pos[partner]}.`
          : origin === 'shortcut'
            ? `${aName} slips ahead ${mv?.delta ?? 0} squares to square ${here}.`
            : `${aName} goes back ${Math.abs(mv?.delta ?? 0)} squares to square ${here}.`;
      scr.setPrompt(ribbon(actor, `${aName}: ${title.toLowerCase()}`, moveLine(pub) ?? '', pub.turn));
      side.replaceChildren(eventSign(ORIGIN[origin].kind, title, sub), peek);
      scr.setFooter(bigButton('Continue', () => (ctx.sound('click'), act({ t: 'done' }, anyLocalSeat())), { variant: 'good', sub: `Then it's ${pName}'s roll` }));
      return;
    }

    const timedMs = pub.timedMs;
    const running = pub.started && !!pub.timer;
    timer.sync(running ? pub.timer!.n : null, running ? pub.timer!.limitMs : 0);
    const card = pub.card;
    const isRest = origin === 'rest';
    const key = isRest ? `rest-${pub.turn}` : `${card?.id ?? 'none'}-${pub.turn}`;
    if (key !== soundKey) {
      soundKey = key;
      sounds.postcard();
    }

    let text: string;
    let heat: Heat | null;
    let word: string;
    let kind: SquareKind;
    if (isRest) {
      text = couple.apart
        ? `Take 30 quiet seconds together on the call: breathe, smile and tell ${pName} one sweet thing.`
        : `Curl up with ${pName} for 30 quiet seconds. No rush, just warmth.`;
      heat = null;
      word = 'Rest stop';
      kind = 'rest';
    } else if (card) {
      const raw = CARD_BY_ID.get(card.id);
      text = raw ? fill(raw.text, couple, actor) : card.id;
      heat = card.heat;
      word = origin === 'collision' ? 'Collision · kiss' : ORIGIN[origin].word;
      kind = ORIGIN[origin].kind;
    } else {
      text = 'No card fits your settings here. Enjoy the view and walk on.';
      heat = null;
      word = ORIGIN[origin].word;
      kind = ORIGIN[origin].kind;
    }

    const title =
      origin === 'collision' ? `${aName} bumped into ${pName}` : isRest ? `${aName} rests` : `${aName}: ${ORIGIN[origin].word.toLowerCase()}`;
    scr.setPrompt(ribbon(actor, title, moveLine(pub) ?? '', pub.turn));

    const theirPick = buildBoard(pub.boardLength, pub.stripEnabled)[here]?.kind === 'choice' && !isRest && origin !== 'collision';
    const lines = [
      origin === 'collision' ? `Same square: you both kiss` : isRest ? `For ${aName} and ${pName}` : `For ${aName}`,
      theirPick ? `★ Deck picked by ${pName}` : null,
      timedMs > 0 && !running ? 'Press Start when you are ready' : running ? 'Timer running' : origin === 'truth' ? `Answer out loud to ${pName}` : null,
    ];
    side.replaceChildren(
      postcard({ key, kind, word, heat, text, stamp: here === 0 ? 'Start' : `No. ${here}`, lines, chosenBy: card?.chosenBy, timedMs, running }),
      tickets(pub) ?? '',
    );

    // Footer: Start (timed, not yet started) or Done; Skip for the actor; a ticket for the partner (before Start only).
    const canSkip = local(actor) && (card !== null || isRest);
    const skip = canSkip
      ? skipButton(() => (ctx.sound('click'), act({ t: 'skip' }, actor)), {
          sub: card?.chosenBy !== undefined ? `${pName} gets the token back` : `${pName} earns a Partner's choice token`,
        })
      : null;
    const canSpend = !!card && !isRest && local(partner) && pub.forfeits[partner] > 0 && card.chosenBy === undefined && !pub.started;
    const spend = canSpend
      ? bigButton(
          `🎟️ ${ctx.mode === 'pass' ? `${pName}: pick ${aName}'s card` : `Pick ${aName}'s card`}`,
          () => (sounds.ticket(), act({ t: 'spend' }, partner)),
          { variant: 'ghost', sub: `Spends a Partner's choice token (${pub.forfeits[partner]} left)` },
        )
      : null;
    if (timedMs > 0 && !running) {
      const start = bigButton(`Start · ${fmtSecs(timedMs)}`, () => (sounds.strike(), act({ t: 'start' }, anyLocalSeat())), {
        variant: 'primary',
        sub: canSpend ? 'Tokens can only be used before Start' : 'Starts the timer',
      });
      scr.setFooter(buttonRow(start, skip), spend);
    } else {
      const doneLabel = origin === 'truth' ? 'Answered' : 'Done';
      const done = bigButton(doneLabel, () => (ctx.sound('claim'), act({ t: 'done' }, anyLocalSeat())), { variant: 'good' });
      scr.setFooter(buttonRow(done, skip), spend);
    }
  }

  return {
    update(view) {
      lastView = view;
      ensureBoard(view.pub);
      animateMove(view.pub);
      render(view);
    },
    destroy() {
      clearAnim();
      ro?.disconnect();
      timer.destroy();
      scr.destroy();
    },
  };
}

