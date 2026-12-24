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


const game: GameDef<SceneState, SceneAction, ScenePub, ScenePriv, SceneSettings> = {
  ...meta,
  settings: {
    defaults: DEFAULT_SETTINGS,
    parse: parseSettings,
    summary: (s) => (s.mode === 'scene' ? `Scene · ${s.sceneLength} min` : 'Date night'),
    form(get, set, disabled) {
      return h(
        'div',
        { class: 'settings-form' },
        segmented<GameMode>(
          'Mode',
          [
            { value: 'scene', text: 'Scene', sub: 'Role-play + motives' },
            { value: 'datenight', text: 'Date night', sub: '5-step evening' },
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
};

export default game;
