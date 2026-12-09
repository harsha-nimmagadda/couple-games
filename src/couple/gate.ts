import { h } from '../ui/dom';
import { readStore, writeStore } from '../ui/storage';

const AGE_KEY = 'ju.age.v1';

export function needsAgeGate(): boolean {
  return readStore(AGE_KEY) !== '1';
}

export function renderAgeGate(mount: HTMLElement, onEnter: () => void): void {
  const enterBtn = h('button', {
    class: 'btn big primary',
    text: "I'm 18 or older — enter",
    attrs: { type: 'button' },
    on: {
      click: () => {
        writeStore(AGE_KEY, '1');
        onEnter();
      },
    },
  });
  const leaveBtn = h('button', {
    class: 'btn ghost',
    text: 'Leave',
    attrs: { type: 'button' },
    on: {
      click: () => {
        location.href = 'about:blank';
      },
    },
  });

  const screen = h(
    'div',
    { class: 'screen gate' },
    h(
      'div',
      { class: 'gate-card panel' },
      h('div', { class: 'gate-badge', text: '18+' }),
      h('h1', { class: 'logo gate-logo' }, h('span', { class: 'logo-a', text: 'Just' }), ' ', h('span', { class: 'logo-b', text: 'Us' })),
      h('p', { class: 'gate-text', text: 'Just Us is for adults (18+) in a consenting relationship. It contains sexual content.' }),
      h('div', { class: 'gate-actions' }, enterBtn, leaveBtn),
    ),
  );
  mount.replaceChildren(screen);
  setTimeout(() => enterBtn.focus(), 20);
}
