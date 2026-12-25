/** Velvet Booth art: code-drawn SVG (no asset files). Drawn once per element; nothing animates per frame here. */

let uid = 0;

/** Small brass ticket (with a perforated stub) as inline SVG markup. `cls` sets the root class. */
export function ticketSvg(cls = 'tod-ticket-ico'): string {
  return `<svg class="${cls}" viewBox="0 0 48 28" aria-hidden="true" focusable="false">
  <path d="M3 3h42v7a4 4 0 0 0 0 8v7H3v-7a4 4 0 0 0 0-8z" style="fill:var(--tod-brass,#e0ad55);stroke:var(--tod-brass-deep,#6e4512)" stroke-width="2"/>
  <path d="M33 5v18" style="stroke:var(--tod-brass-deep,#6e4512)" stroke-width="1.6" stroke-dasharray="2 2.4"/>
  <path d="M10 11h17M10 16h12" style="stroke:var(--tod-brass-deep,#6e4512)" stroke-width="2" stroke-linecap="round" opacity=".7"/>
</svg>`;
}

/** One fanned card in the hero: cream stock with a foil edge and a word in italic serif. */
function heroCard(x: number, y: number, rot: number, foil: string, word: string | null, back: boolean): string {
  const face = back
    ? `<rect x="6" y="6" width="68" height="102" rx="6" fill="#2a0d1f"/><path d="M40 30 l10 27 -10 27 -10-27z" fill="none" stroke="${foil}" stroke-width="1.5" opacity=".8"/><circle cx="40" cy="57" r="16" fill="none" stroke="${foil}" stroke-width="1.2" opacity=".6"/>`
    : `<rect x="6" y="6" width="68" height="102" rx="6" fill="#f4ead9"/>
       <text x="40" y="34" text-anchor="middle" font-family="'Playfair Display', Georgia, serif" font-style="italic" font-weight="700" font-size="19" fill="#2a1420">${word ?? ''}</text>
       <path d="M18 50h44M18 60h38M18 70h42M18 80h30" stroke="#2a1420" stroke-width="2.4" stroke-linecap="round" opacity=".18"/>
       <path d="M30 94h20" stroke="${foil}" stroke-width="3" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot} 40 57)">
    <rect x="0" y="0" width="80" height="114" rx="9" fill="${foil}" stroke="rgba(0,0,0,.35)" stroke-width="1"/>
    ${face}
  </g>`;
}

/** Start-screen hero: the two decks fanned on velvet under a candle glow, a brass ticket in front. */
export function heroSvg(): string {
  const id = `todh${++uid}`;
  const silver = `url(#${id}s)`;
  const ember = `url(#${id}e)`;
  return `<svg class="tod-hero-svg" viewBox="0 0 400 230" role="img" aria-label="Two decks of cards, Truth in silver and Dare in ember red, fanned on a velvet booth table with a brass ticket">
  <defs>
    <radialGradient id="${id}g" cx="50%" cy="18%" r="70%">
      <stop offset="0" stop-color="#6e2440"/><stop offset=".55" stop-color="#3a1027"/><stop offset="1" stop-color="#1c0812"/>
    </radialGradient>
    <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#eef0f6"/><stop offset=".45" stop-color="#a9aebd"/><stop offset=".7" stop-color="#e4e7ef"/><stop offset="1" stop-color="#8a8fa0"/>
    </linearGradient>
    <linearGradient id="${id}e" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ff8a5c"/><stop offset=".45" stop-color="#c7361f"/><stop offset=".7" stop-color="#f06a3f"/><stop offset="1" stop-color="#8e1d12"/>
    </linearGradient>
    <linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a1531"/><stop offset="1" stop-color="#2a0b1c"/>
    </linearGradient>
  </defs>
  <rect width="400" height="230" fill="url(#${id}g)"/>
  <g stroke="rgba(0,0,0,.22)" stroke-width="10">${Array.from({ length: 11 }, (_, i) => `<path d="M${18 + i * 37} 0v150"/>`).join('')}</g>
  <g stroke="rgba(255,190,210,.06)" stroke-width="3">${Array.from({ length: 11 }, (_, i) => `<path d="M${30 + i * 37} 0v150"/>`).join('')}</g>
  <path d="M0 150h400v80H0z" fill="url(#${id}t)"/>
  <path d="M0 150h400" stroke="#e8b45a" stroke-width="3" opacity=".75"/>
  <path d="M0 155h400" stroke="#e8b45a" stroke-width="1" opacity=".3"/>
  ${heroCard(56, 52, -16, silver, null, true)}
  ${heroCard(74, 44, -8, silver, null, true)}
  ${heroCard(94, 40, 2, silver, 'Truth', false)}
  ${heroCard(226, 40, -2, ember, 'Dare', false)}
  ${heroCard(246, 44, 8, ember, null, true)}
  ${heroCard(264, 52, 16, ember, null, true)}
  <g transform="translate(166 176) rotate(-6 34 20)">
    <path d="M2 2h64v12a6 6 0 0 0 0 12v12H2V26a6 6 0 0 0 0-12z" fill="#e8b45a" stroke="#8a5a1c" stroke-width="2"/>
    <path d="M48 5v30" stroke="#8a5a1c" stroke-width="1.6" stroke-dasharray="3 3"/>
    <text x="25" y="24" text-anchor="middle" font-family="'DM Sans', system-ui, sans-serif" font-weight="700" font-size="8.5" letter-spacing=".6" fill="#5a3410">ADMIT ONE</text>
  </g>
  <g transform="translate(200 18)">
    <ellipse cx="0" cy="10" rx="26" ry="20" fill="#e8b45a" opacity=".12"/>
    <path d="M0 0c5 7 6 12 0 18c-6-6-5-11 0-18z" fill="#ffd98a"/>
    <rect x="-4" y="18" width="8" height="16" rx="2" fill="#f4ead9"/>
  </g>
</svg>`;
}
