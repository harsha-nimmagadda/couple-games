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

/** Home-card icon: glowing hourglass ember with gentle flame. viewBox 0 0 100 100. */
const icon = `
  <path d="M28 18 h44 v8 c0 13-14 20-16 24 c2 4 16 11 16 24 v8 h-44 v-8 c0-13 14-20 16-24 c-2-4-16-11-16-24 z" fill="#3b162c" stroke="#1a0a14" stroke-width="4" stroke-linejoin="round"/>
  <rect x="23" y="13" width="54" height="8" rx="4" fill="#f5c26b" stroke="#1a0a14" stroke-width="4"/>
  <rect x="23" y="79" width="54" height="8" rx="4" fill="#f5c26b" stroke="#1a0a14" stroke-width="4"/>
  <path d="M36 28 h28 c-2 9-10 14-14 17 c-4-3-12-8-14-17 z" fill="#ff5c8a" opacity="0.85"/>
  <path d="M50 56 c6 6 14 11 14 19 h-28 c0-8 8-13 14-19 z" fill="#f5c26b"/>
  <circle cx="50" cy="50" r="3" fill="#fff5f8"/>`;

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
  id: 'slow-burn',
  name: 'Slow Burn',
  blurb: 'Timed tension rounds: no hands, hold still, guided massage, and countdown teases.',
  rules: [
    'Partners alternate roles each round: one teases or guides while the other resists.',
    'Hold out until the timer finishes to earn +1 Willpower — or tap "I broke!" if you react, laugh, move, or give in, giving the point to the teaser.',
    'Massage and Countdown Tease rounds advance through guided steps automatically as the timer runs.',
    'At the end of the match, the Willpower winner unlocks a Winner\'s Request card at max heat.',
    'Skip is always available with zero pressure: your partner simply earns a "Partner\'s choice" token 🎟️, and your safe-word pause button is always in the top bar.',
    'Spend a token on your partner\'s round, before the timer starts: you get 3 alternative cards of the same round type that fit them and choose which one they do. If they skip it, you get the token back. Tokens cannot be spent on the Winner\'s Request.',
    'Leftover tokens at the end are favours to claim tonight.',
  ],
  minPlayers: 2,
  maxPlayers: 2,
  passAndPlay: true,
  hiddenInfo: false,
  order: 40,
  icon,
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
