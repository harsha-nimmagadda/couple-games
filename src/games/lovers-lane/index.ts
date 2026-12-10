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
import { createUI } from './ui';

/** Home-card icon: winding romantic lane with two heart pawns and a die. viewBox 0 0 100 100. */
const icon = `
  <path d="M18 78 C24 54, 78 66, 80 44 C82 24, 34 32, 48 16" fill="none" stroke="#1a0a14" stroke-width="14" stroke-linecap="round"/>
  <path d="M18 78 C24 54, 78 66, 80 44 C82 24, 34 32, 48 16" fill="none" stroke="#ff7aa2" stroke-width="8" stroke-linecap="round"/>
  <path d="M48 12 l4 7 l7 3 l-7 3 l-4 7 l-4-7 l-7-3 l7-3 z" fill="#f5c26b" stroke="#1a0a14" stroke-width="2.5"/>
  <path d="M32 66 c-4-4-11-1-11 4 c0 6 11 12 11 12 c0 0 11-6 11-12 c0-5-7-8-11-4 z" fill="#ff5c8a" stroke="#1a0a14" stroke-width="3"/>
  <path d="M68 38 c-4-4-11-1-11 4 c0 6 11 12 11 12 c0 0 11-6 11-12 c0-5-7-8-11-4 z" fill="#f5c26b" stroke="#1a0a14" stroke-width="3"/>
  <rect x="64" y="64" width="22" height="22" rx="5" fill="#fff5f8" stroke="#1a0a14" stroke-width="3"/>
  <circle cx="71" cy="71" r="2.2" fill="#1a0a14"/>
  <circle cx="79" cy="79" r="2.2" fill="#1a0a14"/>
  <circle cx="75" cy="75" r="2.2" fill="#1a0a14"/>`;

const game: GameDef<LoversLaneState, LoversLaneAction, LoversLanePub, LoversLanePriv, LoversLaneSettings> = {
  id: 'lovers-lane',
  name: "Lovers' Lane",
  blurb: 'Roll the die and race along a teasing board of Kiss, Strip, Wild & Swap squares to Bed.',
  rules: [
    'Take turns rolling one die (1–6) and hopping square by square from Start to Bed.',
    'Heat climbs across the board: Sweet/Flirty early, Steamy in the middle, and up to your max heat near Bed.',
    'Land on your partner’s square for a Collision (a Kiss card for both), or hit Shortcuts, Slides, Swaps, and Rests.',
    'Land on ★ Their pick and your partner chooses which deck you draw from.',
    'First partner to reach Bed (no exact roll needed) picks the Finale from 3 max-heat cards.',
    'Skipping is always okay: your partner simply earns a "Partner\'s choice" token 🎟️.',
    'Spend a token when your partner lands on a card square: you get 3 other cards from the same deck that fit them and choose which one they do. If they skip it, you get the token back.',
    'Tokens can\'t be spent on the Finale. Leftover tokens at the end are favours to claim tonight.',
  ],
  minPlayers: 2,
  maxPlayers: 2,
  passAndPlay: true,
  hiddenInfo: false,
  order: 30,
  icon,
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
};

export default game;
