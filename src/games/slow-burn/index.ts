import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/600-italic.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import './theme.css';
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
import { renderResults, resultsTitle } from './results';
import { createUI } from './ui';
import { meta } from './meta';

/** Start-screen art: one candle on a dish, its glow on the wall, and the round card waiting beside it. */
function renderHero(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'sb-hero';
  el.innerHTML = `<svg viewBox="0 0 360 210" width="100%" role="img" aria-label="A lit candle beside a face-down challenge card">
    <defs>
      <radialGradient id="sbh-room" cx="34%" cy="42%" r="70%"><stop offset="0" stop-color="#4a2a1c"/><stop offset=".55" stop-color="#22140f"/><stop offset="1" stop-color="#120c0e"/></radialGradient>
      <radialGradient id="sbh-halo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffb054" stop-opacity=".42"/><stop offset="1" stop-color="#ffb054" stop-opacity="0"/></radialGradient>
      <radialGradient id="sbh-flame" cx="50%" cy="70%" r="60%"><stop offset="0" stop-color="#fff6d8"/><stop offset=".45" stop-color="#ffc86e"/><stop offset="1" stop-color="#ff8a3a"/></radialGradient>
      <linearGradient id="sbh-wax" x1="0" x2="1"><stop offset="0" stop-color="#e9d6bd"/><stop offset=".45" stop-color="#fbf1e2"/><stop offset="1" stop-color="#d9c2a5"/></linearGradient>
    </defs>
    <rect width="360" height="210" rx="18" fill="url(#sbh-room)"/>
    <circle cx="112" cy="70" r="92" fill="url(#sbh-halo)"/>
    <ellipse cx="112" cy="186" rx="64" ry="9" fill="#0b0708" opacity=".7"/>
    <rect x="86" y="88" width="52" height="94" rx="6" fill="url(#sbh-wax)"/>
    <ellipse cx="112" cy="89" rx="26" ry="5" fill="#fff8ee"/>
    <path d="M94 90c0 9 4 12 4 22c0 4-4 4-4 0" fill="#f3e4cf"/>
    <path d="M130 90c0 6-3 9-3 15" stroke="#efdcc2" stroke-width="5" stroke-linecap="round" fill="none"/>
    <rect x="111" y="74" width="2" height="12" rx="1" fill="#2a1a12"/>
    <g class="sb-hero-flame"><path d="M112 34c9 13 13 22 13 30a13 13 0 0 1-26 0c0-8 4-17 13-30z" fill="url(#sbh-flame)"/><ellipse cx="112" cy="66" rx="4.5" ry="8" fill="#fffbe9"/></g>
    <rect x="66" y="180" width="92" height="9" rx="4.5" fill="#3a2418"/>
    <g transform="translate(200 70) rotate(4)">
      <rect width="128" height="96" rx="12" fill="#f4e7d6" fill-opacity=".09" stroke="#f4e7d6" stroke-opacity=".32"/>
      <text x="14" y="22" class="sb-hero-lbl">NO HANDS · TEASE</text>
      <path d="M14 42h96M14 58h100M14 74h70" stroke="#f4e7d6" stroke-opacity=".38" stroke-width="4" stroke-linecap="round"/>
    </g>
    <g class="sb-hero-drops" fill="#f4e7d6">
      <path d="M214 186c0 0-5 6-5 9a5 5 0 0 0 10 0c0-3-5-9-5-9z"/><path d="M230 186c0 0-5 6-5 9a5 5 0 0 0 10 0c0-3-5-9-5-9z"/><path d="M246 186c0 0-5 6-5 9a5 5 0 0 0 10 0c0-3-5-9-5-9z" fill-opacity=".35"/>
    </g>
    <text x="338" y="46" text-anchor="end" class="sb-hero-title">Slow Burn</text>
  </svg>`;
  return el;
}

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
  renderHero,
  renderResults,
  resultsTitle,
};

export default game;
