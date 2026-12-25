/** Quiz Night set pieces: the start-screen hero, the two name-in-lights podiums and their bulb tallies. */
import { h } from '../../ui/dom';

/** Start-screen art: a marquee sign over a little game-show stage with two podiums and a flip panel. Original art. */
export function renderHero(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'km-hero';
  const bulbs = (y: number, x0: number, x1: number, step: number, cls: string): string => {
    let out = '';
    for (let x = x0, i = 0; x <= x1; x += step, i++) out += `<circle class="${cls} ${i % 2 ? 'b' : 'a'}" cx="${x}" cy="${y}" r="3.2"/>`;
    return out;
  };
  const sideBulbs = (x: number, y0: number, y1: number, step: number): string => {
    let out = '';
    for (let y = y0, i = 0; y <= y1; y += step, i++) out += `<circle class="km-hb ${i % 2 ? 'a' : 'b'}" cx="${x}" cy="${y}" r="3.2"/>`;
    return out;
  };
  el.innerHTML = `<svg viewBox="0 0 360 214" width="100%" role="img" aria-label="A retro quiz-show stage: a marquee sign reading Know Me over two lit podiums">
    <defs>
      <radialGradient id="kmh-floor" cx="50%" cy="0%" r="80%"><stop offset="0" stop-color="#2a3f72"/><stop offset="1" stop-color="#0b1428"/></radialGradient>
      <linearGradient id="kmh-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4" stop-opacity=".28"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>
    </defs>
    <rect width="360" height="214" rx="18" fill="#13203d"/>
    <path d="M0 150 H360 V196 a18 18 0 0 1 -18 18 H18 a18 18 0 0 1 -18 -18 Z" fill="url(#kmh-floor)"/>
    <path d="M86 0 L118 0 L150 214 L40 214 Z" fill="url(#kmh-beam)"/>
    <path d="M242 0 L274 0 L320 214 L210 214 Z" fill="url(#kmh-beam)"/>
    <g>
      <rect x="84" y="14" width="192" height="58" rx="10" fill="#0b1428" stroke="#ffd23f" stroke-width="3"/>
      ${bulbs(22, 96, 264, 12, 'km-hb')}
      ${bulbs(64, 96, 264, 12, 'km-hb')}
      ${sideBulbs(92, 30, 56, 13)}
      ${sideBulbs(268, 30, 56, 13)}
      <text x="180" y="54" text-anchor="middle" class="km-hero-title">KNOW ME</text>
    </g>
    <g transform="translate(130 86)">
      <rect width="100" height="40" rx="7" fill="#1d2f57" stroke="#2ec4b6" stroke-width="2"/>
      <rect x="6" y="6" width="22" height="28" rx="4" fill="#ffd23f"/>
      <text x="17" y="26" text-anchor="middle" class="km-hero-key">A</text>
      <path d="M36 15h54M36 26h38" stroke="#e8f1ff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>
    </g>
    <g>
      <path d="M30 198 L46 118 H124 L140 198 Z" fill="#ff6f59"/>
      <rect x="50" y="128" width="70" height="22" rx="4" fill="#0b1428"/>
      <text x="85" y="144" text-anchor="middle" class="km-hero-pod">YOU</text>
      <text x="85" y="184" text-anchor="middle" class="km-hero-score">3</text>
      ${bulbs(122, 56, 116, 12, 'km-hb')}
    </g>
    <g>
      <path d="M220 198 L236 118 H314 L330 198 Z" fill="#2ec4b6"/>
      <rect x="240" y="128" width="70" height="22" rx="4" fill="#0b1428"/>
      <text x="275" y="144" text-anchor="middle" class="km-hero-pod">ME</text>
      <text x="275" y="184" text-anchor="middle" class="km-hero-score">2</text>
      ${bulbs(122, 246, 306, 12, 'km-hb')}
    </g>
    <text x="180" y="170" text-anchor="middle" class="km-hero-vs">vs</text>
  </svg>`;
  return el;
}

/**
 * Bulb tally: one bulb per guess, lit with a tick for a right answer, dark with a cross for a miss (shape and colour).
 * Shows the last `max` guesses.
 */
export function bulbTally(tally: string, max = 12, cls = ''): HTMLElement {
  const right = [...tally].filter((c) => c === '1').length;
  const wrap = h('span', {
    class: `km-bulbs ${cls}`.trim(),
    attrs: { role: 'img', 'aria-label': tally.length ? `${right} right, ${tally.length - right} missed` : 'No guesses yet' },
  });
  const shown = tally.slice(-max);
  for (let i = 0; i < shown.length; i++) {
    const hit = shown[i] === '1';
    wrap.append(h('i', { class: hit ? 'hit' : 'miss', text: hit ? '✓' : '×' }));
  }
  if (!shown.length) wrap.append(h('i', { class: 'none' }));
  return wrap;
}

/** Longest run of right answers in a tally. */
export function bestStreak(tally: string): number {
  let best = 0;
  let run = 0;
  for (const c of tally) {
    run = c === '1' ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}
