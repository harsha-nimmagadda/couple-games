/** Lightweight shelf data for secret-yes: always loaded (home, lobby). The full game loads on demand (index.ts). */
import type { GameMeta } from '../types';

/** Home-card icon: a cream envelope closed with a red wax heart seal, a note peeking out. viewBox 0 0 100 100. */
const icon = `
  <rect x="26" y="14" width="48" height="40" rx="4" transform="rotate(-6 50 34)" fill="#fffaf2" stroke="#1b1035" stroke-width="4"/>
  <path d="M34 26 h26 M34 35 h18" transform="rotate(-6 50 34)" stroke="#1b1035" stroke-width="3.5" stroke-linecap="round"/>
  <rect x="12" y="38" width="76" height="50" rx="7" fill="#f3e2c8" stroke="#1b1035" stroke-width="4"/>
  <path d="M14 41 L50 66 L86 41" fill="#ead3b2" stroke="#1b1035" stroke-width="4" stroke-linejoin="round"/>
  <circle cx="50" cy="66" r="12.5" fill="#d23a52" stroke="#1b1035" stroke-width="3.5"/>
  <path d="M50 73c-.5-.4-6-4-6-7.7 0-1.9 1.4-3.3 3.2-3.3 1.2 0 2.2.6 2.8 1.6.6-1 1.6-1.6 2.8-1.6 1.8 0 3.2 1.4 3.2 3.3 0 3.7-5.5 7.3-6 7.7z" fill="#fff5f8"/>`;

export const meta: GameMeta = {
  id: 'secret-yes',
  name: 'Secret Yes',
  blurb: 'Sort sealed notes of desires into Yes, Maybe or No. Only the ones you both want ever open.',
  rules: [
    'Each of you privately sorts the same desires: swipe right for Yes, up for Maybe, left for No (or tap the buttons).',
    'Notes come in envelopes of 10 with a short breather between. You can always step back a note.',
    'When you have both locked in, only matching envelopes open: "Both yes", or "Worth talking about" for a Yes and a Maybe.',
    'Every No, and every answer that did not match, stays sealed forever. Your partner never sees it.',
    'Star the matches you want for tonight; they top your stack at the end.',
  ],
  minPlayers: 2,
  maxPlayers: 2,
  passAndPlay: true,
  hiddenInfo: true,
  order: 50,
  icon,
};
