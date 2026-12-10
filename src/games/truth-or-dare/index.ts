import { parseCouple } from '../../couple/setup';
import { h } from '../../ui/dom';
import { segmented, toggle } from '../../ui/widgets';
import type { GameDef } from '../types';
import { createUI } from './ui';
import { DEFAULT_SETTINGS, engine, parseSettings, type RoundsOpt, type ToDAction, type ToDPriv, type ToDPub, type ToDSettings, type ToDState } from './engine';

/** Home-card icon: twin overlapping hearts with a playful spark. viewBox 0 0 100 100. */
const icon = `
  <path d="M44 26 c-8 0-13 5-15 10 c-2-5-7-10-15-10 c-10 0-18 8-18 19 c0 17 22 31 33 38 c11-7 33-21 33-38 c0-11-8-19-18-19 z" transform="translate(8,4) rotate(-8 35 50)" fill="#f5c26b" stroke="#1a0a14" stroke-width="4"/>
  <path d="M44 26 c-8 0-13 5-15 10 c-2-5-7-10-15-10 c-10 0-18 8-18 19 c0 17 22 31 33 38 c11-7 33-21 33-38 c0-11-8-19-18-19 z" transform="translate(30,14) rotate(8 35 50)" fill="#ff5c8a" stroke="#1a0a14" stroke-width="4"/>
  <path d="M50 14 l4 10 l10 4 l-10 4 l-4 10 l-4-10 l-10-4 l10-4 z" fill="#fff5f8" stroke="#1a0a14" stroke-width="3"/>`;

const game: GameDef<ToDState, ToDAction, ToDPub, ToDPriv, ToDSettings> = {
  id: 'truth-or-dare',
  name: 'Truth or Dare',
  blurb: 'Take turns choosing Truth or Dare, ramping smoothly from sweet to explicit.',
  rules: [
    'Take turns choosing Truth, Dare, or Surprise me.',
    'Heat ramps gently across the match toward your max heat — or use Turn up / Cool down anytime.',
    'Truths are answered out loud; timed dares show a countdown.',
    'Skipping is always okay: your partner simply earns a "Partner\'s choice" token 🎟️.',
    'Spend a token on your partner\'s turn, before they pick: you get 3 dares that fit them and choose which one they do. If they skip it, you get the token back.',
    'Leftover tokens at the end are favours to claim tonight.',
  ],
  minPlayers: 2,
  maxPlayers: 2,
  passAndPlay: true,
  hiddenInfo: false,
  order: 10,
  icon,
  settings: {
    defaults: DEFAULT_SETTINGS,
    parse: parseSettings,
    summary: (s) => `${s.rounds === 'endless' ? 'Endless' : `${s.rounds} rounds`} · ${s.ramp ? 'heat ramps up' : 'full heat'}`,
    form(get, set, disabled) {
      return h(
        'div',
        { class: 'settings-form' },
        segmented<RoundsOpt>(
          'Rounds',
          [
            { value: 10, text: '10' },
            { value: 20, text: '20' },
            { value: 30, text: '30' },
            { value: 'endless', text: 'Endless' },
          ],
          () => get().rounds,
          (v) => set({ ...get(), couple: parseCouple(get().couple), rounds: v }),
          { disabled },
        ),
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
