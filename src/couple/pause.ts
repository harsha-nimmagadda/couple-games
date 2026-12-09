import { h } from '../ui/dom';

export interface PauseOverlayOpts {
  safeword: string;
  onResume: () => void;
  onEnd: () => void;
}

export class PauseOverlay {
  readonly el: HTMLElement;
  private whoEl: HTMLElement;
  private resumeBtn: HTMLButtonElement;

  constructor(private opts: PauseOverlayOpts) {
    this.whoEl = h('p', { class: 'dim pause-who' });
    this.resumeBtn = h('button', {
      class: 'btn big primary',
      text: 'Resume',
      attrs: { type: 'button' },
      on: { click: () => this.opts.onResume() },
    });
    const endBtn = h('button', {
      class: 'btn big danger',
      text: 'End game',
      attrs: { type: 'button' },
      on: { click: () => this.opts.onEnd() },
    });

    this.el = h(
      'div',
      { class: 'pause-overlay', attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Game paused', hidden: '' } },
      h(
        'div',
        { class: 'pause-card panel' },
        h('div', { class: 'pause-badge', text: `✋ ${opts.safeword}` }),
        h('h2', { class: 'pause-title', text: 'Paused. Take a breath and check in with each other.' }),
        this.whoEl,
        h('div', { class: 'pause-actions' }, this.resumeBtn, endBtn),
      ),
    );
  }

  setPaused(on: boolean, byName?: string): void {
    this.el.hidden = !on;
    this.whoEl.textContent = byName ? `Paused by ${byName}` : '';
    this.whoEl.hidden = !byName;
    if (on) setTimeout(() => this.resumeBtn.focus(), 20);
  }

  destroy(): void {
    this.el.remove();
  }
}

export function safewordButton(safeword: string, onTrigger: () => void): HTMLButtonElement {
  return h('button', {
    class: 'btn tiny safeword-btn',
    text: `✋ ${safeword}`,
    attrs: { type: 'button', 'aria-label': `Pause game (${safeword})`, title: `Safe word: ${safeword}` },
    on: { click: onTrigger },
  });
}
