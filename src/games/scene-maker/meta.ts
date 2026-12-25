/** Lightweight shelf data for scene-maker: always loaded (home, lobby). The full game loads on demand (index.ts). */
import type { GameMeta } from '../types';

/** Home-card icon: playful twin theater masks & a golden star. viewBox 0 0 100 100. */
const icon = `
  <path d="M18 28 c0-4 4-8 10-8 h24 c6 0 10 4 10 8 v20 c0 14-10 25-22 28 c-12-3-22-14-22-28 z" transform="rotate(-10 40 48)" fill="#f5c26b" stroke="#1a0a14" stroke-width="4" stroke-linejoin="round"/>
  <path d="M29 43 q4-3 8 0 M45 43 q4-3 8 0 M33 56 q8 6 16 0" fill="none" stroke="#1a0a14" stroke-width="3.5" stroke-linecap="round" transform="rotate(-10 40 48)"/>
  <path d="M38 30 c0-4 4-8 10-8 h24 c6 0 10 4 10 8 v20 c0 14-10 25-22 28 c-12-3-22-14-22-28 z" transform="rotate(10 60 52)" fill="#ff5c8a" stroke="#1a0a14" stroke-width="4" stroke-linejoin="round"/>
  <path d="M49 45 q4-3 8 0 M65 45 q4-3 8 0 M53 58 q8 6 16 0" fill="none" stroke="#1a0a14" stroke-width="3.5" stroke-linecap="round" transform="rotate(10 60 52)"/>
  <path d="M50 10 l3.2 7.2 l7.2 3.2 l-7.2 3.2 l-3.2 7.2 l-3.2-7.2 l-7.2-3.2 l7.2-3.2 z" fill="#fff5f8" stroke="#1a0a14" stroke-width="2.5"/>`;

export const meta: GameMeta = {
  id: 'scene-maker',
  name: 'Scene Maker',
  blurb: 'Spin role-play reels with secret motives, or build a custom 5-step date night.',
  rules: [
    'Scene: four film reels spin up a Setting, a Cast, a Mood and a Twist. Tap or flick any reel to respin it, then lock the script.',
    'Each of you gets a private script page with a secret motive. On one phone, pass it over; tap Got it when you have read yours.',
    'Snap the clapperboard: the scene timer starts. Director\'s notes turn up the heat as the clock runs (pull one any time, or hide it). Either of you can cool the scene heat.',
    'Cut! Both pages flip face-up and you each decide whether the other pulled off their motive. Then roll the credits.',
    'Date night: a printed ticket with five steps (Warm-up, Dinner & drink, Activity, Getting close, Finale) for your heat and limits. Swap any step, tick them off, and the stub tears when all five are done.',
  ],
  minPlayers: 2,
  maxPlayers: 2,
  passAndPlay: true,
  hiddenInfo: true,
  order: 80,
  icon,
};
