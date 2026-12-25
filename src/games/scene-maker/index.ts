import '@fontsource/oswald/latin-500.css';
import '@fontsource/oswald/latin-600.css';
import '@fontsource/special-elite/latin-400.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import './theme.css';
import { parseCouple } from '../../couple/setup';
import { h } from '../../ui/dom';
import { segmented } from '../../ui/widgets';
import type { GameDef } from '../types';
import {
  DEFAULT_SETTINGS,
  engine,
  parseSettings,
  type GameMode,
  type SceneAction,
  type SceneLength,
  type ScenePriv,
  type ScenePub,
  type SceneSettings,
  type SceneState,
} from './engine';
import { createUI } from './ui';
import { meta } from './meta';
import { heroSvg } from './art';
import { renderResults, resultsTitle } from './results';

/** Start screen: the set at night (curtain, spotlight, clapperboard, film strip), the title and a typed tagline. */
function renderHero(): HTMLElement {
  const el = h('div', { class: 'sm-hero' });
  el.innerHTML = heroSvg(); // static, code-drawn markup (no player text)
  el.append(
    h('h1', { class: 'sm-hero-title', text: 'Scene Maker' }),
    h('p', { class: 'sm-hero-cut', text: "Director's Cut" }),
    h('p', { class: 'sm-hero-line', text: 'Four reels, two secret motives, one take. Or print a date night and tick it off.' }),
  );
  return el;
}


const game: GameDef<SceneState, SceneAction, ScenePub, ScenePriv, SceneSettings> = {
  ...meta,
  settings: {
    defaults: DEFAULT_SETTINGS,
    parse: parseSettings,
    summary: (s) => (s.mode === 'scene' ? `Scene · ${s.sceneLength}-minute take` : 'Date night itinerary'),
    form(get, set, disabled) {
      return h(
        'div',
        { class: 'settings-form' },
        segmented<GameMode>(
          'Mode',
          [
            { value: 'scene', text: 'Scene', sub: 'Reels + secret motives' },
            { value: 'datenight', text: 'Date night', sub: 'A 5-step ticket' },
          ],
          () => get().mode,
          (v) => set({ ...get(), couple: parseCouple(get().couple), mode: v }),
          { disabled },
        ),
        segmented<SceneLength>(
          'Scene length',
          [
            { value: 10, text: '10 min' },
            { value: 20, text: '20 min' },
            { value: 30, text: '30 min' },
          ],
          () => get().sceneLength,
          (v) => set({ ...get(), couple: parseCouple(get().couple), sceneLength: v }),
          { disabled },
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
