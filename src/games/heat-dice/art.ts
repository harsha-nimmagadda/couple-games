/** Ember Dice art: face icons, die elements and the start-screen hero. All code-drawn (inline SVG), original. */
import { fill } from '../../couple/content';
import type { CoupleSetup, Heat } from '../../couple/setup';
import { h } from '../../ui/dom';
import type { ActionFace, TimeFace, WhereFace, WhereZone } from './dice';

export type IconName =
  | 'lips'
  | 'hand'
  | 'speech'
  | 'bolt'
  | 'drop'
  | 'snow'
  | 'flame'
  | 'camera'
  | 'breath'
  | 'face'
  | 'shoulders'
  | 'torso'
  | 'hips'
  | 'heart'
  | 'foot'
  | 'hourglass'
  | 'star';

/** 24x24 glyphs, drawn with currentColor (strokes unless noted). */
const ICONS: Record<IconName, string> = {
  lips: '<path d="M2.5 12c2.2-3.6 5-5.2 6.6-4.4.9.4 1.7.9 2.9.9s2-.5 2.9-.9c1.6-.8 4.4.8 6.6 4.4-2.6 3.6-5.6 5.4-9.5 5.4S5.1 15.6 2.5 12Z" fill="currentColor"/><path d="M3.5 12c3 .9 5.8 1.3 8.5 1.3s5.5-.4 8.5-1.3" stroke="#2a0e04" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
  hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-6.5a1.5 1.5 0 0 1 3 0V11m0-5a1.5 1.5 0 0 1 3 0v7.5c0 4.2-2.6 7-6.4 7-2.6 0-4.2-1.3-5.6-3.4L3.3 13.6a1.5 1.5 0 0 1 2.5-1.6L8 14.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
  speech: '<path d="M4 5.5h16a1.5 1.5 0 0 1 1.5 1.5v8.5a1.5 1.5 0 0 1-1.5 1.5h-9l-4.5 3.5V17H4a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 4 5.5Z" fill="currentColor"/><circle cx="8" cy="11.3" r="1.3" fill="#2a0e04"/><circle cx="12" cy="11.3" r="1.3" fill="#2a0e04"/><circle cx="16" cy="11.3" r="1.3" fill="#2a0e04"/>',
  bolt: '<path d="M13.5 2 5 13.5h6L9.5 22 19 9.5h-6.2L13.5 2Z" fill="currentColor"/>',
  drop: '<path d="M12 2.5c3.8 4.8 6.5 8.4 6.5 11.7a6.5 6.5 0 0 1-13 0c0-3.3 2.7-6.9 6.5-11.7Z" fill="currentColor"/><path d="M9 14.5a3 3 0 0 0 3 3" stroke="#2a0e04" stroke-width="1.5" fill="none" stroke-linecap="round"/>',
  snow: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M9.5 3.8 12 6.3l2.5-2.5M9.5 20.2l2.5-2.5 2.5 2.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
  flame: '<path d="M12.5 2c.6 3.4 4.1 5.2 5.2 8.8 1.3 4.4-1.6 9.7-5.9 9.7-3.8 0-6.6-2.8-6.3-6.6.2-2.6 1.8-4.3 3-5.4.1 1.7.8 2.9 2 3.6-.4-3.6.6-7 2-10.1Z" fill="currentColor"/><path d="M12 20c-1.9 0-3-1.3-2.8-3 .1-1.2.9-2 1.6-2.6.2 1 .8 1.6 1.6 1.9.8-1 1.2-2.1 1.1-3.3 1.3 1.2 2 2.5 1.8 4-.2 1.7-1.5 3-3.3 3Z" fill="#2a0e04" opacity=".45"/>',
  camera: '<rect x="2.5" y="6.5" width="13" height="11" rx="2.2" fill="currentColor"/><path d="m15.5 10.5 6-3.3v9.6l-6-3.3Z" fill="currentColor"/><circle cx="7" cy="10" r="1.4" fill="#2a0e04"/>',
  breath: '<path d="M3 9h11a3 3 0 1 0-3-3M3 13.5h15a3 3 0 1 1-3 3M3 18h6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
  face: '<circle cx="12" cy="12" r="9" fill="currentColor"/><circle cx="9" cy="10.5" r="1.2" fill="#2a0e04"/><circle cx="15" cy="10.5" r="1.2" fill="#2a0e04"/><path d="M8.8 14.6c1.8 1.6 4.6 1.6 6.4 0" stroke="#2a0e04" stroke-width="1.5" fill="none" stroke-linecap="round"/>',
  shoulders: '<circle cx="12" cy="7" r="3.6" fill="currentColor"/><path d="M3 20.5c.4-5 4-8 9-8s8.6 3 9 8Z" fill="currentColor"/>',
  torso: '<path d="M6 3.5c1.8 1.4 3.8 2 6 2s4.2-.6 6-2c.7 3.8-.6 6.7-1.6 8.4 1.4 2.4 1.9 5.2 1.4 8.6H6.2c-.5-3.4 0-6.2 1.4-8.6C6.6 10.2 5.3 7.3 6 3.5Z" fill="currentColor"/><path d="M12 13.5v1.4" stroke="#2a0e04" stroke-width="1.6" stroke-linecap="round"/>',
  hips: '<path d="M7 3c.8 3.2.2 5.5-1.3 7.6C3.8 13.3 4 17.5 6.2 21h11.6c2.2-3.5 2.4-7.7.5-10.4C16.8 8.5 16.2 6.2 17 3Z" fill="currentColor"/><path d="M8.5 15.5c1.4 1 2.4 1.6 3.5 1.6s2.1-.6 3.5-1.6" stroke="#2a0e04" stroke-width="1.5" fill="none" stroke-linecap="round"/>',
  heart: '<path d="M12 20.5C6.5 16.8 3 13.4 3 9.3 3 6.6 5.1 4.5 7.7 4.5c1.8 0 3.3.9 4.3 2.4 1-1.5 2.5-2.4 4.3-2.4 2.6 0 4.7 2.1 4.7 4.8 0 4.1-3.5 7.5-9 11.2Z" fill="currentColor"/>',
  foot: '<path d="M8.5 21c-2.6 0-3.9-2.3-3.6-5 .3-2.7 1.6-4.6 1.4-7-.2-2.7 1.4-4.2 3.4-4.2s3.2 1.8 3 4.5c-.2 2.6-1.2 4.4-.6 7 .6 2.6-.8 4.7-3.6 4.7Z" fill="currentColor"/><circle cx="15.2" cy="5" r="1.6" fill="currentColor"/><circle cx="17.6" cy="7.6" r="1.4" fill="currentColor"/><circle cx="18.8" cy="10.8" r="1.2" fill="currentColor"/>',
  hourglass: '<path d="M6 2.5h12M6 21.5h12M7 2.5c0 5 5 6.4 5 9.5s-5 4.5-5 9.5M17 2.5c0 5-5 6.4-5 9.5s5 4.5 5 9.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M8.8 19.8c.6-2 2-3 3.2-3.6 1.2.6 2.6 1.6 3.2 3.6Z" fill="currentColor"/>',
  star: '<path d="m12 2.5 2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.7 6.2 20l1.4-6.4-4.9-4.4 6.5-.7Z" fill="currentColor"/>',
};

export function iconSvg(name: IconName, cls = 'hd-ico'): SVGSVGElement {
  const tpl = document.createElement('template');
  tpl.innerHTML = `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
  return tpl.content.firstChild as SVGSVGElement;
}

const ZONE_ICON: Record<WhereZone, IconName> = {
  face: 'face',
  upper: 'shoulders',
  hands: 'hand',
  torso: 'torso',
  lower: 'hips',
  intimate: 'heart',
  feet: 'foot',
};

/** A picture for an action face, read from what the action is (talk, mouth, toy, temperature, oil...). */
export function actionIcon(f: ActionFace): IconName {
  const l = f.label.toLowerCase();
  const tags = f.tags ?? [];
  const props = f.props ?? [];
  if (/cam\b|on cam|video/.test(l)) return 'camera';
  if (tags.includes('dirty-talk') || /whisper|say |say$|talk|tell|narrate|praise|name it|order|describe|voice|sigh|word/.test(l)) return 'speech';
  if (tags.includes('toys') || props.includes('vibrator')) return 'bolt';
  if (props.includes('ice') || tags.includes('temperature') || /ice|cool|warm and cool/.test(l)) return 'snow';
  if (props.includes('oil') || /oil|rub|massage|knead/.test(l)) return 'drop';
  if (/breath|blow|breathe/.test(l)) return 'breath';
  if (f.mouth || /kiss|lick|suck|nibble|nuzzle|tongue|oral|mouth|bite/.test(l)) return 'lips';
  if (/hand|stroke|trace|touch|squeeze|spank|finger|nail|tickle|palm|grip|press/.test(l)) return 'hand';
  return 'flame';
}

export const whereIcon = (f: WhereFace): IconName => ZONE_ICON[f.zone] ?? 'heart';

export type DieKind = 'action' | 'where' | 'time';
export const DIE_TAG: Record<DieKind, string> = { action: 'Do', where: 'Where', time: 'Time' };

export interface DieFace {
  icon: IconName;
  word: string;
  heat: Heat;
}

export function faceOfAction(f: ActionFace, couple: CoupleSetup, actor: 0 | 1): DieFace {
  return { icon: actionIcon(f), word: fill(f.label, couple, actor), heat: f.heat };
}
export function faceOfWhere(f: WhereFace, couple: CoupleSetup, actor: 0 | 1): DieFace {
  return { icon: whereIcon(f), word: fill(f.label, couple, actor), heat: f.heat };
}
export function faceOfTime(f: TimeFace, secs: number): DieFace {
  return { icon: 'hourglass', word: `${secs}s`, heat: f.heat };
}

/** A small static die (results tray, hero): icon over a word, heat class for its glow. */
export function miniDie(face: DieFace, kind: DieKind): HTMLElement {
  return h(
    'span',
    { class: `hd-mini hd-h${face.heat}`, attrs: { 'data-kind': kind, title: `${DIE_TAG[kind]}: ${face.word}` } },
    iconSvg(face.icon),
    h('span', { class: 'hd-mini-word', text: face.word }),
  );
}

/** Start-screen hero: three ember dice on a smoky table, the brass ring behind them. Scales to any width. */
export function renderHero(): HTMLElement {
  const die = (x: number, y: number, rot: number, word: string, icon: IconName, glow: string) => `
    <g transform="translate(${x} ${y}) rotate(${rot} 46 46)">
      <rect x="0" y="8" width="92" height="92" rx="20" fill="#5a1d07"/>
      <rect width="92" height="92" rx="20" fill="url(#hdh-die)"/>
      <rect x="6" y="5" width="80" height="36" rx="15" fill="#fff" fill-opacity=".2"/>
      <rect width="92" height="92" rx="20" fill="none" stroke="${glow}" stroke-opacity=".9" stroke-width="2.5"/>
      <g transform="translate(32 14) scale(1.15)" color="#2a0e04">${ICONS[icon]}</g>
      <text x="46" y="78" text-anchor="middle" font-family="'Bebas Neue', Impact, sans-serif" font-size="25" letter-spacing="1" fill="#2a0e04">${word}</text>
    </g>`;
  const pegs = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180;
    return `<circle cx="${(200 + 132 * Math.cos(a)).toFixed(1)}" cy="${(150 + 66 * Math.sin(a)).toFixed(1)}" r="3.4" fill="#e2b45c"/>`;
  }).join('');
  const tpl = document.createElement('template');
  tpl.innerHTML = `<svg class="hd-hero-svg" viewBox="0 0 400 250" role="img" aria-label="Heat Dice: three glowing ember dice reading Kiss, Neck, 30 seconds">
    <defs>
      <radialGradient id="hdh-bg" cx="50%" cy="62%" r="72%"><stop offset="0" stop-color="#3a2318"/><stop offset=".55" stop-color="#1b110c"/><stop offset="1" stop-color="#0f0a08"/></radialGradient>
      <radialGradient id="hdh-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff6a2b" stop-opacity=".6"/><stop offset="1" stop-color="#ff6a2b" stop-opacity="0"/></radialGradient>
      <linearGradient id="hdh-die" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc56b"/><stop offset=".55" stop-color="#ff8a3a"/><stop offset="1" stop-color="#d9481c"/></linearGradient>
    </defs>
    <rect width="400" height="250" fill="url(#hdh-bg)"/>
    <ellipse cx="200" cy="150" rx="132" ry="66" fill="none" stroke="#c8963c" stroke-opacity=".55" stroke-width="5"/>
    ${pegs}
    <ellipse cx="200" cy="160" rx="180" ry="72" fill="url(#hdh-glow)"/>
    <text x="200" y="46" text-anchor="middle" font-family="'Bebas Neue', Impact, sans-serif" font-size="44" letter-spacing="5" fill="#ffb347">HEAT DICE</text>
    ${die(44, 104, -9, 'KISS', 'lips', '#ffd28a')}
    ${die(154, 92, 3, 'NECK', 'shoulders', '#ffe0a8')}
    ${die(264, 106, 10, '30S', 'hourglass', '#ffd28a')}
  </svg>`;
  return h('div', { class: 'hd-hero' }, tpl.content.firstChild as SVGSVGElement);
}
