/** Code-drawn stationery for Secret Yes: wax seals, envelopes and the start-screen hero (static SVG, drawn once). */

export type SealGlyph = 'heart' | 'talk' | 'check' | 'plain';

const GLYPH: Record<SealGlyph, string> = {
  heart: '<path class="sy-seal-glyph" d="M20 27.5c-.6-.5-7.5-5-7.5-9.6 0-2.4 1.8-4.2 4-4.2 1.5 0 2.8.8 3.5 2 .7-1.2 2-2 3.5-2 2.2 0 4 1.8 4 4.2 0 4.6-6.9 9.1-7.5 9.6z"/>',
  talk: '<g class="sy-seal-glyph"><circle cx="14.5" cy="20" r="1.9"/><circle cx="20" cy="20" r="1.9"/><circle cx="25.5" cy="20" r="1.9"/></g>',
  check: '<path class="sy-seal-glyph sy-seal-stroke" d="M13.5 20.5l4.2 4.2 8.6-9.2" fill="none"/>',
  plain: '<circle class="sy-seal-glyph" cx="20" cy="20" r="3"/>',
};

/** Scalloped wax disc: a ring of small bumps round a core, an inner pressed ring and a glyph. viewBox 0 0 40 40. */
function sealBody(): string {
  let bumps = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.2;
    const r = 15 + (i % 3 === 0 ? 1.2 : i % 3 === 1 ? 0.2 : 0.8);
    bumps += `<circle cx="${(20 + Math.cos(a) * r).toFixed(1)}" cy="${(20 + Math.sin(a) * r).toFixed(1)}" r="${i % 2 ? 4.2 : 3.6}"/>`;
  }
  return `<g class="sy-seal-wax">${bumps}<circle cx="20" cy="20" r="16"/></g><circle class="sy-seal-ring" cx="20" cy="20" r="11.5"/>`;
}

/** A wax seal as an SVG string. `tone`: 'wax' (red), 'gold' or 'ink'. Decorative: always pair it with words. */
export function sealSvg(glyph: SealGlyph, tone: 'wax' | 'gold' | 'ink' = 'wax', cls = ''): string {
  return `<svg class="sy-seal ${tone} ${cls}" viewBox="0 0 40 40" aria-hidden="true" focusable="false">${sealBody()}${GLYPH[glyph]}</svg>`;
}

export function sealEl(glyph: SealGlyph, tone: 'wax' | 'gold' | 'ink' = 'wax', cls = ''): HTMLElement {
  const span = document.createElement('span');
  span.className = `sy-seal-wrap ${cls}`.trim();
  span.innerHTML = sealSvg(glyph, tone);
  return span;
}

/** A closed envelope with a wax seal on the flap. viewBox 0 0 120 80. */
export function envelopeSvg(cls = '', glyph: SealGlyph = 'heart', tone: 'wax' | 'gold' | 'ink' = 'wax'): string {
  return `<svg class="sy-envelope ${cls}" viewBox="0 0 120 80" aria-hidden="true" focusable="false">
    <rect class="sy-envelope-body" x="2" y="2" width="116" height="76" rx="6"/>
    <path class="sy-envelope-fold" d="M4 76 L52 40 M116 76 L68 40"/>
    <path class="sy-envelope-flap" d="M3 4 L60 46 L117 4"/>
    <g transform="translate(44 30) scale(.8)"><g class="sy-seal ${tone}">${sealBody()}${GLYPH[glyph]}</g></g>
  </svg>`;
}

export function envelopeEl(cls = '', glyph: SealGlyph = 'heart', tone: 'wax' | 'gold' | 'ink' = 'wax'): HTMLElement {
  const span = document.createElement('span');
  span.className = `sy-envelope-wrap ${cls}`.trim();
  span.innerHTML = envelopeSvg('', glyph, tone);
  return span;
}

/** Start-screen art: cream paper, an open envelope with a note sliding out, and the three piles it will be sorted to. */
export function renderHero(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'sy-hero';
  el.innerHTML = `<svg viewBox="0 0 360 214" width="100%" role="img" aria-label="An opened envelope with a wax seal and a note sliding out, above three small piles marked No, Maybe and Yes">
    <rect width="360" height="214" rx="18" class="sy-hero-paper"/>
    <path d="M0 52h360M0 84h360M0 116h360M0 148h360M0 180h360" class="sy-hero-rule"/>
    <text x="22" y="48" class="sy-hero-title">Secret <tspan class="sy-hero-yes">Yes</tspan></text>
    <text x="23" y="70" class="sy-hero-sub">SEALED NOTES FOR TWO</text>
    <g transform="translate(192 32) scale(.8) rotate(-4)">
      <rect x="0" y="40" width="150" height="96" rx="7" class="sy-hero-env"/>
      <path d="M2 42 L75 -10 L148 42" class="sy-hero-flap"/>
      <g class="sy-hero-peek"><g transform="translate(14 -8) rotate(3)">
        <rect width="122" height="92" rx="4" class="sy-hero-note"/>
        <path d="M14 22h70M14 36h94M14 50h82M14 64h56" class="sy-hero-ink"/>
      </g></g>
      <rect x="0" y="66" width="150" height="70" rx="7" class="sy-hero-pocket"/>
      <path d="M3 134 L64 92 M147 134 L86 92" class="sy-hero-fold"/>
      <g transform="translate(57 76)">${sealSvg('heart', 'wax').replace('<svg', '<svg width="36" height="36"')}</g>
    </g>
    <g class="sy-hero-piles" transform="translate(22 160)">
      <g><rect x="0" y="6" width="74" height="30" rx="6" class="sy-hero-pile no"/><rect x="4" y="0" width="74" height="30" rx="6" class="sy-hero-pile no top"/><text x="41" y="20" class="sy-hero-lbl">No</text></g>
      <g transform="translate(108 0)"><rect x="0" y="6" width="74" height="30" rx="6" class="sy-hero-pile maybe"/><rect x="4" y="0" width="74" height="30" rx="6" class="sy-hero-pile maybe top"/><text x="41" y="20" class="sy-hero-lbl">Maybe</text></g>
      <g transform="translate(216 0)"><rect x="0" y="6" width="74" height="30" rx="6" class="sy-hero-pile yes"/><rect x="4" y="0" width="74" height="30" rx="6" class="sy-hero-pile yes top"/><text x="41" y="20" class="sy-hero-lbl light">Yes</text></g>
    </g>
  </svg>`;
  return el;
}
