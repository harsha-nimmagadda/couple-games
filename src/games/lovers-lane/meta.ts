/** Lightweight shelf data for lovers-lane: always loaded (home, lobby). The full game loads on demand (index.ts). */
import type { GameMeta } from '../types';

/** Home-card icon: a lantern-lit lane winding up to a lit window, two lantern pawns. viewBox 0 0 100 100. */
const icon = `
  <path d="M50 10 L80 30 L80 52 L20 52 L20 30 Z" fill="#2b2650" stroke="#1b1035" stroke-width="3" stroke-linejoin="round"/>
  <rect x="40" y="31" width="20" height="15" rx="2" fill="#ffc46b" stroke="#1b1035" stroke-width="2.5"/>
  <path d="M50 31 V46 M40 38.5 H60" stroke="#1b1035" stroke-width="1.6"/>
  <path d="M50 54 C50 66, 22 62, 24 74 C26 86, 70 80, 74 92" fill="none" stroke="#1b1035" stroke-width="15" stroke-linecap="round"/>
  <path d="M50 54 C50 66, 22 62, 24 74 C26 86, 70 80, 74 92" fill="none" stroke="#ff6f9c" stroke-width="9" stroke-linecap="round"/>
  <g stroke="#1b1035" stroke-width="2.5" stroke-linejoin="round">
    <path d="M30 64 q4 -6 8 0" fill="none"/><rect x="27" y="64" width="14" height="4" rx="1.5" fill="#4fe0d4"/>
    <rect x="28" y="68" width="12" height="15" rx="3.5" fill="#ff5c8a"/><rect x="27" y="83" width="14" height="4" rx="1.5" fill="#4fe0d4"/>
    <path d="M62 66 q4 -6 8 0" fill="none"/><rect x="59" y="66" width="14" height="4" rx="1.5" fill="#4fe0d4"/>
    <rect x="60" y="70" width="12" height="15" rx="3.5" fill="#f5c26b"/><rect x="59" y="85" width="14" height="4" rx="1.5" fill="#4fe0d4"/>
  </g>`;

export const meta: GameMeta = {
  id: 'lovers-lane',
  name: "Lovers' Lane",
  blurb: 'A lantern-lit night walk: roll, hop from sign to sign through Kiss, Strip, Wild and Swap squares, and race each other to Bed.',
  rules: [
    'Take turns rolling one die (1–6) and hopping square by square from Start to Bed.',
    'Heat climbs across the board: Sweet/Flirty early, Steamy in the middle, and up to your max heat near Bed.',
    'Land on your partner’s square for a Collision (a Kiss card for both), or hit Shortcuts, Slides, Swaps, and Rests.',
    'Land on ★ Their pick (the teal diamond sign) and your partner chooses which deck you draw from.',
    'First partner to reach Bed (no exact roll needed) picks the Finale from 3 max-heat cards.',
    'Skipping is always okay: your partner simply earns a "Partner\'s choice" token 🎟️.',
    'Spend a token when your partner lands on a card square, before anyone presses Start: you get 3 other cards from the same deck that fit them and choose which one they do. If they skip it, you get the token back.',
    'Timed cards wait for Start, so you can read them and get ready first.',
    'Tokens can\'t be spent on the Finale. Leftover tokens at the end are favours to claim tonight.',
  ],
  minPlayers: 2,
  maxPlayers: 2,
  passAndPlay: true,
  hiddenInfo: false,
  order: 30,
  icon,
};
