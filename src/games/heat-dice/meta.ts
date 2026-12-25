/** Lightweight shelf data for heat-dice: always loaded (home, lobby). The full game loads on demand (index.ts). */
import type { GameMeta } from '../types';

/** Home-card icon: twin tilted dice with a heart pip and flame spark. viewBox 0 0 100 100. */
const icon = `
  <g transform="translate(10 24) rotate(-10 26 26)">
    <rect x="0" y="0" width="48" height="48" rx="12" fill="#f5c26b" stroke="#1a0a14" stroke-width="4"/>
    <circle cx="14" cy="14" r="4.2" fill="#1a0a14"/>
    <circle cx="34" cy="14" r="4.2" fill="#1a0a14"/>
    <circle cx="14" cy="34" r="4.2" fill="#1a0a14"/>
    <circle cx="34" cy="34" r="4.2" fill="#1a0a14"/>
  </g>
  <g transform="translate(42 30) rotate(12 26 26)">
    <rect x="0" y="0" width="48" height="48" rx="12" fill="#ff5c8a" stroke="#1a0a14" stroke-width="4"/>
    <path d="M24 33 c-6-4-11-9-11-14 c0-3.5 2.7-6 6-6 c2.1 0 3.9 1.1 5 2.8 c1.1-1.7 2.9-2.8 5-2.8 c3.3 0 6 2.5 6 6 c0 5-5 10-11 14 z" fill="#fff5f8" stroke="#1a0a14" stroke-width="2.6"/>
  </g>
  <path d="M52 10 c4 5 5 10 2 14 c-3-2-5-1-6 1 c-2-4 0-10 4-15 z" fill="#f7a8c4" stroke="#1a0a14" stroke-width="3"/>`;

export const meta: GameMeta = {
  id: 'heat-dice',
  name: 'Heat Dice',
  blurb: 'Throw three glowing dice (Do, Where, Time) or spin the brass wheel, then do what they say.',
  rules: [
    'Take turns throwing three ember dice (Do, Where, Time): they settle into one thing to do together (or over video when apart).',
    'Prefer chaos? Switch to Wheel mode in settings and spin the brass wheel of 12 wild cards.',
    'Read the card, then press Start: the timer only runs once you are both ready. Done when you finish.',
    'Heat climbs gently toward your max, or use Cooler / Hotter any time.',
    'Skipping is always fine: your partner earns a Partner\'s choice token.',
    'On your partner\'s turn, before they press Start, spend a token to swap their card for one of 3 you pick (once per card).',
    'If they skip a card you picked, you get the token back. Leftover tokens are favours to claim tonight.',
  ],
  minPlayers: 2,
  maxPlayers: 2,
  passAndPlay: true,
  hiddenInfo: false,
  order: 20,
  icon,
};
