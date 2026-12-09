import { parseCouple } from '../../couple/setup';
import { clear, h } from '../../ui/dom';
import { segmented } from '../../ui/widgets';
import type { GameDef } from '../types';
import { CATEGORIES, type DesireCategory } from './desires';
import {
  ALL_CATEGORIES,
  DEFAULT_SETTINGS,
  engine,
  parseSettings,
  type CountOpt,
  type SecretYesAction,
  type SecretYesPriv,
  type SecretYesPub,
  type SecretYesSettings,
  type SecretYesState,
} from './engine';
import { createUI } from './ui';

/** Home-card icon: overlapping desire cards with a shared heart checkmark. viewBox 0 0 100 100. */
const icon = `
  <rect x="14" y="20" width="48" height="62" rx="12" transform="rotate(-10 38 51)" fill="#f5c26b" stroke="#1b1035" stroke-width="4"/>
  <rect x="36" y="18" width="48" height="62" rx="12" transform="rotate(8 60 49)" fill="#ff5c8a" stroke="#1b1035" stroke-width="4"/>
  <path d="M60 35 c-4 0-7 3-8 6 c-1-3-4-6-8-6 c-6 0-10 5-10 11 c0 10 13 18 18 22 c5-4 18-12 18-22 c0-6-4-11-10-11 z" fill="#fff5f8" stroke="#1b1035" stroke-width="3.5"/>
  <path d="M24 38 l5 5 l10-10" fill="none" stroke="#1b1035" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;

function categoriesField(
  get: () => SecretYesSettings,
  set: (s: SecretYesSettings) => void,
  disabled: boolean,
): HTMLElement {
  const chipsWrap = h('div', { class: 'segmented', attrs: { role: 'group', 'aria-label': 'Categories' } });
  const allBtn = h('button', {
    class: 'btn tiny',
    text: 'Select all',
    attrs: { type: 'button' },
    on: {
      click: () => {
        const cur = get();
        set({ ...cur, couple: parseCouple(cur.couple), categories: [...ALL_CATEGORIES] });
        render();
      },
    },
  });

  const render = () => {
    const cur = get();
    const selected = new Set<DesireCategory>(cur.categories);
    allBtn.disabled = disabled || selected.size === ALL_CATEGORIES.length;
    clear(chipsWrap);
    for (const cat of CATEGORIES) {
      const on = selected.has(cat.id);
      const b = h(
        'button',
        {
          class: `seg${on ? ' on' : ''}`,
          attrs: { type: 'button', 'aria-pressed': String(on) },
          on: {
            click: () => {
              const now = get();
              const nextSet = new Set<DesireCategory>(now.categories);
              if (nextSet.has(cat.id)) {
                if (nextSet.size <= 1) return; // keep at least one category selected
                nextSet.delete(cat.id);
              } else {
                nextSet.add(cat.id);
              }
              const ordered = ALL_CATEGORIES.filter((id) => nextSet.has(id));
              set({ ...now, couple: parseCouple(now.couple), categories: ordered });
              render();
            },
          },
        },
        h('span', { class: 'seg-main', text: `${cat.emoji} ${cat.label}` }),
      );
      b.disabled = disabled;
      chipsWrap.append(b);
    }
  };
  render();

  const labelRow = h(
    'div',
    { class: 'field-label' },
    h('span', { text: 'Categories' }),
    allBtn,
  );
  labelRow.style.display = 'flex';
  labelRow.style.alignItems = 'center';
  labelRow.style.justifyContent = 'space-between';
  labelRow.style.gap = '8px';

  return h('div', { class: 'field' }, labelRow, chipsWrap);
}

const game: GameDef<SecretYesState, SecretYesAction, SecretYesPub, SecretYesPriv, SecretYesSettings> = {
  id: 'secret-yes',
  name: 'Secret Yes',
  blurb: 'Privately answer Yes, Maybe, or No to desires — only mutual matches are revealed.',
  rules: [
    'Both partners privately answer Yes, Maybe, or No to the same list of desires.',
    'A "No" is never revealed to your partner — only mutual overlaps appear at the end.',
    'Both Yes shows "You both want this 🔥"; Yes + Maybe shows "Worth talking about".',
    'Star favourites from your matches to build a shared "Tonight" shortlist.',
  ],
  minPlayers: 2,
  maxPlayers: 2,
  passAndPlay: true,
  hiddenInfo: true,
  order: 50,
  icon,
  settings: {
    defaults: DEFAULT_SETTINGS,
    parse: parseSettings,
    summary: (s) => {
      const countText = s.count === 'all' ? 'All eligible' : `${s.count} items`;
      const catText =
        s.categories.length === ALL_CATEGORIES.length
          ? 'all categories'
          : `${s.categories.length} categor${s.categories.length === 1 ? 'y' : 'ies'}`;
      return `${countText} · ${catText}`;
    },
    form(get, set, disabled) {
      return h(
        'div',
        { class: 'settings-form' },
        segmented<CountOpt>(
          'Number of items',
          [
            { value: 20, text: '20' },
            { value: 40, text: '40' },
            { value: 'all', text: 'All eligible' },
          ],
          () => get().count,
          (v) => set({ ...get(), couple: parseCouple(get().couple), count: v }),
          { disabled },
        ),
        categoriesField(get, set, disabled),
      );
    },
  },
  engine,
  createUI,
};

export default game;
