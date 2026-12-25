/** Lightweight shelf data for scene-maker: always loaded (home, lobby). The full game loads on demand (index.ts). */
import type { GameMeta } from '../types';

/** Home-card icon: a clapperboard with its stick open, and a small heart. viewBox 0 0 100 100. */
const icon = `
  <rect x="14" y="42" width="72" height="46" rx="5" fill="#2a2420" stroke="#1b1035" stroke-width="4"/>
  <rect x="14" y="32" width="72" height="12" rx="2" fill="#f5e6c8" stroke="#1b1035" stroke-width="4"/>
  <path d="M28 34 l-6 8 M44 34 l-6 8 M60 34 l-6 8 M76 34 l-6 8" stroke="#1b1035" stroke-width="5"/>
  <g transform="rotate(-18 16 30)">
    <rect x="14" y="18" width="72" height="12" rx="2" fill="#f5e6c8" stroke="#1b1035" stroke-width="4"/>
    <path d="M30 20 l-6 8 M46 20 l-6 8 M62 20 l-6 8 M78 20 l-6 8" stroke="#1b1035" stroke-width="5"/>
  </g>
  <path d="M24 56 H58 M24 68 H50" stroke="#e2bb63" stroke-width="4" stroke-linecap="round"/>
  <path d="M71 74 c-7-6-12-10-12-15 a6 6 0 0 1 12-2 a6 6 0 0 1 12 2 c0 5-5 9-12 15z" fill="#d23a52" stroke="#1b1035" stroke-width="3"/>`;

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
