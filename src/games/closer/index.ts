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

/** Home-card icon: two overlapping warm conversation cards cradling a heart. viewBox 0 0 100 100. */
const icon = `
  <rect x="14" y="20" width="48" height="60" rx="12" transform="rotate(-9 38 50)" fill="#f5c26b" stroke="#1a0a14" stroke-width="4"/>
  <rect x="38" y="20" width="48" height="60" rx="12" transform="rotate(9 62 50)" fill="#ff7aa2" stroke="#1a0a14" stroke-width="4"/>
  <path d="M50 38 c-4-7-14-7-14 2 c0 9 14 18 14 18 s14-9 14-18 c0-9-10-9-14-2 z" fill="#fff5f8" stroke="#1a0a14" stroke-width="3.5"/>`;

function decksSummary(decks: readonly DeckId[]): string {
  if (decks.length === DECKS.length) return 'all 6 decks';
  if (decks.length <= 2) return decks.map((id) => DECK_BY_ID.get(id)?.name ?? id).join(' + ');
  return `${decks.length} decks`;
}

const game: GameDef<CloserState, CloserAction, CloserPub, CloserPriv, CloserSettings> = {
  id: 'closer',
  name: 'Closer',
  blurb: 'Bonding prompts and tiny moments that move gently from playful to deep.',
  rules: [
    'Pick the decks you are in the mood for and choose 12, 24, or 36 cards.',
    'Cards flow in a gentle arc: light warm-ups first, deeper prompts in the middle, and warm appreciation at the end.',
    'Both partners answer every card — the card shows who goes first and alternates each turn.',
    'Tap ♥ Save to keep favourites locally, or Skip anytime with zero pressure.',
  ],
  minPlayers: 2,
  maxPlayers: 2,
  passAndPlay: true,
  hiddenInfo: false,
  order: 70,
  icon,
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
