/**
 * The candle timer: a DOM/CSS candle whose wax burns down as the round runs. Static parts are plain elements; the only
 * moving parts are the flame (a CSS flicker, off with reduced motion) and one transform on the wax, updated 4x a second.
 * No requestAnimationFrame, no layout reads.
 */
import { h } from '../../ui/dom';
import { sounds } from './sounds';

export type CandleMode = 'unlit' | 'burning' | 'snuffed' | 'spent' | 'glow';

/** "0:42" style, always minutes and seconds. */
export function clock(secs: number): string {
  const s = Math.max(0, Math.round(secs));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Wax drop glyph (also used for willpower). */
export function dropSvg(cls = 'sb-drop'): SVGSVGElement {
  const wrap = document.createElement('span');
  wrap.innerHTML = `<svg class="${cls}" viewBox="0 0 12 16" aria-hidden="true"><path d="M6 1C6 1 1.2 7.4 1.2 10.4A4.8 4.8 0 0 0 10.8 10.4C10.8 7.4 6 1 6 1Z"/><path class="sb-drop-shine" d="M3.6 10.2c0 1.4.8 2.4 1.8 2.7" fill="none"/></svg>`;
  return wrap.firstElementChild as SVGSVGElement;
}

export class Candle {
  readonly el: HTMLElement;
  private timeEl: HTMLElement;
  private labelEl: HTMLElement;
  private mode: CandleMode = 'unlit';
  private key: number | null = null;
  private startedAt = 0;
  private limit = 0;
  private interval: ReturnType<typeof setInterval> | null = null;
  private lastSec = -1;
  private burn = 0;
  private doneFired = false;

  constructor() {
    this.timeEl = h('span', { class: 'sb-candle-time', text: '0:00' });
    this.labelEl = h('span', { class: 'sb-candle-label' });
    const smoke = h('div', { class: 'sb-smoke', attrs: { 'aria-hidden': 'true' } }, h('i'), h('i'), h('i'));
    this.el = h(
      'div',
      { class: 'sb-candle unlit', attrs: { role: 'timer', 'aria-live': 'off' } },
      h(
        'div',
        { class: 'sb-holder', attrs: { 'aria-hidden': 'true' } },
        h('div', { class: 'sb-glow' }),
        h('div', { class: 'sb-wax' }, h('i', { class: 'sb-drip d1' }), h('i', { class: 'sb-drip d2' })),
        h(
          'div',
          { class: 'sb-top' },
          h('div', { class: 'sb-rim' }),
          h('div', { class: 'sb-wick' }),
          h('div', { class: 'sb-flame' }, h('i', { class: 'sb-flame-core' })),
          smoke,
        ),
        h('div', { class: 'sb-dish' }),
      ),
      h('div', { class: 'sb-candle-read' }, this.timeEl, this.labelEl),
    );
    this.setBurn(0);
  }

  /**
   * unlit: full candle, wick only, shows the round length. burning: counts down `limitMs` from when `key` first
   * arrives. snuffed: the flame goes out where it stands, with smoke. spent: burned to a stub. glow: lit, no clock.
   */
  sync(mode: CandleMode, opts: { key?: number; limitMs?: number; secs?: number; label?: string; burn?: number } = {}): void {
    const prev = this.mode;
    const key = opts.key ?? 0;
    const limit = opts.limitMs ?? 0;
    if (mode === 'burning' && prev === 'burning' && key === this.key && limit === this.limit && (this.interval || this.doneFired)) return;
    this.mode = mode;
    this.el.classList.remove('unlit', 'burning', 'snuffed', 'spent', 'glow', 'low');
    this.el.classList.add(mode);
    this.labelEl.textContent = opts.label ?? '';
    this.labelEl.hidden = !opts.label;

    if (mode === 'burning') {
      this.key = key;
      this.limit = limit;
      this.startedAt = performance.now();
      this.lastSec = -1;
      this.doneFired = false;
      this.el.classList.toggle('ignite', prev !== 'burning');
      this.stop();
      this.interval = setInterval(() => this.step(), 250);
      this.step();
      return;
    }

    this.stop();
    this.key = null;
    this.el.classList.remove('ignite');
    if (mode === 'unlit' || mode === 'glow') {
      this.setBurn(0);
      this.timeEl.textContent = opts.secs !== undefined ? clock(opts.secs) : '';
      this.timeEl.hidden = opts.secs === undefined;
    } else if (mode === 'spent') {
      this.setBurn(1);
      this.timeEl.textContent = '0:00';
      this.timeEl.hidden = false;
    } else {
      // snuffed: keep the wax where the flame went out (a fresh screen shows it half burned).
      if (opts.burn !== undefined) this.setBurn(opts.burn);
      else if (prev !== 'burning' && prev !== 'snuffed') this.setBurn(0.5);
      this.timeEl.hidden = opts.secs === undefined;
      if (opts.secs !== undefined) this.timeEl.textContent = clock(opts.secs);
    }
  }

  private step(): void {
    const left = Math.max(0, this.limit - (performance.now() - this.startedAt));
    this.setBurn(this.limit > 0 ? 1 - left / this.limit : 1);
    const sec = Math.ceil(left / 1000);
    if (sec !== this.lastSec) {
      this.lastSec = sec;
      this.timeEl.textContent = clock(sec);
      this.timeEl.hidden = false;
      const low = sec > 0 && sec <= 10;
      this.el.classList.toggle('low', low);
      if (low) sounds.tick();
    }
    if (left <= 0) {
      this.stop();
      if (!this.doneFired) {
        this.doneFired = true;
        try {
          const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
          if (ua?.hasBeenActive !== false) navigator.vibrate?.(200);
        } catch {
          /* not supported */
        }
      }
    }
  }

  private setBurn(b: number): void {
    const v = Math.max(0, Math.min(1, b));
    if (Math.abs(v - this.burn) < 0.001 && this.el.style.getPropertyValue('--burn')) return;
    this.burn = v;
    this.el.style.setProperty('--burn', v.toFixed(4));
  }

  private stop(): void {
    if (this.interval) clearInterval(this.interval);
    this.interval = null;
  }

  destroy(): void {
    this.stop();
    this.el.remove();
  }
}
