/** Lightweight shelf data for know-me: always loaded (home, lobby). The full game loads on demand (index.ts). */
import type { GameMeta } from '../types';

/** Home-card icon: twin overlapping heart-and-question speech cards. viewBox 0 0 100 100. */
const icon = `
  <rect x="12" y="20" width="48" height="44" rx="14" transform="rotate(-8 36 42)" fill="#f5c26b" stroke="#1a0a14" stroke-width="4"/>
  <rect x="38" y="34" width="48" height="44" rx="14" transform="rotate(7 62 56)" fill="#ff5c8a" stroke="#1a0a14" stroke-width="4"/>
  <path d="M62 46 c0-5 5-8 9-5 c3 2 2 7-2 9 c-3 2-3 4-3 6" fill="none" stroke="#fff5f8" stroke-width="4.5" stroke-linecap="round"/>
  <circle cx="66" cy="65" r="2.8" fill="#fff5f8"/>
  <path d="M34 33 c-3 0-5 2-6 4 c-1-2-3-4-6-4 c-4 0-7 3-7 7 c0 6 9 12 13 15 c4-3 13-9 13-15 c0-4-3-7-7-7 z" fill="#1a0a14"/>`;

export const meta: GameMeta = {
  id: 'know-me',
  name: 'Know Me',
  blurb: 'Answer in secret, test how well your partner knows you, and pay forfeits for misses.',
  rules: [
    'Each round, one partner is the Subject and privately answers a question about themself.',
    'The other partner guesses — multiple choice, this or that, 1–5 scale, or free text (judged "Close enough?" by the Subject).',
    'A right guess scores +1 point for the guesser; roles alternate every round.',
    'Misses earn a forfeit card — either for the loser at the end, or every 3 misses!',
  ],
  minPlayers: 2,
  maxPlayers: 2,
  passAndPlay: true,
  hiddenInfo: true,
  order: 60,
  icon,
};
