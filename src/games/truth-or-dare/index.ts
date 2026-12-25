import '@fontsource/playfair-display/latin-700-italic.css';
import '@fontsource/playfair-display/latin-600-italic.css';
import '@fontsource/dm-sans/latin-500.css';
import '@fontsource/dm-sans/latin-700.css';
import './theme.css';
import { parseCouple } from '../../couple/setup';
import { h } from '../../ui/dom';
import { segmented, toggle } from '../../ui/widgets';
import type { GameDef } from '../types';
import { createUI } from './ui';
import { DEFAULT_SETTINGS, engine, parseSettings, type RoundsOpt, type ToDAction, type ToDPriv, type ToDPub, type ToDSettings, type ToDState } from './engine';
import { meta } from './meta';
import { heroSvg, ticketSvg } from './art';
import { renderResults } from './results';

/** Start screen: the two decks fanned on velvet, and a one-line explainer of the brass tickets. */
function renderHero(): HTMLElement {
  const el = h('div', { class: 'tod-hero' });
  el.innerHTML = heroSvg(); // static, code-drawn markup (no player text)
  const tk = h('p', { class: 'tod-hero-ticket', text: "Skip a card and your partner gets a ticket to choose your next dare." });
  tk.insertAdjacentHTML('afterbegin', ticketSvg());
  el.append(h('h1', { class: 'tod-hero-title', text: 'Truth or Dare' }), tk);
  return el;
}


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
  renderHero,
  renderResults,
};

export default game;
