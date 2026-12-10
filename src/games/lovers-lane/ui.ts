import { fill } from '../../couple/content';
import { HEATS } from '../../couple/setup';
import { CardView, heatBadge, skipButton, Timer } from '../../couple/ui';
import { avatar, bigButton, buttonRow, injectStyle, note, PartyScreen, revealList, seatColor } from '../../party/kit';
import { h, svgEl } from '../../ui/dom';
import type { GameUI, Seat, UICtx } from '../types';
import { CARD_BY_ID } from './cards';
import {
  buildBoard,
  squareZoneMaxHeat,
  type BoardLen,
  type ChoiceDeck,
  type LoversLaneAction,
  type LoversLanePriv,
  type LoversLanePub,
  type LoversLaneSettings,
  type LoversLaneView,
  type SquareKind,
} from './engine';

const CSS = `
.ll .ll-turn {
  display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap;
  padding: 8px 14px; border-radius: 20px; background: var(--panel); border: 1px solid var(--border-soft);
}
.ll .ll-turn-name { font-family: var(--font-display); font-size: 1.15rem; font-weight: 900; color: var(--text); }
.ll .ll-turn-sub { font-size: .88rem; color: var(--dim); font-weight: 700; }

.ll .ll-board-wrap {
  position: relative; width: 100%; max-height: 50dvh; overflow-y: auto; overflow-x: hidden;
  border-radius: 22px; background: rgba(20, 6, 15, .82); border: 2px solid var(--border-soft);
  padding: 6px 4px; scroll-behavior: smooth;
}
.ll .ll-board-wrap.compact { max-height: 200px; }
.ll .ll-board-svg { display: block; width: 100%; max-width: 440px; height: auto; margin: 0 auto; }

.ll .ll-sq { cursor: pointer; transition: opacity .15s; }
.ll .ll-sq:hover { opacity: .9; }
.ll .ll-sq-num { font-size: 12px; font-weight: 900; fill: rgba(255, 245, 248, .85); pointer-events: none; }
.ll .ll-sq-ico { font-size: 15px; pointer-events: none; }
.ll .ll-sq-tag { font-size: 12px; font-weight: 900; fill: #fff5f8; pointer-events: none; }
.ll .ll-zone-lbl { font-size: 12px; font-weight: 800; letter-spacing: .04em; text-transform: uppercase; opacity: .75; }

.ll .ll-tickets {
  display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; font-size: .86rem; font-weight: 800; color: var(--gold);
}
.ll .ll-ticket {
  padding: 4px 10px; border-radius: 999px; background: rgba(245, 194, 107, .12); border: 1px solid rgba(245, 194, 107, .3);
}
.ll .ll-ticket-hint { width: 100%; text-align: center; font-size: .8rem; font-weight: 600; color: var(--dim); }
.ll .ll-ticket-options { display: grid; gap: 10px; }
.ll .ll-ticket-option {
  display: block; width: 100%; text-align: left; padding: 14px 16px; border-radius: 18px; cursor: pointer;
  background: var(--panel); border: 2px solid var(--border-soft); color: var(--text); font: inherit; font-size: 1rem; font-weight: 700;
  line-height: 1.35;
}
.ll .ll-ticket-option:hover, .ll .ll-ticket-option:focus-visible { border-color: var(--accent); outline: none; }
.ll .ll-ticket-meta { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; font-size: .78rem; color: var(--dim); }
.ll .ll-favours { text-align: center; font-weight: 800; color: var(--gold); margin-top: 10px; }

.ll .ll-token {
  transition: transform 155ms cubic-bezier(.25, 1.3, .5, 1);
  pointer-events: none;
}
.ll .ll-token.glide {
  transition: transform 380ms cubic-bezier(.22, 1.15, .45, 1);
}
.ll .ll-token-inner.hop {
  animation: ll-hop 150ms ease-out;
}
@keyframes ll-hop {
  0% { transform: translateY(0) scale(1); }
  45% { transform: translateY(-10px) scale(1.18); }
  100% { transform: translateY(0) scale(1); }
}
.ll .ll-token-init { font-size: 12px; font-weight: 900; fill: #1a0a14; pointer-events: none; }

.ll .ll-sq-peek {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
  padding: 6px 12px; border-radius: 14px; background: rgba(255, 255, 255, .05);
  border: 1px solid var(--border-soft); font-size: .84rem; color: var(--dim); font-weight: 700;
}
.ll .ll-sq-peek strong { color: var(--text); }

.ll .ll-roll-row { display: flex; align-items: center; gap: 12px; width: 100%; }
.ll .ll-roll-row .btn.big { flex: 1; }
.ll .ll-die {
  width: 56px; height: 56px; flex: none; border-radius: 16px;
  background: #fff5f8; border: 3px solid #1a0a14;
  box-shadow: 0 4px 0 rgba(12, 2, 8, .6);
  display: flex; align-items: center; justify-content: center;
}
.ll .ll-die.spin { animation: ll-die-spin .38s cubic-bezier(.2, 1.4, .5, 1); }
@keyframes ll-die-spin {
  0% { transform: rotate(-22deg) scale(.84); }
  55% { transform: rotate(12deg) scale(1.1); }
  100% { transform: rotate(0deg) scale(1); }
}

.ll .ll-event-banner {
  padding: 12px 16px; border-radius: 20px; text-align: center;
  background: var(--panel-solid); border: 2px solid var(--gold);
  font-family: var(--font-display); font-size: 1.15rem; font-weight: 900; color: var(--gold);
  animation: pop-in .22s ease-out;
}
.ll .ll-event-sub { font-family: var(--font); font-size: .92rem; font-weight: 700; color: var(--dim); margin-top: 4px; }

.ll .ll-choice-grid {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; width: 100%;
}
.ll .ll-choice-btn {
  min-height: 54px; border-radius: 18px; padding: 10px 12px;
  border: 2px solid var(--border); background: var(--panel); color: var(--text);
  font-weight: 800; font-size: 1rem; display: flex; align-items: center; justify-content: center; gap: 8px;
}
.ll .ll-choice-btn:hover:not(:disabled) { background: var(--panel-2); border-color: var(--gold); }

.ll .ll-finale-list { display: flex; flex-direction: column; gap: 10px; width: 100%; }
.ll .ll-finale-opt {
  text-align: left; width: 100%; padding: 14px 16px; border-radius: 22px;
  border: 2px solid var(--accent); background: var(--panel-solid); color: var(--text);
  display: flex; flex-direction: column; gap: 8px;
  box-shadow: 0 5px 0 rgba(12, 2, 8, .5);
  transition: transform .1s, border-color .15s, background .15s;
}
.ll .ll-finale-opt:hover:not(:disabled) { border-color: var(--gold); background: var(--panel-2); transform: translateY(-1px); }
.ll .ll-finale-opt:disabled { opacity: .82; cursor: default; }
.ll .ll-finale-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.ll .ll-finale-num { font-size: .8rem; font-weight: 900; text-transform: uppercase; letter-spacing: .08em; color: var(--gold); }
.ll .ll-finale-txt { font-size: 1.05rem; font-weight: 800; line-height: 1.35; }
`;

interface SquareStyle {
  fill: string;
  stroke: string;
  glyph: string;
}

const SQ_STYLE: Record<SquareKind, SquareStyle> = {
  start: { fill: '#472210', stroke: '#f5c26b', glyph: '♥' },
  bed: { fill: '#5b102f', stroke: '#ff5c8a', glyph: '🛏' },
  kiss: { fill: '#4a142c', stroke: '#ff5c8a', glyph: '💋' },
  tease: { fill: '#441730', stroke: '#ff7aa2', glyph: '✨' },
  truth: { fill: '#271a45', stroke: '#a98bff', glyph: '💬' },
  strip: { fill: '#4b111d', stroke: '#ff4d5e', glyph: '🎀' },
  wild: { fill: '#3d2a0d', stroke: '#f5c26b', glyph: '🃏' },
  swap: { fill: '#123829', stroke: '#3ddc84', glyph: '⇄' },
  rest: { fill: '#3c1b2e', stroke: '#f7a8c4', glyph: '💞' },
  shortcut: { fill: '#133b2a', stroke: '#3ddc84', glyph: '▲' },
  slide: { fill: '#2c1846', stroke: '#b983ff', glyph: '▼' },
  choice: { fill: '#462811', stroke: '#ffb86b', glyph: '★' },
};

const ORIGIN_TITLE: Record<string, string> = {
  kiss: 'Kiss',
  tease: 'Tease',
  truth: 'Truth',
  strip: 'Strip',
  wild: 'Wild Card',
  collision: 'Collision · Kiss Together!',
  rest: 'Rest · 30s Cuddle',
  shortcut: 'Shortcut!',
  slide: 'Slide!',
  swap: 'Swap Places!',
};

interface Coord {
  x: number;
  y: number;
}

const BOARD_W = 340;
const X_COLS = [42, 106, 170, 234, 298];
const TOP_PAD = 40;
const ROW_STEP = 72;

function squareCoord(index: number, boardLength: BoardLen): Coord {
  if (boardLength === 40 && index === 40) {
    return { x: 170, y: TOP_PAD + 8 * ROW_STEP };
  }
  const row = Math.floor(index / 5);
  const colInRow = index % 5;
  const col = row % 2 === 0 ? colInRow : 4 - colInRow;
  return { x: X_COLS[col]!, y: TOP_PAD + row * ROW_STEP };
}

function boardHeight(boardLength: BoardLen): number {
  return boardLength === 24 ? TOP_PAD + 4 * ROW_STEP + 48 : TOP_PAD + 8 * ROW_STEP + 48;
}

function buildLanePath(boardLength: BoardLen): string {
  const pts = Array.from({ length: boardLength + 1 }, (_, i) => squareCoord(i, boardLength));
  let d = `M ${pts[0]!.x} ${pts[0]!.y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]!;
    const b = pts[i + 1]!;
    if (a.y === b.y) {
      d += ` L ${b.x} ${b.y}`;
    } else if (boardLength === 40 && i === 39) {
      d += ` C ${a.x} ${a.y + 42}, ${b.x - 42} ${b.y}, ${b.x} ${b.y}`;
    } else {
      const dir = a.x > 170 ? 34 : -34;
      d += ` C ${a.x + dir} ${a.y}, ${b.x + dir} ${b.y}, ${b.x} ${b.y}`;
    }
  }
  return d;
}

const DIE_PIPS: Record<number, [number, number][]> = {
  1: [[24, 24]],
  2: [[14, 14], [34, 34]],
  3: [[14, 14], [24, 24], [34, 34]],
  4: [[14, 14], [34, 14], [14, 34], [34, 34]],
  5: [[14, 14], [34, 14], [24, 24], [14, 34], [34, 34]],
  6: [[14, 14], [34, 14], [14, 24], [34, 24], [14, 34], [34, 34]],
};

function renderDieSvg(val: number): SVGSVGElement {
  const pips = DIE_PIPS[val] ?? DIE_PIPS[1]!;
  return svgEl(
    'svg',
    { viewBox: '0 0 48 48', width: 44, height: 44, 'aria-hidden': 'true' },
    ...pips.map(([cx, cy]) => svgEl('circle', { cx, cy, r: 4.3, fill: '#1a0a14' })),
  );
}

const HEART_D = 'M0 8 C-2 3 -11 -1 -11 -7 C-11 -11 -6.5 -14 -3.2 -14 C-1.2 -14 0 -12 0 -10.5 C0 -12 1.2 -14 3.2 -14 C6.5 -14 11 -11 11 -7 C11 -1 2 3 0 8 Z';

function makeToken(seat: Seat, name: string): { root: SVGGElement; inner: SVGGElement } {
  const initial = (name.trim()[0] ?? String(seat + 1)).toUpperCase();
  const heart = svgEl('path', {
    d: HEART_D,
    fill: seatColor(seat),
    stroke: '#1a0a14',
    'stroke-width': 2.2,
  });
  const label = svgEl('text', {
    class: 'll-token-init',
    x: 0,
    y: -1,
    'text-anchor': 'middle',
    'dominant-baseline': 'central',
  });
  label.textContent = initial;
  const inner = svgEl('g', { class: 'll-token-inner' }, heart, label);
  const root = svgEl('g', { class: 'll-token' }, inner);
  return { root, inner };
}

export function createUI(ctx: UICtx<LoversLaneAction, LoversLaneSettings>): GameUI<LoversLanePub, LoversLanePriv> {
  injectStyle('lovers-lane', CSS);
  const scr = new PartyScreen(ctx.mount, { className: 'll' });
  const cardView = new CardView();
  const timer = new Timer({ onDone: () => ctx.sound('claim') });
  const boardWrap = h('div', { class: 'll-board-wrap' });
  const peekBar = h('div', { class: 'll-sq-peek' });

  let builtKey = '';
  let boardSvg: SVGSVGElement | null = null;
  let tokens: [{ root: SVGGElement; inner: SVGGElement }, { root: SVGGElement; inner: SVGGElement }] | null = null;
  let curBoardLen: BoardLen = 40;
  let visualPos: [number, number] = [0, 0];
  let lastSeq = 0;
  let animTimers: ReturnType<typeof setTimeout>[] = [];
  let animating = false;
  let lastCardId: string | null = null;
  let lastView: LoversLaneView | null = null;
  let selectedSq: number | null = null;

  const actAs = (a: LoversLaneAction, seat: Seat) => ctx.act(a, seat);
  const anyLocalSeat = (): Seat => ctx.localSeats[0] ?? 0;

  const nameOf = (seat: Seat): string => ctx.players[seat]?.name ?? ctx.settings.couple.partners[seat]!.name;

  function ticketStrip(pub: LoversLanePub): HTMLElement | null {
    if (pub.forfeits[0] === 0 && pub.forfeits[1] === 0) return null;
    return h(
      'div',
      { class: 'll-tickets' },
      ...([0, 1] as const).map((s) =>
        pub.forfeits[s] > 0 ? h('span', { class: 'll-ticket', text: `🎟️ ${nameOf(s)}: ${pub.forfeits[s]} Partner's choice` }) : null,
      ),
      h('span', { class: 'll-ticket-hint', text: "Spend one on your partner's turn to pick their card" }),
    );
  }

  function clearAnim(): void {
    for (const t of animTimers) clearTimeout(t);
    animTimers = [];
    animating = false;
  }

  function updatePeek(pub: LoversLanePub): void {
    const board = buildBoard(pub.boardLength, pub.stripEnabled);
    const idx = selectedSq ?? pub.pos[pub.actor];
    const sq = board[idx] ?? board[0]!;
    const maxH = idx === 0 ? 1 : squareZoneMaxHeat(idx, pub.boardLength, pub.maxHeat);
    const zoneName = idx === 0 ? 'Start' : idx === pub.boardLength ? 'Finish' : `${HEATS[maxH].label} zone`;
    const extra =
      sq.kind === 'shortcut'
        ? ` (+${sq.delta} squares)`
        : sq.kind === 'slide'
          ? ` (${sq.delta} squares)`
          : sq.kind === 'rest'
            ? ' (30s cuddle)'
            : '';
    peekBar.replaceChildren(
      h('span', {}, h('strong', { text: `#${sq.index} ${sq.label}${extra}` })),
      h('span', { text: zoneName }),
    );
  }

  function positionTokens(pos: [number, number], glide = false): void {
    if (!tokens) return;
    const same = pos[0] === pos[1];
    for (const seat of [0, 1] as const) {
      const c = squareCoord(pos[seat], curBoardLen);
      const dx = same ? (seat === 0 ? -11 : 11) : 0;
      const dy = same ? (seat === 0 ? -5 : 6) : 0;
      tokens[seat].root.classList.toggle('glide', glide);
      tokens[seat].root.style.transform = `translate(${c.x + dx}px, ${c.y + dy}px)`;
    }
  }

  function scrollSquareIntoView(idx: number): void {
    if (!boardSvg) return;
    const c = squareCoord(idx, curBoardLen);
    const svgH = boardHeight(curBoardLen);
    const frac = c.y / svgH;
    const target = Math.max(0, frac * boardWrap.scrollHeight - boardWrap.clientHeight / 2);
    boardWrap.scrollTop = target;
  }

  function buildBoardSvg(pub: LoversLanePub): void {
    const key = `${pub.boardLength}|${pub.stripEnabled}`;
    if (key === builtKey && boardSvg) return;
    builtKey = key;
    curBoardLen = pub.boardLength;
    const H = boardHeight(pub.boardLength);
    const squares = buildBoard(pub.boardLength, pub.stripEnabled);
    const svg = svgEl('svg', {
      class: 'll-board-svg',
      viewBox: `0 0 ${BOARD_W} ${H}`,
      role: 'img',
      'aria-label': `Lovers' Lane board with ${pub.boardLength} squares`,
    });

    // Zone labels
    const z2Y = squareCoord(pub.boardLength === 24 ? 7 : 11, pub.boardLength).y - 26;
    const z3Y = squareCoord(pub.boardLength === 24 ? 16 : 26, pub.boardLength).y - 26;
    const mkZoneLbl = (y: number, text: string, color: string) => {
      const el = svgEl('text', { class: 'll-zone-lbl', x: 14, y, fill: color });
      el.textContent = text;
      return el;
    };
    svg.append(
      mkZoneLbl(14, 'Sweet & Flirty', '#f7a8c4'),
      mkZoneLbl(z2Y, 'Steamy', '#ff7aa2'),
      mkZoneLbl(z3Y, `Up to ${HEATS[pub.maxHeat].label}`, HEATS[pub.maxHeat].color),
    );

    // Winding path
    svg.append(
      svgEl('path', {
        d: buildLanePath(pub.boardLength),
        fill: 'none',
        stroke: 'rgba(255, 168, 200, 0.28)',
        'stroke-width': 12,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      }),
    );

    // Shortcut & slide arcs
    for (const sq of squares) {
      if ((sq.kind === 'shortcut' || sq.kind === 'slide') && sq.delta) {
        const a = squareCoord(sq.index, pub.boardLength);
        const b = squareCoord(Math.max(1, Math.min(pub.boardLength - 1, sq.index + sq.delta)), pub.boardLength);
        const mx = (a.x + b.x) / 2 + (sq.kind === 'shortcut' ? -24 : 24);
        const my = (a.y + b.y) / 2;
        svg.append(
          svgEl('path', {
            d: `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`,
            fill: 'none',
            stroke: sq.kind === 'shortcut' ? 'rgba(61, 220, 132, 0.55)' : 'rgba(185, 131, 255, 0.55)',
            'stroke-width': 3,
            'stroke-dasharray': '5 4',
          }),
        );
      }
    }

    // Squares
    for (const sq of squares) {
      const c = squareCoord(sq.index, pub.boardLength);
      const sty = SQ_STYLE[sq.kind];
      const w = sq.index === 0 || sq.index === pub.boardLength ? 54 : 46;
      const hgt = 46;
      const g = svgEl('g', { class: 'll-sq', transform: `translate(${c.x}, ${c.y})` });
      g.addEventListener('click', () => {
        selectedSq = sq.index;
        if (lastView) updatePeek(lastView.pub);
      });

      g.append(
        svgEl('rect', {
          x: -w / 2,
          y: -hgt / 2,
          width: w,
          height: hgt,
          rx: 13,
          fill: sty.fill,
          stroke: sty.stroke,
          'stroke-width': 2.2,
        }),
      );

      if (sq.index === 0 || sq.index === pub.boardLength) {
        const ico = svgEl('text', { class: 'll-sq-ico', x: 0, y: -5, 'text-anchor': 'middle', 'dominant-baseline': 'central' });
        ico.textContent = sty.glyph;
        const lbl = svgEl('text', { class: 'll-sq-tag', x: 0, y: 12, 'text-anchor': 'middle', 'dominant-baseline': 'central' });
        lbl.textContent = sq.index === 0 ? 'START' : 'BED';
        g.append(ico, lbl);
      } else {
        const num = svgEl('text', { class: 'll-sq-num', x: -w / 2 + 5, y: -hgt / 2 + 12 });
        num.textContent = String(sq.index);
        const ico = svgEl('text', { class: 'll-sq-ico', x: 2, y: 6, 'text-anchor': 'middle', 'dominant-baseline': 'central' });
        ico.textContent =
          sq.kind === 'shortcut' && sq.delta
            ? `+${sq.delta}`
            : sq.kind === 'slide' && sq.delta
              ? `${sq.delta}`
              : sty.glyph;
        if (sq.kind === 'shortcut' || sq.kind === 'slide') {
          ico.setAttribute('fill', sty.stroke);
          ico.setAttribute('font-weight', '900');
          ico.setAttribute('font-size', '13px');
        }
        g.append(num, ico);
      }
      svg.append(g);
    }

    // Two heart pawns
    const p0Name = ctx.players[0]?.name ?? ctx.settings.couple.partners[0].name;
    const p1Name = ctx.players[1]?.name ?? ctx.settings.couple.partners[1].name;
    tokens = [makeToken(0, p0Name), makeToken(1, p1Name)];
    svg.append(tokens[0].root, tokens[1].root);

    boardSvg = svg;
    boardWrap.replaceChildren(svg);
    positionTokens(visualPos, false);
  }

  function triggerHop(seat: 0 | 1): void {
    if (!tokens) return;
    const inner = tokens[seat].inner;
    inner.classList.remove('hop');
    void inner.getBoundingClientRect();
    inner.classList.add('hop');
  }

  function animateMove(pub: LoversLanePub): void {
    if (pub.phase === 'over') {
      clearAnim();
      visualPos = [pub.pos[0], pub.pos[1]];
      positionTokens(visualPos, false);
      return;
    }
    const mv = pub.lastMove;
    if (!mv || mv.seq === lastSeq) {
      visualPos = [pub.pos[0], pub.pos[1]];
      positionTokens(visualPos, false);
      return;
    }

    lastSeq = mv.seq;
    selectedSq = null;
    clearAnim();

    // Step hop-by-hop from mv.from to mv.landed
    const steps: number[] = [];
    for (let p = mv.from + 1; p <= mv.landed; p++) steps.push(p);

    if (steps.length === 0) {
      visualPos = [pub.pos[0], pub.pos[1]];
      positionTokens(visualPos, false);
      return;
    }

    animating = true;
    const HOP_MS = 155;
    // Set starting visual position before hopping
    if (mv.event === 'swap') {
      visualPos[mv.actor] = mv.from;
      visualPos[mv.actor === 0 ? 1 : 0] = pub.pos[mv.actor]; // partner was on mv.to before swap
    } else {
      visualPos = [pub.pos[0], pub.pos[1]];
      visualPos[mv.actor] = mv.from;
    }
    positionTokens(visualPos, false);
    scrollSquareIntoView(mv.from);

    steps.forEach((sqIdx, idx) => {
      const t = setTimeout(() => {
        visualPos[mv.actor] = sqIdx;
        positionTokens(visualPos, false);
        triggerHop(mv.actor);
        scrollSquareIntoView(sqIdx);
        ctx.sound('click');
      }, idx * HOP_MS);
      animTimers.push(t);
    });

    const afterHops = steps.length * HOP_MS;
    if (mv.to !== mv.landed || mv.event === 'swap') {
      const glideT = setTimeout(() => {
        visualPos = [pub.pos[0], pub.pos[1]];
        positionTokens(visualPos, true);
        scrollSquareIntoView(pub.pos[mv.actor]);
        ctx.sound(mv.event === 'shortcut' ? 'claim' : mv.event === 'slide' ? 'miss' : 'flip');
      }, afterHops + 120);
      animTimers.push(glideT);

      const doneT = setTimeout(() => {
        animating = false;
        if (lastView) renderContent(lastView);
      }, afterHops + 480);
      animTimers.push(doneT);
    } else {
      const doneT = setTimeout(() => {
        animating = false;
        if (lastView) renderContent(lastView);
      }, afterHops + 120);
      animTimers.push(doneT);
    }
  }

  function renderContent(view: LoversLaneView): void {
    const { pub } = view;
    const couple = ctx.settings.couple;
    const actorName = ctx.players[pub.actor]?.name ?? couple.partners[pub.actor].name;
    const partnerSeat: 0 | 1 = pub.actor === 0 ? 1 : 0;
    const partnerName = ctx.players[partnerSeat]?.name ?? couple.partners[partnerSeat].name;

    buildBoardSvg(pub);
    updatePeek(pub);
    boardWrap.classList.toggle('compact', !animating && pub.phase !== 'roll');

    if (pub.phase === 'over') {
      timer.sync(null, 0);
      scr.setHeader('Game over', pub.endReason === 'bed' ? 'Bed reached!' : 'Finished');
      const winSeat = pub.winner ?? 0;
      const winName = ctx.players[winSeat]?.name ?? couple.partners[winSeat].name;
      scr.setPrompt(
        h(
          'div',
          { class: 'pk-prompt tone-good' },
          h('div', { class: 'pk-prompt-label', text: "Lovers' Lane" }),
          h('div', { class: 'pk-prompt-main', text: pub.endReason === 'bed' ? `${winName} reached Bed!` : 'Match ended' }),
          h('div', { class: 'pk-prompt-sub', text: `${pub.completed[0] + pub.completed[1]} moments shared` }),
        ),
      );

      let finaleNode: HTMLElement | null = null;
      if (pub.chosenFinale) {
        const raw = CARD_BY_ID.get(pub.chosenFinale.id);
        cardView.set({
          id: pub.chosenFinale.id,
          heat: pub.chosenFinale.heat,
          label: `Chosen Finale · ${winName}`,
          text: raw ? fill(raw.text, couple, winSeat) : pub.chosenFinale.id,
          sub: pub.chosenFinale.secs ? `${pub.chosenFinale.secs}s finale` : 'Take your time tonight',
        });
        finaleNode = cardView.el;
      }

      scr.setBody(
        finaleNode,
        revealList(ctx.players, [
          { label: ctx.players[0]?.name ?? 'Partner 1', value: `Square ${pub.pos[0]}/${pub.boardLength} · ${pub.completed[0]} done`, seat: 0, highlight: pub.winner === 0 },
          { label: ctx.players[1]?.name ?? 'Partner 2', value: `Square ${pub.pos[1]}/${pub.boardLength} · ${pub.completed[1]} done`, seat: 1, highlight: pub.winner === 1 },
        ]),
        ...([0, 1] as const)
          .filter((st) => pub.forfeits[st] > 0)
          .map((st) => h('p', { class: 'll-favours', text: `🎟️ ${nameOf(st)} can claim ${pub.forfeits[st]} favour${pub.forfeits[st] === 1 ? '' : 's'} tonight` })),
      );
      scr.setFooter();
      return;
    }

    const headerSub =
      animating && pub.lastMove
        ? `Rolled ${pub.lastMove.die}!`
        : pub.phase === 'roll'
          ? 'Roll'
          : pub.phase === 'choice'
            ? 'Their pick'
            : pub.phase === 'choosing'
              ? "Partner's choice"
              : pub.phase === 'finale'
                ? 'Finale'
                : ORIGIN_TITLE[pub.origin ?? ''] ?? 'Card';
    scr.setHeader(`Turn ${pub.turn}`, headerSub);

    const turnBanner = h(
      'div',
      { class: 'll-turn' },
      avatar(actorName, pub.actor, 'md'),
      h('span', { class: 'll-turn-name', text: `${actorName}'s turn` }),
      h('span', {
        class: 'll-turn-sub',
        text: animating && pub.lastMove
          ? `Rolled a ${pub.lastMove.die}…`
          : pub.phase === 'roll'
            ? `Square ${pub.pos[pub.actor]} of ${pub.boardLength}`
            : pub.phase === 'choice'
              ? `${partnerName} picks the card!`
              : pub.phase === 'finale'
                ? `${actorName} reached Bed!`
                : `Square ${pub.pos[pub.actor]} of ${pub.boardLength}`,
      }),
    );
    scr.setPrompt(turnBanner);

    if (animating) {
      timer.sync(null, 0);
      scr.setBody(boardWrap, peekBar);
      const dieVal = pub.lastMove?.die ?? 1;
      scr.setFooter(
        h(
          'div',
          { class: 'll-roll-row' },
          h('div', { class: 'll-die spin', attrs: { 'aria-label': `Rolled ${dieVal}` } }, renderDieSvg(dieVal)),
          note(`${actorName} rolled ${dieVal}!`, { pulse: true }),
        ),
      );
      return;
    }

    // phase === 'roll'
    if (pub.phase === 'roll') {
      lastCardId = null;
      timer.sync(null, 0);
      scr.setBody(boardWrap, peekBar);
      const myTurn = ctx.localSeats.includes(pub.actor);
      const dieVal = pub.lastMove?.die ?? 6;
      const dieBox = h('div', { class: 'll-die', attrs: { 'aria-label': `Last roll ${dieVal}` } }, renderDieSvg(dieVal));

      if (myTurn) {
        scr.setFooter(
          h(
            'div',
            { class: 'll-roll-row' },
            dieBox,
            bigButton(`Roll die (${actorName})`, () => (ctx.sound('shuffle'), actAs({ t: 'roll' }, pub.actor)), { variant: 'primary' }),
          ),
        );
      } else {
        scr.setFooter(note(`Waiting for ${actorName} to roll…`, { pulse: true }));
      }
      return;
    }

    // phase === 'choice' (Their pick square: the partner picks the deck)
    if (pub.phase === 'choice') {
      timer.sync(null, 0);
      const canChoose = ctx.localSeats.includes(partnerSeat);
      const decks: { kind: ChoiceDeck; label: string }[] = [
        { kind: 'kiss', label: '💋 Kiss' },
        { kind: 'tease', label: '✨ Tease' },
        { kind: 'truth', label: '💬 Truth' },
        ...(pub.stripEnabled ? [{ kind: 'strip' as const, label: '🎀 Strip' }] : []),
        { kind: 'wild', label: '🃏 Wild' },
      ];
      const grid = h(
        'div',
        { class: 'll-choice-grid' },
        ...decks.map((d) => {
          const b = h('button', {
            class: 'll-choice-btn',
            text: d.label,
            attrs: { type: 'button' },
            on: { click: () => (ctx.sound('flip'), actAs({ t: 'chooseKind', kind: d.kind }, partnerSeat)) },
          });
          b.disabled = !canChoose;
          return b;
        }),
      );
      const banner = h(
        'div',
        { class: 'll-event-banner' },
        h('div', { text: `★ Their Pick!` }),
        h('div', { class: 'll-event-sub', text: `${partnerName}, pick which deck ${actorName} draws from.` }),
      );
      scr.setBody(banner, grid, boardWrap, peekBar);
      scr.setFooter(canChoose ? null : note(`Waiting for ${partnerName} to pick…`, { pulse: true }));
      return;
    }

    // phase === 'choosing' (partner spent a Partner's choice ticket on the actor's card)
    if (pub.phase === 'choosing') {
      lastCardId = null;
      timer.sync(null, 0);
      const chooser = pub.chooser ?? partnerSeat;
      const chooserName = nameOf(chooser);
      const options = pub.options ?? view.priv?.options ?? null;
      const iChoose = ctx.localSeats.includes(chooser) && !!options;
      if (iChoose) {
        const list = h(
          'div',
          { class: 'll-ticket-options' },
          ...options!.map((id) => {
            const c = CARD_BY_ID.get(id);
            return h(
              'button',
              { class: 'll-ticket-option', attrs: { type: 'button' }, on: { click: () => (ctx.sound('flip'), actAs({ t: 'pickFor', id }, chooser)) } },
              h('span', { class: 'll-ticket-meta' }, c ? heatBadge(c.heat) : null, c?.secs ? h('span', { text: `${c.secs}s` }) : null),
              h('span', { text: c ? fill(c.text, couple, pub.actor) : id }),
            );
          }),
        );
        scr.setBody(note(`🎟️ ${chooserName}, pick the card ${actorName} has to do:`), list, ticketStrip(pub));
      } else {
        scr.setBody(note(`🎟️ ${chooserName} spent a Partner's choice token and is picking your card…`, { pulse: true }), ticketStrip(pub));
      }
      scr.setFooter();
      return;
    }

    // phase === 'finale'
    if (pub.phase === 'finale') {
      timer.sync(null, 0);
      const winSeat = pub.winner ?? pub.actor;
      const winName = ctx.players[winSeat]?.name ?? couple.partners[winSeat].name;
      const canPick = ctx.localSeats.includes(winSeat);
      const list = h(
        'div',
        { class: 'll-finale-list' },
        ...pub.finaleChoices.map((fc, i) => {
          const raw = CARD_BY_ID.get(fc.id);
          const txt = raw ? fill(raw.text, couple, winSeat) : fc.id;
          const btn = h(
            'button',
            {
              class: 'll-finale-opt',
              attrs: { type: 'button' },
              on: { click: () => (ctx.sound('win'), actAs({ t: 'pickFinale', index: i }, winSeat)) },
            },
            h('div', { class: 'll-finale-top' }, h('span', { class: 'll-finale-num', text: `Finale Option ${i + 1}` }), heatBadge(fc.heat)),
            h('div', { class: 'll-finale-txt', text: txt }),
          );
          btn.disabled = !canPick;
          return btn;
        }),
      );
      const banner = h(
        'div',
        { class: 'll-event-banner' },
        h('div', { text: `🛏️ ${winName} reached Bed!` }),
        h('div', { class: 'll-event-sub', text: canPick ? 'Pick your Finale to end the match:' : `Waiting for ${winName} to pick the Finale…` }),
      );
      scr.setBody(banner, list, boardWrap);
      scr.setFooter(canPick ? null : note(`Waiting for ${winName}…`, { pulse: true }));
      return;
    }

    // phase === 'card' (card square, collision, rest, shortcut, slide, swap)
    const origin = pub.origin ?? 'kiss';
    const isBoardMoveOnly = origin === 'shortcut' || origin === 'slide' || origin === 'swap';

    if (isBoardMoveOnly) {
      timer.sync(null, 0);
      const mv = pub.lastMove;
      const headline =
        origin === 'shortcut'
          ? `🪜 Shortcut! Leap +${mv?.delta ?? 3} to square #${pub.pos[pub.actor]}`
          : origin === 'slide'
            ? `🛝 Slide! Slip back ${mv?.delta ?? -3} to square #${pub.pos[pub.actor]}`
            : `💞 Swap! ${actorName} & ${partnerName} traded places`;
      const subText =
        origin === 'swap'
          ? `${actorName} is now at #${pub.pos[pub.actor]} · ${partnerName} is at #${pub.pos[partnerSeat]}`
          : `Rolled ${mv?.die ?? ''} onto #${mv?.landed ?? ''}`;
      const banner = h('div', { class: 'll-event-banner' }, h('div', { text: headline }), h('div', { class: 'll-event-sub', text: subText }));
      scr.setBody(banner, boardWrap, peekBar);
      scr.setFooter(bigButton('Continue', () => (ctx.sound('click'), actAs({ t: 'done' }, anyLocalSeat())), { variant: 'good' }));
      return;
    }

    if (origin === 'rest') {
      const restId = `rest-${pub.turn}-${pub.pos[pub.actor]}`;
      if (restId !== lastCardId) {
        lastCardId = restId;
        ctx.sound('deal');
      }
      const restText = couple.apart
        ? `Take 30 quiet seconds together on the call — breathe, smile, and tell ${partnerName} one sweet thing.`
        : `Curl up and cuddle closely with ${partnerName} for 30 quiet seconds. No rush, just warmth.`;
      cardView.set({
        id: restId,
        heat: 1,
        label: `Rest · ${actorName}`,
        text: restText,
        sub: '30-second cuddle break',
      });
      timer.sync(pub.timer ? pub.timer.n : null, pub.timer?.limitMs ?? 0);
      scr.setBody(cardView.el, timer.el, boardWrap, peekBar, ticketStrip(pub));
      const canSkip = ctx.localSeats.includes(pub.actor);
      scr.setFooter(
        buttonRow(
          bigButton('Done', () => (ctx.sound('claim'), actAs({ t: 'done' }, anyLocalSeat())), { variant: 'good' }),
          canSkip ? skipButton(() => (ctx.sound('click'), actAs({ t: 'skip' }, pub.actor)), { sub: `Gives ${partnerName} a "Partner's choice" token` }) : null,
        ),
      );
      return;
    }

    // Standard card or Collision
    const active = pub.card!;
    const rawCard = CARD_BY_ID.get(active.id);
    const filledText = rawCard ? fill(rawCard.text, couple, pub.actor) : active.id;
    if (active.id !== lastCardId) {
      lastCardId = active.id;
      ctx.sound('deal');
    }
    const label = origin === 'collision' ? `Collision · Both Kiss!` : `${ORIGIN_TITLE[origin] ?? 'Card'} · ${actorName}`;
    const sub =
      origin === 'collision'
        ? `${actorName} landed on ${partnerName}'s square #${pub.pos[pub.actor]}!`
        : [
            active.chosenBy !== undefined ? `🎟️ Chosen by ${nameOf(active.chosenBy)}` : '',
            active.secs ? `${active.secs}-second timer` : origin === 'truth' ? `Answer out loud to ${partnerName}` : '',
          ]
            .filter(Boolean)
            .join(' · ') || undefined;

    cardView.set({
      id: active.id,
      heat: active.heat,
      label,
      text: filledText,
      sub,
    });
    timer.sync(pub.timer ? pub.timer.n : null, pub.timer?.limitMs ?? 0);
    scr.setBody(cardView.el, timer.el, boardWrap, peekBar, ticketStrip(pub));

    const canSkip = ctx.localSeats.includes(pub.actor);
    const spendBtn =
      ctx.localSeats.includes(partnerSeat) && pub.forfeits[partnerSeat] > 0 && active.chosenBy === undefined
        ? bigButton(
            `🎟️ ${ctx.mode === 'pass' ? `${partnerName}: use` : 'Use'} Partner's choice (${pub.forfeits[partnerSeat]} left)`,
            () => (ctx.sound('shuffle'), actAs({ t: 'spend' }, partnerSeat)),
            { variant: 'ghost' },
          )
        : null;
    scr.setFooter(
      bigButton('Done', () => (ctx.sound('claim'), actAs({ t: 'done' }, anyLocalSeat())), { variant: 'good' }),
      canSkip
        ? skipButton(() => (ctx.sound('click'), actAs({ t: 'skip' }, pub.actor)), {
            sub: active.chosenBy !== undefined ? `${partnerName} gets the token back` : `Gives ${partnerName} a "Partner's choice" token`,
          })
        : null,
      spendBtn,
    );
  }

  return {
    update(view) {
      lastView = view;
      buildBoardSvg(view.pub);
      animateMove(view.pub);
      renderContent(view);
    },
    destroy() {
      clearAnim();
      timer.destroy();
      scr.destroy();
    },
  };
}
