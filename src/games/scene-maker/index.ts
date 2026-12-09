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

/** Home-card icon: playful twin theater masks & a golden star. viewBox 0 0 100 100. */
const icon = `
  <path d="M18 28 c0-4 4-8 10-8 h24 c6 0 10 4 10 8 v20 c0 14-10 25-22 28 c-12-3-22-14-22-28 z" transform="rotate(-10 40 48)" fill="#f5c26b" stroke="#1a0a14" stroke-width="4" stroke-linejoin="round"/>
  <path d="M29 43 q4-3 8 0 M45 43 q4-3 8 0 M33 56 q8 6 16 0" fill="none" stroke="#1a0a14" stroke-width="3.5" stroke-linecap="round" transform="rotate(-10 40 48)"/>
  <path d="M38 30 c0-4 4-8 10-8 h24 c6 0 10 4 10 8 v20 c0 14-10 25-22 28 c-12-3-22-14-22-28 z" transform="rotate(10 60 52)" fill="#ff5c8a" stroke="#1a0a14" stroke-width="4" stroke-linejoin="round"/>
  <path d="M49 45 q4-3 8 0 M65 45 q4-3 8 0 M53 58 q8 6 16 0" fill="none" stroke="#1a0a14" stroke-width="3.5" stroke-linecap="round" transform="rotate(10 60 52)"/>
  <path d="M50 10 l3.2 7.2 l7.2 3.2 l-7.2 3.2 l-3.2 7.2 l-3.2-7.2 l-7.2-3.2 l7.2-3.2 z" fill="#fff5f8" stroke="#1a0a14" stroke-width="2.5"/>`;

const game: GameDef<SceneState, SceneAction, ScenePub, ScenePriv, SceneSettings> = {
  id: 'scene-maker',
  name: 'Scene Maker',
  blurb: 'Spin role-play reels with secret motives, or build a custom 5-step date night.',
  rules: [
    'Scene mode: spin Setting, Characters, Mood, and Twist reels. Reroll any reel, then Lock in.',
    'Each partner secretly receives a private Motive to pull off during the timed scene.',
    'Optional escalation prompts surface across the scene timer — reveal motives at the end for a laugh.',
    'Date night mode: generate a 5-step evening plan (Warm-up, Dinner, Activity, Getting close, Finale) tailored to your heat and limits.',
  ],
  minPlayers: 2,
  maxPlayers: 2,
  passAndPlay: true,
  hiddenInfo: true,
  order: 80,
  icon,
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
