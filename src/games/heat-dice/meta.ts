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
  blurb: 'Roll Action, Where, and Time dice — or spin the 12-wedge wheel for wild dares.',
  rules: [
    'Take turns rolling three dice: Action, Where, and Time — then follow the prompt together (or remotely when apart).',
    'Switch to Wheel mode in settings to spin a 12-wedge wheel of wild challenges.',
    'Heat ramps gently toward your max heat, or use Turn up / Cool down anytime.',
    'Skipping is always okay: your partner simply earns a "Partner\'s choice" token.',
    'On your partner\'s turn, once their roll or spin shows, spend one token to pick their card from 3 alternatives (once, before they tap Done or Skip).',
    'If they skip a card you chose, you get the token back. Leftover tokens become favours to claim tonight.',
  ],
  minPlayers: 2,
  maxPlayers: 2,
  passAndPlay: true,
  hiddenInfo: false,
  order: 20,
  icon,
};
