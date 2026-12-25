/** Morning Light art: code-drawn SVG only (no asset files). Everything here is static markup, drawn once. */
import type { DeckId } from './decks';

/** Line glyphs for the six decks (viewBox 0 0 24 24, drawn in currentColor). The deck is an icon, never a label. */
const DECK_GLYPH: Record<DeckId, string> = {
  spark: '<path d="M12 4c.8 4.6 2.4 7.2 7 8-4.6.8-6.2 3.4-7 8-.8-4.6-2.4-7.2-7-8 4.6-.8 6.2-3.4 7-8z"/>',
  us: '<circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>',
  deeper: '<path d="M15.5 4.6a7.8 7.8 0 1 0 4 12.6 6.4 6.4 0 1 1-4-12.6z"/>',
  desire: '<path d="M12 3.5c3 4 6 6.4 6 10.3a6 6 0 0 1-12 0c0-2.6 1.4-4.2 2.8-5.4.2 2 1 3.2 2.2 3.6C10.6 9 11 6.4 12 3.5z"/>',
  'tiny-acts': '<path d="M12 19s-7-4.3-7-9.2a3.8 3.8 0 0 1 7-2.1 3.8 3.8 0 0 1 7 2.1c0 4.9-7 9.2-7 9.2z"/>',
  future: '<path d="M12 20.5v-8.5"/><path d="M12 12c0-3.6-2.5-5.6-6.6-5.6 0 3.7 2.6 5.6 6.6 5.6z"/><path d="M12 14.2c0-3 2.2-5 6.1-5 0 3.1-2.3 5-6.1 5z"/>',
};

export function deckIconSvg(deck: DeckId, cls = 'cl-deck-ico'): string {
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${DECK_GLYPH[deck]}</svg>`;
}

/** The sage ribbon bookmark that marks a kept page (forked tail). */
export function ribbonSvg(cls = 'cl-ribbon'): string {
  return `<svg class="${cls}" viewBox="0 0 22 48" aria-hidden="true" focusable="false"><path d="M0 0h22v48l-11-9-11 9z" fill="var(--cl-sage)"/><path d="M3 0v40" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/></svg>`;
}

let uid = 0;

/** Start-screen hero: an open journal on linen in dawn light, a sage ribbon across the page, the first question written in. */
export function heroSvg(): string {
  const id = `clh${++uid}`;
  const lines = (x: number, y0: number, n: number, w: number) =>
    Array.from({ length: n }, (_, i) => `<path d="M${x} ${y0 + i * 17}h${w}"/>`).join('');
  return `<svg class="cl-hero-svg" viewBox="0 0 360 220" role="img" aria-label="An open journal in soft morning light, a sage ribbon lying across its pages">
  <defs>
    <radialGradient id="${id}sun" cx="78%" cy="8%" r="75%"><stop offset="0" stop-color="#f9cdb6"/><stop offset=".45" stop-color="#f6e2d2"/><stop offset="1" stop-color="#f6f1ea"/></radialGradient>
    <linearGradient id="${id}pl" x1="0" x2="1"><stop offset="0" stop-color="#fbf6ee"/><stop offset=".9" stop-color="#fffdf9"/><stop offset="1" stop-color="#efe6da"/></linearGradient>
    <linearGradient id="${id}pr" x1="0" x2="1"><stop offset="0" stop-color="#efe6da"/><stop offset=".1" stop-color="#fffdf9"/><stop offset="1" stop-color="#fbf6ee"/></linearGradient>
  </defs>
  <rect width="360" height="220" fill="url(#${id}sun)"/>
  <circle cx="290" cy="40" r="22" fill="#f4b69c" opacity=".55"/>
  <circle cx="290" cy="40" r="34" fill="#f4b69c" opacity=".16"/>
  <text x="24" y="44" class="cl-hero-title">Closer</text>
  <text x="25" y="62" class="cl-hero-kicker">MORNING PAGES FOR TWO</text>
  <ellipse cx="184" cy="204" rx="150" ry="9" fill="#3a3633" opacity=".08"/>
  <g transform="translate(40 76)">
    <path d="M0 6 Q70 -4 144 8 V128 Q70 116 0 126 Z" fill="url(#${id}pl)" stroke="#e2d6c6"/>
    <path d="M144 8 Q218 -4 288 6 V126 Q218 116 144 128 Z" fill="url(#${id}pr)" stroke="#e2d6c6"/>
    <path d="M144 8V128" stroke="#d9ccba"/>
    <g stroke="#ece2d4" stroke-width="1">${lines(16, 34, 5, 116)}${lines(160, 34, 5, 112)}</g>
    <path d="M30 8 V124" stroke="#f4b69c" stroke-width="1" opacity=".8"/>
    <text class="cl-hero-q"><tspan x="36" y="31">What made you</tspan><tspan x="36" y="48">feel close to me</tspan><tspan x="36" y="65">this week?</tspan></text>
    <text x="36" y="99" class="cl-hero-who">You first · then me</text>
    <path d="M176 52c14-16 34-18 52-10-10 14-30 22-52 10z" fill="#9bb59a" opacity=".55"/>
    <path d="M176 52c18-4 34-6 52-10" stroke="#6e8a6d" stroke-width="1.2" fill="none"/>
    <path d="M184 86c22 6 44 6 72-2" stroke="#d9ccba" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <path d="M196 101c18 4 34 4 52-1" stroke="#d9ccba" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <path d="M136 -6h14v120l-7-6-7 6z" fill="#9bb59a"/>
    <path d="M139 -6v114" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>
  </g>
</svg>`;
}
