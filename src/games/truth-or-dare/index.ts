import { parseCouple } from '../../couple/setup';
import { h } from '../../ui/dom';
import { segmented, toggle } from '../../ui/widgets';
import type { GameDef } from '../types';
import { createUI } from './ui';
import { DEFAULT_SETTINGS, engine, parseSettings, type RoundsOpt, type ToDAction, type ToDPriv, type ToDPub, type ToDSettings, type ToDState } from './engine';
import { meta } from './meta';


const game: GameDef<ToDState, ToDAction, ToDPub, ToDPriv, ToDSettings> = {
  ...meta,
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
