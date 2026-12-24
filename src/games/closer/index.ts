import { parseCouple } from '../../couple/setup';
import { h } from '../../ui/dom';
import { segmented, toggle } from '../../ui/widgets';
import type { GameDef } from '../types';
import { DECK_BY_ID, DECKS, type DeckId } from './decks';
import {
  DEFAULT_SETTINGS,
  engine,
  LENGTH_OPTIONS,
  parseSettings,
  type CloserAction,
  type CloserPriv,
  type CloserPub,
  type CloserSettings,
  type CloserState,
  type LengthOpt,
} from './engine';
import { createUI } from './ui';
import { meta } from './meta';


function decksSummary(decks: readonly DeckId[]): string {
  if (decks.length === DECKS.length) return 'all 6 decks';
  if (decks.length <= 2) return decks.map((id) => DECK_BY_ID.get(id)?.name ?? id).join(' + ');
  return `${decks.length} decks`;
}

const game: GameDef<CloserState, CloserAction, CloserPub, CloserPriv, CloserSettings> = {
  ...meta,
  settings: {
    defaults: DEFAULT_SETTINGS,
    parse: parseSettings,
    summary: (s) => `${s.length} cards · ${decksSummary(s.decks)}${s.eyeContactFinale ? ' · eye contact finale' : ''}`,
    form(get, set, disabled) {
      const cur = get();
      const selected = new Set(cur.decks);

      const deckPicker = h(
        'div',
        { class: 'field' },
        h('div', { class: 'field-label', text: 'Decks' }),
        h(
          'div',
          { class: 'us-chips', attrs: { role: 'group', 'aria-label': 'Decks' } },
          ...DECKS.map((deck) => {
            const on = selected.has(deck.id);
            const btn = h(
              'button',
              {
                class: `us-chip prop${on ? ' on' : ''}`,
                attrs: { type: 'button', 'aria-pressed': String(on) },
                on: {
                  click: () => {
                    if (disabled) return;
                    const nextDecks: DeckId[] = on
                      ? cur.decks.filter((d) => d !== deck.id)
                      : [...cur.decks, deck.id];
                    if (nextDecks.length === 0) return;
                    set({ ...get(), couple: parseCouple(get().couple), decks: nextDecks });
                  },
                },
              },
              h('span', { class: 'us-chip-main', text: `${deck.emoji} ${deck.name}` }),
              h('span', { class: 'us-chip-desc', text: deck.desc }),
            );
            btn.disabled = disabled;
            return btn;
          }),
        ),
      );

      return h(
        'div',
        { class: 'settings-form' },
        deckPicker,
        segmented<LengthOpt>(
          'Length',
          LENGTH_OPTIONS.map((n) => ({ value: n, text: `${n} cards` })),
          () => get().length,
          (v) => set({ ...get(), couple: parseCouple(get().couple), length: v }),
          { disabled },
        ),
        toggle(
          'Eye contact finale',
          () => get().eyeContactFinale,
          (v) => set({ ...get(), couple: parseCouple(get().couple), eyeContactFinale: v }),
          { disabled, hint: 'Ends the session with a calm 4-minute eye-contact timer' },
        ),
      );
    },
  },
  engine,
  createUI,
};

export default game;
