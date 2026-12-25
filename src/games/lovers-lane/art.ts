/**
 * "Night Walk" art for Lovers' Lane: the board is a lantern-lit street climbing from the Start plaza to a house whose
 * bedroom window lights up when someone reaches Bed. Everything here is code-drawn SVG, built ONCE per board
 * (length + strip setting); only the two lantern pawns, the "you are here" ring and the window glow change later,
 * and they change by CSS transform / opacity only.
 */
import { HEATS, type Heat } from '../../couple/setup';
import { seatColor } from '../../party/kit';
import { svgEl } from '../../ui/dom';
import { buildBoard, squareZoneMaxHeat, trailSquare, type BoardLen, type BoardSquare, type SquareKind } from './engine';

// ---- geometry ---------------------------------------------------------------------------------

export const BOARD_W = 340;
const X_COLS = [42, 106, 170, 234, 298] as const;
/** Space above the top row for the house and the Bed sign. */
const TOP = 150;
const ROW = 84;
const BOTTOM = 52;

export interface Pt {
  x: number;
  y: number;
}

const rowsOf = (len: BoardLen): number => Math.ceil(len / 5);

export function boardHeight(len: BoardLen): number {
  return TOP + rowsOf(len) * ROW + BOTTOM - 20;
}

/** Centre of square `i` (0 = Start at the bottom, `len` = Bed in front of the house at the top). */
export function squareXY(i: number, len: BoardLen): Pt {
  if (i >= len) return { x: 170, y: 120 };
  const rows = rowsOf(len);
  const row = Math.floor(i / 5);
  const c = i % 5;
  const col = row % 2 === 0 ? c : 4 - c;
  return { x: X_COLS[col]!, y: TOP + (rows - 1 - row) * ROW + 30 };
}

/** Path segment from square i to i+1 (straight along a street, a bend round the lamp at a street's end). */
function segment(i: number, len: BoardLen): string {
  const a = squareXY(i, len);
  const b = squareXY(i + 1, len);
  if (i + 1 >= len) return `M ${a.x} ${a.y} C ${a.x} ${a.y - 48}, ${b.x} ${b.y + 40}, ${b.x} ${b.y}`;
  if (a.y === b.y) return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
  const bulge = a.x > 170 ? 34 : -34;
  return `M ${a.x} ${a.y} C ${a.x + bulge} ${a.y}, ${b.x + bulge} ${b.y}, ${b.x} ${b.y}`;
}

function lanePath(len: BoardLen): string {
  const start = squareXY(0, len);
  let d = `M ${start.x} ${start.y}`;
  for (let i = 0; i < len; i++) d += ' ' + segment(i, len).replace(/^M \S+ \S+ /, '');
  return d;
}

/** Zone edges: the last square of the sweet zone and of the steamy zone. */
export function zoneEnds(len: BoardLen): [number, number] {
  return len === 24 ? [6, 15] : [10, 25];
}

// ---- square look ------------------------------------------------------------------------------

export interface KindLook {
  /** Sign border / neon colour. */
  ink: string;
  glyph: string;
  word: string;
}

export const KIND: Record<SquareKind, KindLook> = {
  start: { ink: '#ffc46b', glyph: '♥', word: 'Start' },
  bed: { ink: '#ffc46b', glyph: '🛏', word: 'Bed' },
  kiss: { ink: '#ff6f9c', glyph: '💋', word: 'Kiss' },
  tease: { ink: '#ff9ec0', glyph: '✨', word: 'Tease' },
  truth: { ink: '#a99bff', glyph: '💬', word: 'Truth' },
  strip: { ink: '#ff5468', glyph: '🎀', word: 'Strip' },
  wild: { ink: '#ffc46b', glyph: '🃏', word: 'Wild' },
  swap: { ink: '#7fe0a8', glyph: '⇄', word: 'Swap' },
  rest: { ink: '#f7b8d0', glyph: '☾', word: 'Rest' },
  shortcut: { ink: '#4fe0d4', glyph: '↗', word: 'Shortcut' },
  slide: { ink: '#b48cff', glyph: '↘', word: 'Slide' },
  choice: { ink: '#4fe0d4', glyph: '★', word: 'Their pick' },
};

/** One line explaining a square, for the peek bar and the legend. */
export function squareInfo(sq: BoardSquare): string {
  switch (sq.kind) {
    case 'start':
      return 'Where you both set out';
    case 'bed':
      return 'First one here picks the Finale';
    case 'kiss':
    case 'tease':
    case 'truth':
    case 'strip':
    case 'wild':
      return `Draw a ${KIND[sq.kind].word} card`;
    case 'swap':
      return 'Trade places with your partner';
    case 'rest':
      return '30 seconds of cuddling, no card';
    case 'shortcut':
      return `Glowing alley: jump ahead ${sq.delta ?? 0}`;
    case 'slide':
      return `Steps down: go back ${Math.abs(sq.delta ?? 0)}`;
    case 'choice':
      return 'Your partner picks which deck you draw';
  }
}

export function zoneName(i: number, len: BoardLen, maxHeat: Heat): string {
  if (i === 0) return 'Start plaza';
  if (i >= len) return 'The house';
  return `${HEATS[squareZoneMaxHeat(i, len, maxHeat)].label} quarter`;
}

// ---- deterministic scatter --------------------------------------------------------------------

function lcg(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ---- the board --------------------------------------------------------------------------------

export interface BoardArt {
  svg: SVGSVGElement;
  /** Lantern pawns (root moves with transform, inner hops). */
  pawns: [Pawn, Pawn];
  /** Dashed ring on the square that matters now. */
  here: SVGGElement;
  /** Ring on a square the player tapped to read. */
  pick: SVGGElement;
  /** House group: add class "lit" when someone reaches Bed. */
  house: SVGGElement;
  squares: SVGGElement[];
}

export interface Pawn {
  root: SVGGElement;
  inner: SVGGElement;
}

const NIGHT_TOP = '#0b0e26';
const NIGHT_LOW = '#1c1533';
const BUILDING = '#171936';
const BUILDING_2 = '#1f1f44';
const WINDOW = '#ffcf7a';

function text(x: number, y: number, s: string, attrs: Record<string, string | number> = {}): SVGTextElement {
  const t = svgEl('text', { x, y, ...attrs });
  t.textContent = s;
  return t;
}

/** Lantern pawn drawn around (0, 0); its foot rests at y = 11. */
export function makePawn(seat: number, name: string): Pawn {
  const color = seatColor(seat);
  const initial = (name.trim()[0] ?? String(seat + 1)).toUpperCase();
  const inner = svgEl(
    'g',
    { class: 'll-pawn-inner' },
    svgEl('circle', { cx: 0, cy: 0, r: 15, fill: color, opacity: 0.22 }),
    svgEl('path', { d: 'M-4.5 -12 Q0 -19 4.5 -12', fill: 'none', stroke: '#e9dcc4', 'stroke-width': 1.6 }),
    svgEl('rect', { x: -7, y: -13, width: 14, height: 4.5, rx: 1.5, fill: '#2a2140', stroke: '#e9dcc4', 'stroke-width': 1 }),
    svgEl('rect', { x: -6.5, y: -8.5, width: 13, height: 16, rx: 3.5, fill: color, stroke: '#14102a', 'stroke-width': 1.6 }),
    svgEl('path', { d: 'M-2.2 -8.5 V7.5 M2.2 -8.5 V7.5', stroke: '#14102a', 'stroke-width': 0.8, opacity: 0.35 }),
    svgEl('rect', { x: -7.5, y: 7, width: 15, height: 4.5, rx: 1.5, fill: '#2a2140', stroke: '#e9dcc4', 'stroke-width': 1 }),
    text(0, 0.5, initial, { class: 'll-pawn-init', 'text-anchor': 'middle', 'dominant-baseline': 'central' }),
  );
  const root = svgEl('g', { class: `ll-pawn seat-${seat}`, 'aria-hidden': 'true' }, inner);
  return { root, inner };
}

function house(): SVGGElement {
  const g = svgEl('g', { class: 'll-house' });
  // Roof, walls, chimney.
  g.append(
    svgEl('rect', { x: 214, y: 14, width: 12, height: 22, fill: BUILDING_2 }),
    svgEl('path', { d: 'M88 46 L170 8 L252 46 Z', fill: '#26214a', stroke: '#3a3366', 'stroke-width': 1.5 }),
    svgEl('rect', { x: 98, y: 46, width: 144, height: 52, fill: '#1d1a3e', stroke: '#3a3366', 'stroke-width': 1.5 }),
    // Side windows (always faintly lit).
    svgEl('rect', { x: 110, y: 58, width: 16, height: 18, rx: 2, fill: WINDOW, opacity: 0.28 }),
    svgEl('rect', { x: 214, y: 58, width: 16, height: 18, rx: 2, fill: WINDOW, opacity: 0.28 }),
  );
  // The bedroom window: a dark pane, a glow that fades in, and two curtains that draw apart.
  const glow = svgEl('rect', { class: 'll-win-glow', x: 146, y: 54, width: 48, height: 32, rx: 3, fill: WINDOW });
  const halo = svgEl('ellipse', { class: 'll-win-halo', cx: 170, cy: 70, rx: 58, ry: 34, fill: WINDOW });
  const curL = svgEl('rect', { class: 'll-cur-l', x: 146, y: 54, width: 24, height: 32, fill: '#8d2e55' });
  const curR = svgEl('rect', { class: 'll-cur-r', x: 170, y: 54, width: 24, height: 32, fill: '#8d2e55' });
  g.append(
    halo,
    svgEl('rect', { x: 146, y: 54, width: 48, height: 32, rx: 3, fill: '#0c0b20' }),
    glow,
    svgEl('g', { class: 'll-curtains' }, curL, curR),
    svgEl('rect', { x: 146, y: 54, width: 48, height: 32, rx: 3, fill: 'none', stroke: '#e9dcc4', 'stroke-width': 2 }),
    svgEl('path', { d: 'M170 54 V86 M146 70 H194', stroke: '#e9dcc4', 'stroke-width': 1.2, opacity: 0.7 }),
    // Door step.
    svgEl('rect', { x: 140, y: 96, width: 60, height: 5, rx: 2, fill: '#3a3366' }),
  );
  return g;
}

/** A row of shopfront silhouettes behind a street, with a few lit windows. */
function skyline(yBase: number, rnd: () => number): SVGGElement {
  const g = svgEl('g', { class: 'll-skyline' });
  let x = 0;
  while (x < BOARD_W) {
    const w = 26 + Math.floor(rnd() * 34);
    const hgt = 18 + Math.floor(rnd() * 22);
    const fill = rnd() < 0.5 ? BUILDING : BUILDING_2;
    g.append(svgEl('rect', { x, y: yBase - hgt, width: w, height: hgt, fill }));
    if (rnd() < 0.35) g.append(svgEl('path', { d: `M${x} ${yBase - hgt} L${x + w / 2} ${yBase - hgt - 8} L${x + w} ${yBase - hgt} Z`, fill }));
    for (let wx = x + 5; wx < x + w - 6; wx += 9) {
      for (let wy = yBase - hgt + 5; wy < yBase - 8; wy += 9) {
        if (rnd() < 0.22) g.append(svgEl('rect', { x: wx, y: wy, width: 4, height: 5, fill: WINDOW, opacity: (0.35 + rnd() * 0.45).toFixed(2) }));
      }
    }
    x += w + 1;
  }
  return g;
}

/** Street lamp standing on the far kerb; `y` is where the post meets the kerb. */
function lamp(x: number, y: number): SVGGElement {
  return svgEl(
    'g',
    { class: 'll-lamp' },
    svgEl('circle', { cx: x, cy: y - 30, r: 20, fill: 'url(#ll-lamp-glow)' }),
    svgEl('path', { d: `M${x} ${y} V${y - 26}`, stroke: '#4a437a', 'stroke-width': 2.2 }),
    svgEl('rect', { x: x - 4, y: y - 35, width: 8, height: 10, rx: 2, fill: WINDOW, stroke: '#4a437a', 'stroke-width': 1.4 }),
  );
}

function sign(sq: BoardSquare, len: BoardLen): SVGGElement {
  const c = squareXY(sq.index, len);
  const look = KIND[sq.kind];
  const g = svgEl('g', { class: `ll-sq k-${sq.kind}`, transform: `translate(${c.x} ${c.y})`, 'data-sq': sq.index });
  if (sq.kind === 'start') {
    g.append(
      svgEl('ellipse', { cx: 0, cy: 2, rx: 30, ry: 22, fill: '#2a2140', stroke: look.ink, 'stroke-width': 2 }),
      text(0, -6, look.glyph, { class: 'll-sq-glyph', 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: look.ink }),
      text(0, 10, 'START', { class: 'll-sq-word', 'text-anchor': 'middle', 'dominant-baseline': 'central' }),
    );
    return g;
  }
  if (sq.kind === 'bed') {
    g.append(
      svgEl('rect', { x: -34, y: -17, width: 68, height: 34, rx: 9, fill: '#2a1438', stroke: look.ink, 'stroke-width': 2.2 }),
      text(-14, 0, look.glyph, { class: 'll-sq-glyph', 'text-anchor': 'middle', 'dominant-baseline': 'central' }),
      text(10, 0, 'BED', { class: 'll-sq-word big', 'text-anchor': 'middle', 'dominant-baseline': 'central' }),
    );
    return g;
  }
  if (sq.kind === 'choice') {
    // Their pick: a teal diamond street sign, never confused with the lantern pawns or the ticket stubs.
    g.append(
      svgEl('rect', { x: -16, y: -16, width: 32, height: 32, rx: 4, transform: 'rotate(45)', fill: '#0f3439', stroke: look.ink, 'stroke-width': 2.2 }),
      text(0, -1, look.glyph, { class: 'll-sq-glyph star', 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: look.ink }),
      text(0, 30, String(sq.index), { class: 'll-sq-num', 'text-anchor': 'middle' }),
    );
    return g;
  }
  // Hanging shop sign: bracket, plate with a neon edge, glyph and square number.
  g.append(
    svgEl('path', { d: 'M-12 -25 V-19 M12 -25 V-19', stroke: '#5a5288', 'stroke-width': 1.4 }),
    svgEl('rect', { x: -21, y: -19, width: 42, height: 38, rx: 8, fill: '#1d1838', stroke: look.ink, 'stroke-width': 2 }),
    text(-17, 15, String(sq.index), { class: 'll-sq-num' }),
  );
  if (sq.kind === 'shortcut' || sq.kind === 'slide') {
    const n = sq.delta ?? 0;
    g.append(text(1, 5, `${look.glyph}${n > 0 ? '+' : '−'}${Math.abs(n)}`, { class: 'll-sq-move', 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: look.ink }));
  } else {
    g.append(text(2, 5, look.glyph, { class: `ll-sq-glyph${sq.kind === 'swap' || sq.kind === 'rest' ? ' sym' : ''}`, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: look.ink }));
  }
  return g;
}

/** Where a shortcut or slide square sends you (same clamp as the engine). */
function alleyEnd(sq: BoardSquare, len: BoardLen): number {
  return Math.max(1, Math.min(len - 1, sq.index + (sq.delta ?? 0)));
}

/** Arc of a glowing alley (over the rooftops) or steps down (under the street), clear of the signs. */
function alleyPath(from: number, to: number, kind: SquareKind, len: BoardLen): string {
  const a = squareXY(from, len);
  const b = squareXY(to, len);
  const mx = (a.x + b.x) / 2 + (a.x === b.x ? (a.x > 170 ? 40 : -40) : 0);
  const my = (a.y + b.y) / 2 + (kind === 'shortcut' ? -1 : 1) * (a.y === b.y ? 60 : 30);
  return `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`;
}

function ring(cls: string): SVGGElement {
  return svgEl('g', { class: cls, 'aria-hidden': 'true' }, svgEl('circle', { cx: 0, cy: 0, r: 27, fill: 'none', 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }));
}

/** Build the whole static board once. `names` label the lantern pawns with initials. */
export function buildBoardArt(len: BoardLen, strip: boolean, maxHeat: Heat, names: [string, string]): BoardArt {
  const H = boardHeight(len);
  const squares = buildBoard(len, strip);
  const svg = svgEl('svg', {
    class: 'll-board-svg',
    viewBox: `0 0 ${BOARD_W} ${H}`,
    role: 'img',
    'aria-label': `Lovers' Lane: a ${len}-square night walk from Start to Bed`,
  });
  const rnd = lcg(len * 7919 + 17);

  // Sky (one static gradient), moon and stars.
  svg.append(
    svgEl(
      'defs',
      {},
      svgEl(
        'linearGradient',
        { id: 'll-sky', x1: 0, y1: 0, x2: 0, y2: 1 },
        svgEl('stop', { offset: 0, 'stop-color': NIGHT_TOP }),
        svgEl('stop', { offset: 1, 'stop-color': NIGHT_LOW }),
      ),
      svgEl(
        'radialGradient',
        { id: 'll-lamp-glow' },
        svgEl('stop', { offset: 0, 'stop-color': WINDOW, 'stop-opacity': 0.45 }),
        svgEl('stop', { offset: 1, 'stop-color': WINDOW, 'stop-opacity': 0 }),
      ),
    ),
    svgEl('rect', { x: 0, y: 0, width: BOARD_W, height: H, fill: 'url(#ll-sky)' }),
  );
  const stars = svgEl('g', { class: 'll-stars', fill: '#fff6e0' });
  for (let i = 0; i < 46; i++) {
    stars.append(svgEl('circle', { cx: (rnd() * BOARD_W).toFixed(1), cy: (rnd() * H * 0.96).toFixed(1), r: (0.5 + rnd() * 0.9).toFixed(2), opacity: (0.25 + rnd() * 0.5).toFixed(2) }));
  }
  svg.append(
    stars,
    svgEl('circle', { cx: 46, cy: 34, r: 15, fill: '#fff1d0', opacity: 0.92 }),
    svgEl('circle', { cx: 53, cy: 29, r: 13, fill: NIGHT_TOP }),
  );

  // House at the top.
  const home = house();
  svg.append(home);

  // Streets: a skyline behind each, then lamps at the bends.
  const rows = rowsOf(len);
  for (let r = 0; r < rows; r++) {
    const y = squareXY(r * 5, len).y;
    svg.append(skyline(y - 24, rnd));
  }
  // Lamps between the signs, alternating sides so every street has its own pool of light.
  for (let r = 0; r < rows; r++) {
    const y = squareXY(r * 5, len).y;
    svg.append(lamp(r % 2 === 0 ? 138 : 202, y - 14));
  }

  // The lane: dark cobbled bed, a warm tint per heat quarter, a dashed centre line.
  const lane = lanePath(len);
  svg.append(
    svgEl('path', { d: lane, fill: 'none', stroke: '#0a0a1c', 'stroke-width': 26, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    svgEl('path', { d: lane, fill: 'none', stroke: '#2b2650', 'stroke-width': 21, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
  );
  const tint = svgEl('g', { class: 'll-lane-tint', fill: 'none', 'stroke-width': 21, 'stroke-linecap': 'round', opacity: 0.2 });
  for (let i = 0; i < len; i++) {
    const heat = squareZoneMaxHeat(i + 1 >= len ? len - 1 : i + 1, len, maxHeat);
    tint.append(svgEl('path', { d: segment(i, len), stroke: HEATS[heat].color }));
  }
  svg.append(tint, svgEl('path', { d: lane, fill: 'none', stroke: '#e9dcc4', 'stroke-width': 1.4, 'stroke-dasharray': '2 7', opacity: 0.35 }));

  // Glowing alleys (shortcuts) and steps down (slides).
  for (const sq of squares) {
    if ((sq.kind !== 'shortcut' && sq.kind !== 'slide') || !sq.delta) continue;
    const d = alleyPath(sq.index, alleyEnd(sq, len), sq.kind, len);
    if (sq.kind === 'shortcut') {
      svg.append(
        svgEl('path', { d, fill: 'none', stroke: KIND.shortcut.ink, 'stroke-width': 9, opacity: 0.16, 'stroke-linecap': 'round' }),
        svgEl('path', { d, fill: 'none', stroke: KIND.shortcut.ink, 'stroke-width': 2.2, 'stroke-dasharray': '6 4', opacity: 0.85 }),
      );
    } else {
      svg.append(
        svgEl('path', { d, fill: 'none', stroke: KIND.slide.ink, 'stroke-width': 8, 'stroke-dasharray': '2.5 4', opacity: 0.5 }),
        svgEl('path', { d, fill: 'none', stroke: KIND.slide.ink, 'stroke-width': 1.4, opacity: 0.8 }),
      );
    }
  }

  // Quarter street signs.
  const [z1, z2] = zoneEnds(len);
  const zoneSign = (i: number, label: string, ink: string) => {
    const c = squareXY(i, len);
    const w = label.length * 6.2 + 14;
    const x = c.x > 170 ? BOARD_W - w - 4 : 4;
    return svgEl(
      'g',
      { class: 'll-zone' },
      svgEl('rect', { x, y: c.y - 58, width: w, height: 16, rx: 3, fill: '#0f1a2e', stroke: ink, 'stroke-width': 1.2 }),
      text(x + w / 2, c.y - 50, label, { class: 'll-zone-txt', 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: ink }),
    );
  };
  svg.append(
    zoneSign(1, `${HEATS[Math.min(2, maxHeat) as Heat].label} quarter`, HEATS[Math.min(2, maxHeat) as Heat].color),
    zoneSign(z1 + 1, `${HEATS[Math.min(3, maxHeat) as Heat].label} quarter`, HEATS[Math.min(3, maxHeat) as Heat].color),
    zoneSign(z2 + 1, `${HEATS[Math.min(4, maxHeat) as Heat].label} quarter`, HEATS[Math.min(4, maxHeat) as Heat].color),
  );

  // Signs.
  const here = ring('ll-here');
  const pick = ring('ll-pick');
  svg.append(here);
  const sqEls: SVGGElement[] = [];
  for (const sq of squares) {
    const g = sign(sq, len);
    sqEls.push(g);
    svg.append(g);
  }
  svg.append(pick);

  const pawns: [Pawn, Pawn] = [makePawn(0, names[0]), makePawn(1, names[1])];
  svg.append(pawns[0].root, pawns[1].root);
  return { svg, pawns, here, pick, house: home, squares: sqEls };
}

/** Where a pawn stands on square i: each partner has a side of the sign, so they never hide each other. */
export function pawnXY(i: number, len: BoardLen, seat: 0 | 1): Pt {
  const c = squareXY(i, len);
  if (i >= len) return { x: c.x + (seat === 0 ? -48 : 48), y: c.y - 4 };
  return { x: c.x + (seat === 0 ? -17 : 17), y: c.y - 16 };
}

// ---- small pictures ---------------------------------------------------------------------------

/** The two partners' routes on a small map of the walk (results panel). */
export function routeMap(len: BoardLen, trails: [number[], number[]], lit: boolean, names: [string, string], strip = true): SVGSVGElement {
  const H = boardHeight(len);
  const board = buildBoard(len, strip);
  const endOf = (t: number[]) => trailSquare(t[t.length - 1] ?? 0);
  const svg = svgEl('svg', {
    class: 'll-route-svg',
    viewBox: `0 0 ${BOARD_W} ${H}`,
    role: 'img',
    'aria-label': `The routes you walked: ${names[0]} to square ${endOf(trails[0])}, ${names[1]} to square ${endOf(trails[1])}`,
  });
  svg.append(
    svgEl('rect', { x: 0, y: 0, width: BOARD_W, height: H, rx: 14, fill: NIGHT_TOP }),
    svgEl('path', { d: lanePath(len), fill: 'none', stroke: '#2b2650', 'stroke-width': 22, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
  );
  const home = house();
  if (lit) home.classList.add('lit');
  svg.append(home);
  for (let i = 0; i <= len; i++) {
    const c = squareXY(i, len);
    svg.append(svgEl('circle', { cx: c.x, cy: c.y, r: i === 0 || i === len ? 6 : 2.6, fill: '#5a5288' }));
  }
  for (const seat of [0, 1] as const) {
    const t = trails[seat];
    const off = seat === 0 ? -4.5 : 4.5;
    const color = seatColor(seat);
    // Walks follow the lane square by square; alleys and steps follow their arc; a swap is a dotted jump.
    let walk = '';
    let alley = '';
    let swap = '';
    const stops: number[] = [];
    for (let k = 1; k < t.length; k++) {
      const from = trailSquare(t[k - 1]!);
      const to = trailSquare(t[k]!);
      if (t[k]! >= 0) {
        for (let i = from; i < to; i++) walk += ' ' + segment(i, len);
        stops.push(to);
      } else {
        const sq = board[from];
        if (sq && (sq.kind === 'shortcut' || sq.kind === 'slide') && alleyEnd(sq, len) === to) alley += ' ' + alleyPath(from, to, sq.kind, len);
        else {
          const a = squareXY(from, len);
          const b = squareXY(to, len);
          swap += ` M ${a.x} ${a.y} L ${b.x} ${b.y}`;
        }
        stops.push(to);
      }
    }
    const g = svgEl('g', { transform: `translate(${off} ${off})` });
    const line = { fill: 'none', stroke: color, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    if (walk) g.append(svgEl('path', { ...line, d: walk.trim(), 'stroke-width': 3.6, opacity: 0.95 }));
    if (alley) g.append(svgEl('path', { ...line, d: alley.trim(), 'stroke-width': 3, 'stroke-dasharray': '7 4', opacity: 0.95 }));
    if (swap) g.append(svgEl('path', { ...line, d: swap.trim(), 'stroke-width': 3, 'stroke-dasharray': '0.5 6', opacity: 0.95 }));
    for (const i of stops) {
      const c = squareXY(i, len);
      g.append(svgEl('circle', { cx: c.x, cy: c.y, r: 4.2, fill: color, stroke: '#0b0e26', 'stroke-width': 1.5 }));
    }
    svg.append(g);
  }
  for (const seat of [0, 1] as const) {
    const end = pawnXY(endOf(trails[seat]), len, seat);
    const p = makePawn(seat, names[seat]);
    p.root.setAttribute('transform', `translate(${end.x} ${end.y}) scale(1.5)`);
    svg.append(p.root);
  }
  return svg;
}

/** Start-screen hero: a lantern-lit lane climbing to a lit window under the moon. */
export const HERO_SVG = `<svg viewBox="0 0 320 200" width="100%" role="img" aria-label="Two lanterns on a lane winding up to a lit window">
  <defs>
    <linearGradient id="llh-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0e26"/><stop offset="1" stop-color="#241840"/></linearGradient>
    <radialGradient id="llh-glow"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="320" height="200" rx="18" fill="url(#llh-sky)"/>
  <g fill="#fff6e0"><circle cx="30" cy="22" r="1"/><circle cx="96" cy="14" r=".8"/><circle cx="140" cy="34" r="1.1"/><circle cx="214" cy="12" r=".9"/><circle cx="292" cy="30" r="1"/><circle cx="262" cy="60" r=".7"/><circle cx="20" cy="70" r=".8"/></g>
  <circle cx="58" cy="40" r="17" fill="#fff1d0"/><circle cx="66" cy="34" r="15" fill="#0d1029"/>
  <g fill="#181a3a"><rect x="0" y="112" width="40" height="88"/><rect x="38" y="128" width="34" height="72"/><rect x="250" y="118" width="38" height="82"/><rect x="286" y="104" width="34" height="96"/></g>
  <g fill="#ffcf7a" opacity=".55"><rect x="10" y="124" width="5" height="6"/><rect x="24" y="140" width="5" height="6"/><rect x="48" y="140" width="5" height="6"/><rect x="260" y="130" width="5" height="6"/><rect x="298" y="118" width="5" height="6"/><rect x="298" y="150" width="5" height="6"/></g>
  <ellipse cx="200" cy="64" rx="64" ry="34" fill="url(#llh-glow)"/>
  <path d="M152 58 L200 26 L248 58 Z" fill="#26214a"/><rect x="160" y="58" width="80" height="48" fill="#1d1a3e"/>
  <rect x="184" y="66" width="32" height="24" rx="2" fill="#ffcf7a"/>
  <rect x="184" y="66" width="9" height="24" fill="#8d2e55"/><rect x="207" y="66" width="9" height="24" fill="#8d2e55"/>
  <path d="M200 66 V90 M184 78 H216" stroke="#e9dcc4" stroke-width="1.4"/>
  <path d="M40 200 C70 168, 170 182, 150 150 C134 126, 196 128, 200 108" fill="none" stroke="#0a0a1c" stroke-width="26" stroke-linecap="round"/>
  <path d="M40 200 C70 168, 170 182, 150 150 C134 126, 196 128, 200 108" fill="none" stroke="#2b2650" stroke-width="20" stroke-linecap="round"/>
  <path d="M40 200 C70 168, 170 182, 150 150 C134 126, 196 128, 200 108" fill="none" stroke="#ff6f9c" stroke-width="20" stroke-linecap="round" opacity=".18"/>
  <path d="M40 200 C70 168, 170 182, 150 150 C134 126, 196 128, 200 108" fill="none" stroke="#e9dcc4" stroke-width="1.4" stroke-dasharray="2 7" opacity=".4"/>
  <g transform="translate(96 168)"><circle r="20" fill="url(#llh-glow)"/><path d="M-5 -14 Q0 -21 5 -14" fill="none" stroke="#e9dcc4" stroke-width="1.8"/><rect x="-8" y="-15" width="16" height="5" rx="1.5" fill="#2a2140"/><rect x="-7" y="-10" width="14" height="18" rx="4" fill="#ff5c8a" stroke="#14102a" stroke-width="1.6"/><rect x="-8.5" y="8" width="17" height="5" rx="1.5" fill="#2a2140"/></g>
  <g transform="translate(124 160)"><circle r="20" fill="url(#llh-glow)"/><path d="M-5 -14 Q0 -21 5 -14" fill="none" stroke="#e9dcc4" stroke-width="1.8"/><rect x="-8" y="-15" width="16" height="5" rx="1.5" fill="#2a2140"/><rect x="-7" y="-10" width="14" height="18" rx="4" fill="#f5c26b" stroke="#14102a" stroke-width="1.6"/><rect x="-8.5" y="8" width="17" height="5" rx="1.5" fill="#2a2140"/></g>
  <g transform="translate(262 150) rotate(45)"><rect x="-11" y="-11" width="22" height="22" rx="3" fill="#0f3439" stroke="#4fe0d4" stroke-width="2"/></g>
  <text x="262" y="155" text-anchor="middle" fill="#4fe0d4" font-size="14">★</text>
</svg>`;
