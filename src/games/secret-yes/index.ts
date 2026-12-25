import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource/work-sans/400.css';
import '@fontsource/work-sans/500.css';
import '@fontsource/work-sans/600.css';
import '@fontsource/work-sans/700.css';
import './theme.css';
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
import { renderHero } from './art';
import { renderResults } from './results';
import { createUI } from './ui';
import { meta } from './meta';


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
        h('span', { class: 'seg-main', text: cat.label }),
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
  ...meta,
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
  renderHero,
  renderResults,
};

export default game;
