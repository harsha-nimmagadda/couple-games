import '@fontsource/fraunces/600.css';
import '@fontsource/fraunces/600-italic.css';
import '@fontsource/nunito/600.css';
import '@fontsource/nunito/800.css';
import '@fontsource/nunito/900.css';
import './theme.css';
import { parseCouple } from '../../couple/setup';
import { h } from '../../ui/dom';
import { segmented, toggle } from '../../ui/widgets';
import type { GameDef } from '../types';
import {
  DEFAULT_SETTINGS,
  engine,
  parseSettings,
  type BoardLen,
  type LoversLaneAction,
  type LoversLanePriv,
  type LoversLanePub,
  type LoversLaneSettings,
  type LoversLaneState,
} from './engine';
import { HERO_SVG } from './art';
import { renderResults, resultsTitle } from './results';
import { createUI } from './ui';
import { meta } from './meta';

/** Start screen: the lane climbing to a lit window, with the title on a lantern-lit sign. */
function renderHero(): HTMLElement {
  const art = h('div', { class: 'll-hero-art' });
  art.innerHTML = HERO_SVG; // static markup from art.ts, no player text
  return h(
    'div',
    { class: 'll-hero' },
    art,
    h('div', { class: 'll-hero-title' }, h('span', { class: 'll-hero-kicker', text: 'Night Walk' }), h('span', { class: 'll-hero-name', text: "Lovers' Lane" })),
  );
}


const game: GameDef<LoversLaneState, LoversLaneAction, LoversLanePub, LoversLanePriv, LoversLaneSettings> = {
  ...meta,
  settings: {
    defaults: DEFAULT_SETTINGS,
    parse: parseSettings,
    summary: (s) => `${s.boardLength} squares · ${s.strip ? 'strip on' : 'strip off'}`,
    form(get, set, disabled) {
      const nudityOff = get().couple.limits.includes('nudity');
      return h(
        'div',
        { class: 'settings-form' },
        segmented<BoardLen>(
          'Board length',
          [
            { value: 24, text: 'Short', sub: '24 squares' },
            { value: 40, text: 'Normal', sub: '40 squares' },
          ],
          () => get().boardLength,
          (v) => set({ ...get(), couple: parseCouple(get().couple), boardLength: v }),
          { disabled },
        ),
        toggle(
          'Strip squares',
          () => (nudityOff ? false : get().strip),
          (v) => set({ ...get(), couple: parseCouple(get().couple), strip: v }),
          {
            disabled: disabled || nudityOff,
            hint: nudityOff
              ? 'Turned off automatically because Full nudity is in your limits'
              : 'Off replaces Strip squares with Tease squares',
          },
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
