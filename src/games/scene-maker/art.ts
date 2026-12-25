/**
 * Director's Cut art: code-drawn, static SVG (drawn once, no player text inside). A film set at night: crimson curtain,
 * a cream spotlight, a clapperboard and a strip of film on a brass reel.
 */

/** Start-screen panel, viewBox 400 x 250. */
export function heroSvg(): string {
  // Sprocket holes down both edges of the vertical film strip.
  let holes = '';
  for (let y = 66; y < 244; y += 18) holes += `<rect x="291" y="${y}" width="9" height="10" rx="2"/><rect x="352" y="${y}" width="9" height="10" rx="2"/>`;
  // Diagonal stripes of the clapper stick.
  let stripes = '';
  for (let x = -10; x < 190; x += 28) stripes += `<path d="M${x} 0 h14 l-12 22 h-14z"/>`;
  return `
<svg class="sm-hero-svg" viewBox="0 0 400 250" role="img" aria-label="A film set at night: a clapperboard under a spotlight beside a strip of film on a brass reel" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="sm-h-spot" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f5e6c8" stop-opacity=".34"/>
      <stop offset="1" stop-color="#f5e6c8" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="sm-h-curtain" x1="0" x2="1">
      <stop offset="0" stop-color="#5e0f1c"/><stop offset=".25" stop-color="#a5233a"/><stop offset=".5" stop-color="#6f1322"/>
      <stop offset=".75" stop-color="#a5233a"/><stop offset="1" stop-color="#5e0f1c"/>
    </linearGradient>
  </defs>
  <rect width="400" height="250" fill="#121212"/>
  <path d="M120 0 L170 0 L262 250 L28 250 Z" fill="url(#sm-h-spot)"/>
  <ellipse cx="146" cy="232" rx="112" ry="13" fill="#f5e6c8" opacity=".1"/>
  <path d="M0 0 H400 V22 Q370 44 340 24 Q310 44 280 24 Q250 44 220 24 Q190 44 160 24 Q130 44 100 24 Q70 44 40 24 Q20 40 0 26 Z" fill="url(#sm-h-curtain)"/>
  <path d="M0 0 H400 V8 H0 Z" fill="#c89b3c" opacity=".85"/>

  <g transform="translate(58 92)">
    <g class="sm-hero-stick" transform="rotate(-16 0 22)">
      <rect width="180" height="22" rx="3" fill="#f5e6c8"/>
      <g fill="#121212">${stripes}</g>
    </g>
    <rect y="24" width="180" height="22" rx="3" fill="#f5e6c8"/>
    <g fill="#121212" transform="translate(0 24)">${stripes}</g>
    <rect y="48" width="180" height="104" rx="6" fill="#1d1b1a" stroke="#c89b3c" stroke-width="2"/>
    <g font-family="'Oswald', 'Arial Narrow', sans-serif" font-weight="600" letter-spacing="1.5" font-size="10" fill="#c89b3c">
      <text x="12" y="68">PROD.</text><text x="12" y="98">SCENE</text><text x="96" y="98">TAKE</text><text x="12" y="128">ROLL</text><text x="96" y="128">DIRECTOR</text>
    </g>
    <path d="M10 76 H170 M10 106 H170 M10 136 H170 M90 84 V146" stroke="#f5e6c8" stroke-opacity=".28" stroke-width="1"/>
    <g font-family="'Special Elite', 'Courier New', monospace" font-size="13" fill="#f5e6c8">
      <text x="54" y="70">Just Us</text><text x="54" y="100">1</text><text x="132" y="100">1</text><text x="44" y="130">Night</text><text x="96" y="146" font-size="11">You two</text>
    </g>
  </g>

  <g>
    <rect x="286" y="58" width="80" height="192" fill="#1b1918"/>
    <g fill="#121212">${holes}</g>
    <circle cx="326" cy="34" r="27" fill="#2a2520" stroke="#c89b3c" stroke-width="3"/>
    <circle cx="326" cy="34" r="5" fill="#c89b3c"/>
    <g fill="#121212"><circle cx="326" cy="18" r="6.5"/><circle cx="340" cy="42" r="6.5"/><circle cx="312" cy="42" r="6.5"/></g>
    <g fill="#f5e6c8" fill-opacity=".9">
      <rect x="304" y="66" width="44" height="52" rx="2"/>
      <rect x="304" y="126" width="44" height="52" rx="2"/>
      <rect x="304" y="186" width="44" height="52" rx="2"/>
    </g>
    <g fill="#8e1b2c" opacity=".88">
      <path d="M326 82 c-6-8-16-2-10 6 l10 10 l10-10 c6-8-4-14-10-6z"/>
      <path d="M314 160 l12-26 l12 26 z"/>
      <circle cx="326" cy="207" r="11"/>
    </g>
    <g font-family="'Oswald', 'Arial Narrow', sans-serif" font-weight="600" font-size="7" letter-spacing="1" fill="#121212" text-anchor="middle">
      <text x="326" y="113">MOTIVE</text><text x="326" y="173">TWIST</text><text x="326" y="233">ACTION</text>
    </g>
  </g>
</svg>`;
}
