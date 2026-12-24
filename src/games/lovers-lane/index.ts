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
import { meta } from './meta';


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
};

export default game;
