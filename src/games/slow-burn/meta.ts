/** Lightweight shelf data for slow-burn: always loaded (home, lobby). The full game loads on demand (index.ts). */
import type { GameMeta } from '../types';

/** Home-card icon: a lit candle on a dish with a wax drip. viewBox 0 0 100 100. */
const icon = `
  <circle cx="50" cy="30" r="24" fill="#ffb054" opacity="0.22"/>
  <path d="M50 10 c8 11 11 17 11 23 a11 11 0 0 1 -22 0 c0 -6 3 -12 11 -23 z" fill="#ffb054" stroke="#1a0a14" stroke-width="4" stroke-linejoin="round"/>
  <ellipse cx="50" cy="35" rx="4" ry="6" fill="#fff4d6"/>
  <rect x="34" y="44" width="32" height="40" rx="4" fill="#f4e7d6" stroke="#1a0a14" stroke-width="4"/>
  <path d="M40 46 v12 a3 3 0 0 0 6 0 v-12" fill="#fffaf0"/>
  <path d="M48.5 36 v8" stroke="#1a0a14" stroke-width="3" stroke-linecap="round"/>
  <rect x="22" y="82" width="56" height="9" rx="4.5" fill="#d98a8a" stroke="#1a0a14" stroke-width="4"/>`;

export const meta: GameMeta = {
  id: 'slow-burn',
  name: 'Slow Burn',
  blurb: 'Timed tension rounds: no hands, hold still, guided massage, and countdown teases.',
  rules: [
    'Partners alternate roles each round: one teases or guides while the other resists.',
    'Light the candle: it is the timer. Hold out until it burns down to earn a wax drop of willpower, or tap "I broke!" if you react, laugh, move or give in: that snuffs the candle and the teaser gets the drop.',
    'Massage and Countdown Tease rounds bring in guided steps one by one as the candle burns.',
    'At the end of the match, the Willpower winner unlocks a Winner\'s Request card at max heat.',
    'Skip is always available, before or during the round, with no points either way: whoever stops, the other partner earns a "Partner\'s choice" token 🎟️. Your safe-word pause button is always in the top bar.',
    'Spend a token on your partner\'s round, before the timer starts: you get 3 alternative cards of the same round type that fit them and choose which one they do. If they skip it, you get the token back. Tokens cannot be spent on the Winner\'s Request.',
    'Leftover tokens at the end are favours to claim tonight.',
  ],
  minPlayers: 2,
  maxPlayers: 2,
  passAndPlay: true,
  hiddenInfo: false,
  order: 40,
  icon,
};
