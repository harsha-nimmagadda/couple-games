/** Lightweight shelf data for closer: always loaded (home, lobby). The full game loads on demand (index.ts). */
import type { GameMeta } from '../types';

/** Home-card icon: two overlapping warm conversation cards cradling a heart. viewBox 0 0 100 100. */
const icon = `
  <rect x="14" y="20" width="48" height="60" rx="12" transform="rotate(-9 38 50)" fill="#f5c26b" stroke="#1a0a14" stroke-width="4"/>
  <rect x="38" y="20" width="48" height="60" rx="12" transform="rotate(9 62 50)" fill="#ff7aa2" stroke="#1a0a14" stroke-width="4"/>
  <path d="M50 38 c-4-7-14-7-14 2 c0 9 14 18 14 18 s14-9 14-18 c0-9-10-9-14-2 z" fill="#fff5f8" stroke="#1a0a14" stroke-width="3.5"/>`;

export const meta: GameMeta = {
  id: 'closer',
  name: 'Closer',
  blurb: 'Bonding prompts and tiny moments that move gently from playful to deep.',
  rules: [
    'Pick the decks you are in the mood for and how many pages: 12, 24 or 36.',
    'Each question is a page in your journal. They flow in a gentle arc: a light warm-up, then going deeper, then appreciation to close.',
    'You both answer every page. The page says who goes first; it alternates, and either of you can turn to the next page.',
    'Tap ♡ Keep to tuck a page into your keepsake journal on this phone, or Skip any page. No timers to beat, no scores.',
    'With the eye contact finale on, the screen dims to one breathing circle for four quiet minutes.',
  ],
  minPlayers: 2,
  maxPlayers: 2,
  passAndPlay: true,
  hiddenInfo: false,
  order: 70,
  icon,
};
