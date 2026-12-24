import { parseCouple } from '../../couple/setup';
import { clear, h } from '../../ui/dom';
import { segmented, toggle } from '../../ui/widgets';
import type { GameDef } from '../types';
import { ALL_ROUND_TYPES, ROUND_TYPES, type RoundType } from './cards';
import {
  DEFAULT_SETTINGS,
  engine,
  parseSettings,
  type RoundsOpt,
  type SlowBurnAction,
  type SlowBurnPriv,
  type SlowBurnPub,
  type SlowBurnSettings,
  type SlowBurnState,
} from './engine';
import { createUI } from './ui';
import { meta } from './meta';


function roundTypeChips(
  get: () => SlowBurnSettings,
  set: (s: SlowBurnSettings) => void,
  disabled: boolean,
): HTMLElement {
  const wrap = h('div', { class: 'us-chips', attrs: { role: 'group', 'aria-label': 'Round types' } });

  const render = () => {
    clear(wrap);
    const active = new Set(get().roundTypes);
    for (const id of ALL_ROUND_TYPES) {
      const meta = ROUND_TYPES[id];
      const on = active.has(id);
      const btn = h(
        'button',
        {
          class: `us-chip prop${on ? ' on' : ''}`,
          attrs: { type: 'button', 'aria-pressed': String(on) },
          on: {
            click: () => {
              const cur = get();
              const curSet = new Set(cur.roundTypes);
              if (curSet.has(id)) {
                if (curSet.size <= 1) return; // keep at least one round type
                curSet.delete(id);
              } else {
                curSet.add(id);
              }
              const next: RoundType[] = ALL_ROUND_TYPES.filter((t) => curSet.has(t));
              set({ ...cur, couple: parseCouple(cur.couple), roundTypes: next });
              render();
            },
          },
        },
        h('span', { class: 'us-chip-main', text: `${meta.icon} ${meta.label}` }),
        h('span', { class: 'us-chip-desc', text: meta.tagline }),
      );
      btn.disabled = disabled;
      wrap.append(btn);
    }
  };
  render();
  return h('div', { class: 'field' }, h('div', { class: 'field-label', text: 'Round types' }), wrap);
}

const game: GameDef<SlowBurnState, SlowBurnAction, SlowBurnPub, SlowBurnPriv, SlowBurnSettings> = {
  ...meta,
  settings: {
    defaults: DEFAULT_SETTINGS,
    parse: parseSettings,
    summary: (s) =>
      `${s.rounds} rounds · ${s.roundTypes.length === ALL_ROUND_TYPES.length ? 'all types' : `${s.roundTypes.length} types`} · ${s.ramp ? 'heat ramps up' : 'full heat'}`,
    form(get, set, disabled) {
      return h(
        'div',
        { class: 'settings-form' },
        segmented<RoundsOpt>(
          'Rounds',
          [
            { value: 6, text: '6' },
            { value: 10, text: '10' },
            { value: 16, text: '16' },
          ],
          () => get().rounds,
          (v) => set({ ...get(), couple: parseCouple(get().couple), rounds: v }),
          { disabled },
        ),
        roundTypeChips(get, set, disabled),
        toggle(
          'Ramp up the heat',
          () => get().ramp,
          (v) => set({ ...get(), couple: parseCouple(get().couple), ramp: v }),
          { disabled, hint: 'Starts gentle and climbs to your max heat over the match' },
        ),
      );
    },
  },
  engine,
  createUI,
};

export default game;
