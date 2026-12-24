/** Lightweight shelf data for truth-or-dare: always loaded (home, lobby). The full game loads on demand (index.ts). */
import type { GameMeta } from '../types';

/** Home-card icon: twin overlapping hearts with a playful spark. viewBox 0 0 100 100. */
const icon = `
  <path d="M44 26 c-8 0-13 5-15 10 c-2-5-7-10-15-10 c-10 0-18 8-18 19 c0 17 22 31 33 38 c11-7 33-21 33-38 c0-11-8-19-18-19 z" transform="translate(8,4) rotate(-8 35 50)" fill="#f5c26b" stroke="#1a0a14" stroke-width="4"/>
  <path d="M44 26 c-8 0-13 5-15 10 c-2-5-7-10-15-10 c-10 0-18 8-18 19 c0 17 22 31 33 38 c11-7 33-21 33-38 c0-11-8-19-18-19 z" transform="translate(30,14) rotate(8 35 50)" fill="#ff5c8a" stroke="#1a0a14" stroke-width="4"/>
  <path d="M50 14 l4 10 l10 4 l-10 4 l-4 10 l-4-10 l-10-4 l10-4 z" fill="#fff5f8" stroke="#1a0a14" stroke-width="3"/>`;

export const meta: GameMeta = {
  id: 'truth-or-dare',
  name: 'Truth or Dare',
  blurb: 'Take turns choosing Truth or Dare, ramping smoothly from sweet to explicit.',
  rules: [
    'Take turns choosing Truth, Dare, or Surprise me.',
    'Heat ramps gently across the match toward your max heat — or use Turn up / Cool down anytime.',
    'Truths are answered out loud; timed dares show a countdown.',
    'Skipping is always okay: your partner simply earns a "Partner\'s choice" token 🎟️.',
    'Spend a token on your partner\'s turn, before they pick: you get 3 dares that fit them and choose which one they do. If they skip it, you get the token back.',
    'Leftover tokens at the end are favours to claim tonight.',
  ],
  minPlayers: 2,
  maxPlayers: 2,
  passAndPlay: true,
  hiddenInfo: false,
  order: 10,
  icon,
};
