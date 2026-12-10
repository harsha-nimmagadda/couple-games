import { bool, clampInt, cleanText, isObj, pick } from '../games/util';
import { readStore, writeStore } from '../ui/storage';

export type Body = 'penis' | 'vulva';
export type Pronoun = 'he' | 'she' | 'they';
export type Heat = 1 | 2 | 3 | 4;
export type Words = 'tasteful' | 'dirty';

/** Acts with a giver and a receiver: each partner says whether they give, receive, both, or neither. */
export type DirTag = 'oral' | 'anal' | 'toys' | 'restraint' | 'spanking' | 'dominance' | 'dirty-talk';
export type Pref = 'both' | 'give' | 'receive' | 'none';
export const DIR_TAGS: readonly DirTag[] = ['oral', 'anal', 'toys', 'restraint', 'spanking', 'dominance', 'dirty-talk'];
export const PREFS: readonly Pref[] = ['both', 'give', 'receive', 'none'];
/** How each side of a directional act is worded in the Us screen. */
export const DIR_WORDS: Record<DirTag, { give: string; receive: string }> = {
  oral: { give: 'Give', receive: 'Receive' },
  anal: { give: 'Give', receive: 'Receive' },
  toys: { give: 'On partner', receive: 'On me' },
  restraint: { give: 'Hold / tie', receive: 'Be held' },
  spanking: { give: 'Spank', receive: 'Be spanked' },
  dominance: { give: 'Lead', receive: 'Follow' },
  'dirty-talk': { give: 'Say it', receive: 'Hear it' },
};

/** What a partner's body can do. All off by default; each one hides or softens cards that need it. */
export type AccessFlag = 'mobility' | 'sensation' | 'hands' | 'stamina' | 'noPenetration';
export const ACCESS_FLAGS: readonly AccessFlag[] = ['mobility', 'sensation', 'hands', 'stamina', 'noPenetration'];
export const ACCESS: readonly { id: AccessFlag; label: string; desc: string; emoji: string }[] = [
  { id: 'mobility', label: 'Limited lower-body mobility', desc: 'Wheelchair user or no kneeling, standing, straddling, walking or lifting', emoji: '♿' },
  { id: 'sensation', label: 'Reduced sensation below the waist', desc: 'Lean toward places that have feeling', emoji: '✋' },
  { id: 'hands', label: 'Limited hand or arm use', desc: 'No fiddly or grip-heavy tasks', emoji: '🤲' },
  { id: 'stamina', label: 'Low stamina or chronic pain', desc: 'Shorter timers, no long holds, gentle pace', emoji: '🌙' },
  { id: 'noPenetration', label: 'No penetration', desc: 'Not possible or not wanted', emoji: '🚫' },
];

/** Body areas a partner can mark on the body map. */
export type Zone = 'face' | 'neck' | 'chest' | 'arms' | 'hands' | 'belly' | 'back' | 'bum' | 'genitals' | 'thighs' | 'legs' | 'feet';
export type Feel = 'reduced' | 'none';
export const ZONES: readonly { id: Zone; label: string }[] = [
  { id: 'face', label: 'Lips & face' },
  { id: 'neck', label: 'Neck & ears' },
  { id: 'chest', label: 'Chest' },
  { id: 'arms', label: 'Arms & shoulders' },
  { id: 'hands', label: 'Hands' },
  { id: 'belly', label: 'Belly' },
  { id: 'back', label: 'Back' },
  { id: 'bum', label: 'Bum' },
  { id: 'genitals', label: 'Genitals' },
  { id: 'thighs', label: 'Hips & inner thighs' },
  { id: 'legs', label: 'Legs' },
  { id: 'feet', label: 'Feet' },
];
const ZONE_IDS = new Set<string>(ZONES.map((z) => z.id));
/** How much feeling a partner has in a zone (missing = full). */
export const feelOf = (p: Partner, z: Zone): Feel | 'full' => p.feel?.[z] ?? 'full';

export interface Partner {
  name: string;
  body: Body;
  pronoun: Pronoun;
  /** Give/receive comfort per directional act; a missing entry means 'both'. */
  prefs?: Partial<Record<DirTag, Pref>>;
  /** Physical access needs (omitted when none). */
  access?: AccessFlag[];
  /** Body map: areas with reduced or no feeling (omitted = full feeling everywhere). */
  feel?: Partial<Record<Zone, Feel>>;
}

export type LimitTag =
  | 'oral'
  | 'anal'
  | 'toys'
  | 'restraint'
  | 'spanking'
  | 'dominance'
  | 'roleplay'
  | 'dirty-talk'
  | 'photos'
  | 'outside-bedroom'
  | 'food'
  | 'temperature'
  | 'nudity'
  | 'climax';

export type PropTag =
  | 'blindfold'
  | 'ice'
  | 'oil'
  | 'feather'
  | 'vibrator'
  | 'restraints'
  | 'lingerie'
  | 'food'
  | 'candle'
  | 'music'
  | 'dice'
  | 'mirror';

export interface CoupleSetup {
  partners: [Partner, Partner];
  heat: Heat;
  words: Words;
  /** Shared hard no's for acts without a giver/receiver (photos, food, nudity...). Directional acts live in partner prefs. */
  limits: LimitTag[];
  props: PropTag[];
  apart: boolean;
  safeword: string;
}

export interface HeatMeta {
  heat: Heat;
  label: string;
  color: string;
  desc: string;
}

export const HEATS: Record<Heat, HeatMeta> = {
  1: { heat: 1, label: 'Sweet', color: '#f7a8c4', desc: 'Affection & compliments' },
  2: { heat: 2, label: 'Flirty', color: '#ff7aa2', desc: 'Kissing, teasing, light touch' },
  3: { heat: 3, label: 'Steamy', color: '#ff4d5e', desc: 'Undressing, sensual touch, foreplay' },
  4: { heat: 4, label: 'Explicit', color: '#c2185b', desc: 'Sex acts' },
};

export const HEAT_LEVELS: readonly Heat[] = [1, 2, 3, 4];

export interface TagMeta<T extends string> {
  id: T;
  label: string;
  desc: string;
  emoji: string;
}

export const LIMITS: readonly TagMeta<LimitTag>[] = [
  { id: 'oral', label: 'Oral', desc: 'Oral stimulation or kissing below the waist', emoji: '👅' },
  { id: 'anal', label: 'Anal', desc: 'Any anal touch or play', emoji: '🍑' },
  { id: 'toys', label: 'Toys', desc: 'Vibrators, dildos, or other toys', emoji: '✨' },
  { id: 'restraint', label: 'Restraint', desc: 'Holding hands down, ties, or cuffs', emoji: '🪢' },
  { id: 'spanking', label: 'Spanking', desc: 'Slapping, spanking, or impact play', emoji: '👋' },
  { id: 'dominance', label: 'Dominance', desc: 'Giving/taking orders or power play', emoji: '👑' },
  { id: 'roleplay', label: 'Roleplay', desc: 'Playing characters or scenarios', emoji: '🎭' },
  { id: 'dirty-talk', label: 'Dirty talk', desc: 'Explicit verbal descriptions or requests', emoji: '💬' },
  { id: 'photos', label: 'Photos / video', desc: 'Selfies, clips, or camera-based dares', emoji: '📸' },
  { id: 'outside-bedroom', label: 'Outside bedroom', desc: 'Living room, kitchen, shower, or outdoors', emoji: '🚪' },
  { id: 'food', label: 'Food', desc: 'Whipped cream, honey, chocolate, fruit', emoji: '🍓' },
  { id: 'temperature', label: 'Temperature', desc: 'Ice cubes, warm breath, or wax', emoji: '🧊' },
  { id: 'nudity', label: 'Full nudity', desc: 'Taking everything off', emoji: '🔥' },
  { id: 'climax', label: 'Climax', desc: 'Finishing / orgasm goals', emoji: '💫' },
];

export const PROPS: readonly TagMeta<PropTag>[] = [
  { id: 'blindfold', label: 'Blindfold', desc: 'Scarf, sleep mask, or tie', emoji: '🕶️' },
  { id: 'ice', label: 'Ice', desc: 'Ice cubes or cold drink', emoji: '🧊' },
  { id: 'oil', label: 'Massage oil', desc: 'Oil, lotion, or lube', emoji: '💧' },
  { id: 'feather', label: 'Feather / brush', desc: 'Soft brush, feather, or silk', emoji: '🪶' },
  { id: 'vibrator', label: 'Vibrator', desc: 'Bullet, wand, or app-controlled toy', emoji: '⚡' },
  { id: 'restraints', label: 'Soft ties', desc: 'Cuffs, silk ribbon, or belt', emoji: '🎀' },
  { id: 'lingerie', label: 'Lingerie', desc: 'Favourite underwear or outfit', emoji: '🖤' },
  { id: 'food', label: 'Treats', desc: 'Honey, chocolate, whipped cream, berries', emoji: '🍯' },
  { id: 'candle', label: 'Candle', desc: 'Scented or massage candle', emoji: '🕯️' },
  { id: 'music', label: 'Music', desc: 'Playlist or speaker nearby', emoji: '🎵' },
  { id: 'dice', label: 'Dice', desc: 'Physical dice or coin', emoji: '🎲' },
  { id: 'mirror', label: 'Mirror', desc: 'Wall or handheld mirror', emoji: '🪞' },
];

const LIMIT_SET = new Set<string>(LIMITS.map((l) => l.id));
const PROP_SET = new Set<string>(PROPS.map((p) => p.id));
const BODIES: readonly Body[] = ['penis', 'vulva'];
const PRONOUNS: readonly Pronoun[] = ['he', 'she', 'they'];
const WORDS_OPTS: readonly Words[] = ['tasteful', 'dirty'];

export const DEFAULT_COUPLE: CoupleSetup = {
  partners: [
    { name: 'Partner 1', body: 'penis', pronoun: 'he' },
    { name: 'Partner 2', body: 'vulva', pronoun: 'she' },
  ],
  heat: 2,
  words: 'tasteful',
  limits: [],
  props: [],
  apart: false,
  safeword: 'Red',
};

const STORAGE_KEY = 'ju.couple.v1';

const DIR_SET = new Set<string>(DIR_TAGS);
const ACCESS_SET = new Set<string>(ACCESS_FLAGS);
/** 'sensation' is true when the partner marked any area on the body map (or set the old switch). */
export const hasAccess = (p: Partner, f: AccessFlag): boolean =>
  !!p.access?.includes(f) || (f === 'sensation' && !!p.feel && Object.keys(p.feel).length > 0);
export const isDirTag = (t: string): t is DirTag => DIR_SET.has(t);

function parsePrefs(x: unknown, legacyNo: readonly string[]): Partial<Record<DirTag, Pref>> | undefined {
  const o = isObj(x) ? x : {};
  const out: Partial<Record<DirTag, Pref>> = {};
  for (const t of DIR_TAGS) {
    const v = legacyNo.includes(t) ? 'none' : pick(o[t], PREFS, 'both');
    if (v !== 'both') out[t] = v;
  }
  return Object.keys(out).length ? out : undefined;
}

function parsePartner(x: unknown, fallback: Partner, legacyNo: readonly string[]): Partner {
  const o = isObj(x) ? x : {};
  const p: Partner = {
    name: cleanText(o.name, 20) ?? fallback.name,
    body: pick(o.body, BODIES, fallback.body),
    pronoun: pick(o.pronoun, PRONOUNS, fallback.pronoun),
  };
  const prefs = parsePrefs(o.prefs, legacyNo);
  if (prefs) p.prefs = prefs;
  let access = dedupeTags<AccessFlag>(o.access, ACCESS_SET);
  const feel: Partial<Record<Zone, Feel>> = {};
  if (isObj(o.feel)) for (const [k, v] of Object.entries(o.feel)) if (ZONE_IDS.has(k) && (v === 'reduced' || v === 'none')) feel[k as Zone] = v;
  // The old single switch meant "reduced sensation below the waist": carry it over onto the body map.
  if (access.includes('sensation')) {
    access = access.filter((f) => f !== 'sensation');
    for (const z of ['genitals', 'bum', 'thighs', 'legs', 'feet'] as Zone[]) feel[z] ??= 'reduced';
  }
  if (access.length) p.access = access;
  if (Object.keys(feel).length) p.feel = feel;
  return p;
}

/** A partner's comfort with a directional act. */
export function prefOf(p: Partner, t: DirTag): Pref {
  return p.prefs?.[t] ?? 'both';
}
export const canGive = (p: Pref) => p === 'both' || p === 'give';
export const canReceive = (p: Pref) => p === 'both' || p === 'receive';

function dedupeTags<T extends string>(x: unknown, valid: Set<string>): T[] {
  if (!Array.isArray(x)) return [];
  const seen = new Set<T>();
  const out: T[] = [];
  for (const item of x) {
    if (typeof item === 'string' && valid.has(item) && !seen.has(item as T)) {
      seen.add(item as T);
      out.push(item as T);
    }
  }
  return out;
}

/** Validate and clamp untrusted couple setup data. Never throws. */
export function parseCouple(x: unknown): CoupleSetup {
  const o = isObj(x) ? x : {};
  const rawPartners = Array.isArray(o.partners) ? o.partners : [];
  // Older saves listed directional acts as shared limits: that meant "neither of us", so it becomes 'none' for both.
  const allLimits = dedupeTags<LimitTag>(o.limits, LIMIT_SET);
  const legacyNo = allLimits.filter((t) => isDirTag(t));
  return {
    partners: [
      parsePartner(rawPartners[0], DEFAULT_COUPLE.partners[0], legacyNo),
      parsePartner(rawPartners[1], DEFAULT_COUPLE.partners[1], legacyNo),
    ],
    heat: clampInt(o.heat, 1, 4, DEFAULT_COUPLE.heat) as Heat,
    words: pick(o.words, WORDS_OPTS, DEFAULT_COUPLE.words),
    limits: allLimits.filter((t) => !isDirTag(t)),
    props: dedupeTags<PropTag>(o.props, PROP_SET),
    apart: bool(o.apart, DEFAULT_COUPLE.apart),
    safeword: cleanText(o.safeword, 20) ?? DEFAULT_COUPLE.safeword,
  };
}

export function hasSavedCouple(): boolean {
  return readStore(STORAGE_KEY) !== null;
}

export function loadCouple(): CoupleSetup {
  try {
    const raw = readStore(STORAGE_KEY);
    if (!raw) return parseCouple(DEFAULT_COUPLE);
    return parseCouple(JSON.parse(raw));
  } catch {
    return parseCouple(DEFAULT_COUPLE);
  }
}

export function saveCouple(couple: CoupleSetup): void {
  writeStore(STORAGE_KEY, JSON.stringify(parseCouple(couple)));
}

/**
 * Merge host and guest setups for an online match:
 * seat 0 = host's partners[0], seat 1 = guest's partners[0] ("me" on each device),
 * heat = min of both, limits = union, props = union, words/safeword = host's, apart = lobby toggle.
 */
export function mergeOnline(host: CoupleSetup, guest: CoupleSetup, apart: boolean): CoupleSetup {
  const h = parseCouple(host);
  const g = parseCouple(guest);
  const limits = [...new Set([...h.limits, ...g.limits])];
  const props = [...new Set([...h.props, ...g.props])];
  return {
    // Each device brings its own "me", including that partner's give/receive comfort.
    partners: [{ ...h.partners[0] }, { ...g.partners[0] }],
    heat: Math.min(h.heat, g.heat) as Heat,
    words: h.words,
    limits,
    props,
    apart: !!apart,
    safeword: h.safeword,
  };
}

export function coupleSummary(c: CoupleSetup): string {
  const n = c.limits.length + c.partners.reduce((k, p) => k + Object.keys(p.prefs ?? {}).length, 0);
  const parts = [
    `Heat: ${HEATS[c.heat].label}`,
    `${n} limit${n === 1 ? '' : 's'}`,
    `${c.props.length} prop${c.props.length === 1 ? '' : 's'}`,
  ];
  if (c.apart) parts.push('apart');
  return parts.join(' · ');
}
