/** Lightweight shelf data for secret-yes: always loaded (home, lobby). The full game loads on demand (index.ts). */
import type { GameMeta } from '../types';

/** Home-card icon: overlapping desire cards with a shared heart checkmark. viewBox 0 0 100 100. */
const icon = `
  <rect x="14" y="20" width="48" height="62" rx="12" transform="rotate(-10 38 51)" fill="#f5c26b" stroke="#1b1035" stroke-width="4"/>
  <rect x="36" y="18" width="48" height="62" rx="12" transform="rotate(8 60 49)" fill="#ff5c8a" stroke="#1b1035" stroke-width="4"/>
  <path d="M60 35 c-4 0-7 3-8 6 c-1-3-4-6-8-6 c-6 0-10 5-10 11 c0 10 13 18 18 22 c5-4 18-12 18-22 c0-6-4-11-10-11 z" fill="#fff5f8" stroke="#1b1035" stroke-width="3.5"/>
  <path d="M24 38 l5 5 l10-10" fill="none" stroke="#1b1035" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;

export const meta: GameMeta = {
  id: 'secret-yes',
  name: 'Secret Yes',
  blurb: 'Privately answer Yes, Maybe, or No to desires — only mutual matches are revealed.',
  rules: [
    'Both partners privately answer Yes, Maybe, or No to the same list of desires.',
    'A "No" is never revealed to your partner — only mutual overlaps appear at the end.',
    'Both Yes shows "You both want this 🔥"; Yes + Maybe shows "Worth talking about".',
    'Star favourites from your matches to build a shared "Tonight" shortlist.',
  ],
  minPlayers: 2,
  maxPlayers: 2,
  passAndPlay: true,
  hiddenInfo: true,
  order: 50,
  icon,
};
