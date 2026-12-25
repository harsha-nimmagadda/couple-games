import '@fontsource/bebas-neue/400.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/800.css';
import './theme.css';
import { parseCouple } from '../../couple/setup';
import { h } from '../../ui/dom';
import { segmented, toggle } from '../../ui/widgets';
import type { GameDef } from '../types';
import {
  DEFAULT_SETTINGS,
  engine,
  parseSettings,
  type GameMode,
  type HeatDiceAction,
  type HeatDicePriv,
  type HeatDicePub,
  type HeatDiceSettings,
  type HeatDiceState,
  type RoundsOpt,
} from './engine';
import { renderHero } from './art';
import { meta } from './meta';
import { renderResults } from './results';
import { createUI } from './ui';

const game: GameDef<HeatDiceState, HeatDiceAction, HeatDicePub, HeatDicePriv, HeatDiceSettings> = {
  ...meta,
  settings: {
    defaults: DEFAULT_SETTINGS,
    parse: parseSettings,
    summary: (s) =>
      `${s.mode === 'wheel' ? 'Wheel' : 'Dice'} · ${s.rounds === 'endless' ? 'Endless' : `${s.rounds} rounds`} · ${s.ramp ? 'heat ramps up' : 'full heat'}`,
    form(get, set, disabled) {
      return h(
        'div',
        { class: 'settings-form' },
        segmented<GameMode>(
          'Mode',
          [
            { value: 'dice', text: '3 Dice', sub: 'Do · Where · Time' },
            { value: 'wheel', text: 'Wheel', sub: 'Brass wheel · 12 wild cards' },
          ],
          () => get().mode,
          (v) => set({ ...get(), couple: parseCouple(get().couple), mode: v }),
          { disabled },
        ),
        segmented<RoundsOpt>(
          'Rounds',
          [
            { value: 10, text: '10' },
            { value: 20, text: '20' },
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
  renderHero,
  renderResults,
};

export default game;
