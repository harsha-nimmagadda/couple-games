import '@fontsource/bungee/400.css';
import '@fontsource/rubik/400.css';
import '@fontsource/rubik/600.css';
import '@fontsource/rubik/800.css';
import './theme.css';
import { parseCouple } from '../../couple/setup';
import { h } from '../../ui/dom';
import { segmented, toggle } from '../../ui/widgets';
import type { GameDef } from '../types';
import {
  DEFAULT_SETTINGS,
  engine,
  parseSettings,
  type ForfeitMode,
  type KnowMeAction,
  type KnowMePriv,
  type KnowMePub,
  type KnowMeSettings,
  type KnowMeState,
  type RoundsOpt,
} from './engine';
import { renderHero } from './art';
import { renderResults, resultsTitle } from './results';
import { createUI } from './ui';
import { meta } from './meta';

const game: GameDef<KnowMeState, KnowMeAction, KnowMePub, KnowMePriv, KnowMeSettings> = {
  ...meta,
  settings: {
    defaults: DEFAULT_SETTINGS,
    parse: parseSettings,
    summary: (s) => `${s.rounds} rounds · ${s.ramp ? 'heat ramps up' : 'full heat'} · forfeits ${s.forfeits === 'end' ? 'at end' : 'every 3 misses'}`,
    form(get, set, disabled) {
      return h(
        'div',
        { class: 'settings-form' },
        segmented<RoundsOpt>(
          'Rounds',
          [
            { value: 10, text: '10' },
            { value: 16, text: '16' },
            { value: 24, text: '24' },
          ],
          () => get().rounds,
          (v) => set({ ...get(), couple: parseCouple(get().couple), rounds: v }),
          { disabled },
        ),
        segmented<ForfeitMode>(
          'Forfeits',
          [
            { value: 'end', text: 'At the end', sub: 'Loser draws 1' },
            { value: 'every3', text: 'Every 3 misses', sub: 'As you play' },
          ],
          () => get().forfeits,
          (v) => set({ ...get(), couple: parseCouple(get().couple), forfeits: v }),
          { disabled },
        ),
        toggle(
          'Ramp up the heat',
          () => get().ramp,
          (v) => set({ ...get(), couple: parseCouple(get().couple), ramp: v }),
          { disabled, hint: 'Starts gentle and climbs toward your max heat over the match' },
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
