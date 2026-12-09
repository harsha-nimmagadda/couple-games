import { h, svgEl } from '../ui/dom';
import { HEATS, type Heat } from './setup';

/** Pill badge showing the heat level with its colour. */
export function heatBadge(heat: Heat): HTMLElement {
  const meta = HEATS[heat];
  const el = h('span', { class: `cu-heat heat-${heat}`, text: meta.label });
  el.style.setProperty('--heat', meta.color);
  return el;
}

export interface CardViewOpts {
  heat: Heat;
  label: string;
  text: string;
  sub?: string;
  id?: string;
}

/**
 * Big card with heat-coloured edge, label, main text, optional sub-line, and flip-in CSS animation.
 * Create once; call `set()` to update. Re-triggers flip-in when `id` (or text) changes.
 */
export class CardView {
  readonly el: HTMLElement;
  private lastKey = '';

  constructor(opts?: CardViewOpts) {
    this.el = h('div', { class: 'cu-card-wrap' });
    if (opts) this.set(opts);
  }

  set(opts: CardViewOpts): void {
    const key = `${opts.id ?? ''}|${opts.heat}|${opts.label}|${opts.text}|${opts.sub ?? ''}`;
    if (key === this.lastKey) return;
    this.lastKey = key;
    const meta = HEATS[opts.heat];
    const card = h(
      'div',
      { class: `cu-card heat-${opts.heat}` },
      h('div', { class: 'cu-card-top' }, h('span', { class: 'cu-card-label', text: opts.label }), heatBadge(opts.heat)),
      h('div', { class: 'cu-card-text', text: opts.text }),
      opts.sub ? h('div', { class: 'cu-card-sub', text: opts.sub }) : null,
    );
    card.style.setProperty('--heat', meta.color);
    this.el.replaceChildren(card);
  }
}

export interface SkipButtonOpts {
  label?: string;
  sub?: string;
  disabled?: boolean;
}

/** Consent-first skip button. */
export function skipButton(onSkip: () => void, opts: SkipButtonOpts = {}): HTMLButtonElement {
  const btn = h(
    'button',
    {
      class: 'btn big ghost cu-skip',
      attrs: { type: 'button' },
      on: { click: () => onSkip() },
    },
    h('span', { class: 'big-main', text: opts.label ?? 'Skip' }),
    opts.sub ? h('span', { class: 'big-sub', text: opts.sub }) : null,
  );
  btn.disabled = !!opts.disabled;
  return btn;
}

const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Large circular countdown synced like Countdown.sync(counter, limitMs).
 * Triggers `navigator.vibrate` (when available) and `onDone` once at zero.
 */
export class Timer {
  readonly el: HTMLElement;
  private ring: SVGCircleElement;
  private textEl: HTMLElement;
  private key: string | number | null = null;
  private startedAt = 0;
  private limit = 0;
  private timer: ReturnType<typeof setInterval> | null = null;
  private firedDone = false;
  onDone: (() => void) | null = null;

  constructor(opts: { onDone?: () => void } = {}) {
    this.onDone = opts.onDone ?? null;
    const bg = svgEl('circle', { class: 'cu-timer-bg', cx: 64, cy: 64, r: RADIUS });
    this.ring = svgEl('circle', {
      class: 'cu-timer-ring',
      cx: 64,
      cy: 64,
      r: RADIUS,
      'stroke-dasharray': CIRCUMFERENCE.toFixed(2),
      'stroke-dashoffset': '0',
    });
    const svg = svgEl('svg', { class: 'cu-timer-svg', viewBox: '0 0 128 128', 'aria-hidden': 'true' }, bg, this.ring);
    this.textEl = h('span', { class: 'cu-timer-text', text: '0s' });
    this.el = h(
      'div',
      { class: 'cu-timer', attrs: { role: 'timer', 'aria-live': 'off', hidden: '' } },
      svg,
      this.textEl,
    );
  }

  sync(key: string | number | null, limitMs: number): void {
    if (key === null || limitMs <= 0) {
      this.stop();
      this.key = null;
      this.el.hidden = true;
      return;
    }
    this.el.hidden = false;
    if (key === this.key && this.limit === limitMs && (this.timer || this.firedDone)) return;
    this.key = key;
    this.limit = limitMs;
    this.startedAt = performance.now();
    this.firedDone = false;
    this.render(limitMs);
    this.stop();
    this.timer = setInterval(() => this.step(), 250);
    this.step();
  }

  private step(): void {
    const left = Math.max(0, this.limit - (performance.now() - this.startedAt));
    this.render(left);
    if (left <= 0) {
      this.stop();
      if (!this.firedDone) {
        this.firedDone = true;
        try {
          if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            navigator.vibrate(200);
          }
        } catch {
          /* ignore */
        }
        this.onDone?.();
      }
    }
  }

  private render(left: number): void {
    const frac = this.limit > 0 ? Math.max(0, Math.min(1, left / this.limit)) : 0;
    const offset = CIRCUMFERENCE * (1 - frac);
    this.ring.setAttribute('stroke-dashoffset', offset.toFixed(2));
    const s = Math.ceil(left / 1000);
    this.textEl.textContent = s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s}s`;
    this.el.classList.toggle('done', left <= 0);
    this.el.classList.toggle('low', left > 0 && s <= 5);
  }

  private stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  destroy(): void {
    this.stop();
    this.onDone = null;
    this.el.remove();
  }
}
