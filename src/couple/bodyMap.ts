/** Tappable front/back body silhouette: each area cycles feels -> reduced -> no feeling. */
import { h } from '../ui/dom';
import { ZONES, type Feel, type Zone } from './setup';

const SVG = 'http://www.w3.org/2000/svg';
type Shape = { z: Zone | null; el: 'rect' | 'ellipse' | 'circle'; a: Record<string, number> };

// Figures are drawn in a 120 x 236 box; `null` zones are just outline (not tappable).
const FRONT: Shape[] = [
  { z: 'face', el: 'circle', a: { cx: 60, cy: 22, r: 16 } },
  { z: 'neck', el: 'rect', a: { x: 53, y: 37, width: 14, height: 11, rx: 3 } },
  { z: 'arms', el: 'rect', a: { x: 20, y: 50, width: 15, height: 62, rx: 7 } },
  { z: 'arms', el: 'rect', a: { x: 85, y: 50, width: 15, height: 62, rx: 7 } },
  { z: 'hands', el: 'ellipse', a: { cx: 27, cy: 120, rx: 8, ry: 9 } },
  { z: 'hands', el: 'ellipse', a: { cx: 93, cy: 120, rx: 8, ry: 9 } },
  { z: 'chest', el: 'rect', a: { x: 37, y: 48, width: 46, height: 30, rx: 9 } },
  { z: 'belly', el: 'rect', a: { x: 39, y: 79, width: 42, height: 24, rx: 6 } },
  { z: 'thighs', el: 'rect', a: { x: 39, y: 104, width: 42, height: 30, rx: 8 } },
  { z: 'genitals', el: 'ellipse', a: { cx: 60, cy: 112, rx: 9, ry: 8 } },
  { z: 'legs', el: 'rect', a: { x: 41, y: 136, width: 16, height: 76, rx: 7 } },
  { z: 'legs', el: 'rect', a: { x: 63, y: 136, width: 16, height: 76, rx: 7 } },
  { z: 'feet', el: 'ellipse', a: { cx: 48, cy: 220, rx: 10, ry: 6 } },
  { z: 'feet', el: 'ellipse', a: { cx: 72, cy: 220, rx: 10, ry: 6 } },
];
const BACK: Shape[] = [
  { z: null, el: 'circle', a: { cx: 60, cy: 22, r: 16 } },
  { z: 'neck', el: 'rect', a: { x: 53, y: 37, width: 14, height: 11, rx: 3 } },
  { z: 'arms', el: 'rect', a: { x: 20, y: 50, width: 15, height: 62, rx: 7 } },
  { z: 'arms', el: 'rect', a: { x: 85, y: 50, width: 15, height: 62, rx: 7 } },
  { z: 'hands', el: 'ellipse', a: { cx: 27, cy: 120, rx: 8, ry: 9 } },
  { z: 'hands', el: 'ellipse', a: { cx: 93, cy: 120, rx: 8, ry: 9 } },
  { z: 'back', el: 'rect', a: { x: 37, y: 48, width: 46, height: 56, rx: 9 } },
  { z: 'bum', el: 'rect', a: { x: 39, y: 105, width: 42, height: 29, rx: 10 } },
  { z: 'legs', el: 'rect', a: { x: 41, y: 136, width: 16, height: 76, rx: 7 } },
  { z: 'legs', el: 'rect', a: { x: 63, y: 136, width: 16, height: 76, rx: 7 } },
  { z: 'feet', el: 'ellipse', a: { cx: 48, cy: 220, rx: 10, ry: 6 } },
  { z: 'feet', el: 'ellipse', a: { cx: 72, cy: 220, rx: 10, ry: 6 } },
];

const LABEL = new Map(ZONES.map((z) => [z.id, z.label]));
const NEXT: Record<Feel | 'full', Feel | 'full'> = { full: 'reduced', reduced: 'none', none: 'full' };
const WORD: Record<Feel | 'full', string> = { full: 'feels', reduced: 'reduced feeling', none: 'no feeling' };

export function bodyMap(
  name: string,
  get: () => Partial<Record<Zone, Feel>> | undefined,
  set: (feel: Partial<Record<Zone, Feel>> | undefined) => void,
): HTMLElement {
  const summary = h('p', { class: 'bm-summary dim' });
  const shapes: { z: Zone; node: SVGElement }[] = [];

  const state = (z: Zone): Feel | 'full' => get()?.[z] ?? 'full';
  const paint = () => {
    for (const { z, node } of shapes) {
      const s = state(z);
      node.setAttribute('class', `bm-zone bm-${s}`);
      node.setAttribute('aria-label', `${LABEL.get(z)}: ${WORD[s]}`);
    }
    const marked = ZONES.filter((z) => state(z.id) !== 'full');
    summary.textContent = marked.length
      ? marked.map((z) => `${z.label}: ${WORD[state(z.id)]}`).join(' · ')
      : `Tap an area to mark reduced or no feeling for ${name}. Leave it if everything feels.`;
  };
  const cycle = (z: Zone) => {
    const cur = { ...(get() ?? {}) };
    const nx = NEXT[state(z)];
    if (nx === 'full') delete cur[z];
    else cur[z] = nx;
    set(Object.keys(cur).length ? cur : undefined);
    paint();
  };

  const figure = (label: string, parts: Shape[]) => {
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 120 236');
    svg.setAttribute('class', 'bm-figure');
    svg.setAttribute('role', 'group');
    svg.setAttribute('aria-label', `${name}, ${label}`);
    for (const p of parts) {
      const node = document.createElementNS(SVG, p.el);
      for (const [k, v] of Object.entries(p.a)) node.setAttribute(k, String(v));
      if (p.z) {
        const z = p.z;
        node.setAttribute('role', 'button');
        node.setAttribute('tabindex', '0');
        node.addEventListener('click', () => cycle(z));
        node.addEventListener('keydown', (e) => {
          if ((e as KeyboardEvent).key === 'Enter' || (e as KeyboardEvent).key === ' ') {
            e.preventDefault();
            cycle(z);
          }
        });
        shapes.push({ z, node });
      } else node.setAttribute('class', 'bm-zone bm-outline');
      svg.append(node);
    }
    return h('figure', { class: 'bm-fig' }, svg as unknown as HTMLElement, h('figcaption', { text: label }));
  };

  const legend = h(
    'div',
    { class: 'bm-legend' },
    h('span', {}, h('i', { class: 'bm-key bm-full' }), 'Feels'),
    h('span', {}, h('i', { class: 'bm-key bm-reduced' }), 'Reduced'),
    h('span', {}, h('i', { class: 'bm-key bm-none' }), 'No feeling'),
  );
  const el = h('div', { class: 'bm' }, h('div', { class: 'bm-figs' }, figure('Front', FRONT), figure('Back', BACK)), legend, summary);
  paint();
  return el;
}
