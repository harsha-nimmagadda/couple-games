import type { Rng } from '../games/types';
import { canGive, canReceive, feelOf, hasAccess, isDirTag, prefOf, type AccessFlag, type Zone, type Body, type CoupleSetup, type DirTag, type Heat, type LimitTag, type Partner, type Pronoun, type PropTag, type Words } from './setup';

export interface Card {
  id: string;
  heat: Heat;
  text: string;
  tags?: LimitTag[];
  props?: PropTag[];
  where?: 'together' | 'apart';
  body?: { a?: Body; b?: Body };
  secs?: number;
  /**
   * Who gives and who receives each directional act in `tags` (oral, anal, toys, restraint, spanking, dominance,
   * dirty-talk). 'ab' = the actor does it to the partner (the default when omitted), 'ba' = the partner does it to the
   * actor, 'mutual' = both give and receive at once (e.g. 69), 'talk' = only talking or asking about it.
   */
  dir?: Partial<Record<DirTag, Dir>>;
  /**
   * What each role physically needs: a = the actor, b = the partner. Mobility needs (kneel, stand, straddle, carry,
   * move, roll) are hidden for a partner with 'mobility'; 'hands' for 'hands'; 'long' (sustained effort, holds) for
   * 'stamina'; 'penetration' if either partner has 'noPenetration'. 'feel-lower' (that role's pleasure relies on
   * feeling below the waist) is not hidden but drawn less often for a partner with 'sensation'.
   */
  needs?: { a?: Need[]; b?: Need[] };
  /** Written for a partner with this access need: only shown when that partner has it (e.g. wheelchair-specific). */
  forAccess?: { a?: AccessFlag; b?: AccessFlag };
}

export type Need = 'kneel' | 'stand' | 'straddle' | 'carry' | 'move' | 'roll' | 'hands' | 'long' | 'feel-lower' | 'penetration';
export const NEEDS: readonly Need[] = ['kneel', 'stand', 'straddle', 'carry', 'move', 'roll', 'hands', 'long', 'feel-lower', 'penetration'];
/** 'roll' = rolling over, turning onto the front, lying face-down, or quick position changes in bed. */
const MOBILITY_NEEDS: readonly Need[] = ['kneel', 'stand', 'straddle', 'carry', 'move', 'roll'];

function roleCan(p: Partner, needs: readonly Need[] | undefined, other: Partner): boolean {
  if (!needs) return true;
  for (const n of needs) {
    if (hasAccess(p, 'mobility') && MOBILITY_NEEDS.includes(n)) return false;
    if (n === 'hands' && hasAccess(p, 'hands')) return false;
    if (n === 'long' && hasAccess(p, 'stamina')) return false;
    if (n === 'penetration' && (hasAccess(p, 'noPenetration') || hasAccess(other, 'noPenetration'))) return false;
  }
  return true;
}

/** Anything with optional text, needs and access marks (cards, dice faces, desires). */
export type AccessItem = Pick<Card, 'needs' | 'forAccess'> & { text?: string; steps?: readonly string[]; touch?: { a?: Zone[]; b?: Zone[] } };

const ZONE_WORDS: [RegExp, Zone][] = [
  [/^(lips?|mouth|face|cheek|jaw|chin|eyelids?|forehead|nose)$/, 'face'],
  [/^(neck|ears?|earlobes?|nape|throat|collarbones?)$/, 'neck'],
  [/^(chest|nipples?|breasts?|tits|pecs)$/, 'chest'],
  [/^(arms?|wrists?|shoulders?|elbows?|forearms?)$/, 'arms'],
  [/^(hands?|fingers?|fingertips|palms?)$/, 'hands'],
  [/^(stomach|belly|navel|abs|waist|tummy)$/, 'belly'],
  [/^(back|spine|shoulder-blades)$/, 'back'],
  [/^(bum|butt|ass|backside|buttocks)$/, 'bum'],
  [/^(thighs?|hips?|hipbones?|groin)$/, 'thighs'],
  [/^(legs?|knees?|calves|calf|ankles?|shins?)$/, 'legs'],
  [/^(feet|foot|toes|soles|arches)$/, 'feet'],
];
const TOUCH_CACHE = new WeakMap<object, { a: Set<Zone>; b: Set<Zone> }>();

/**
 * Body areas where each role is touched or pleasured by this item: explicit `touch`, 'feel-lower' needs (genitals),
 * anatomy tokens ({b:genitals}, {b:clit}, {b:chest}) and body-part words right after "{b:their}" / "{b}'s".
 */
export function touchedZones(c: AccessItem): { a: Set<Zone>; b: Set<Zone> } {
  const hit = TOUCH_CACHE.get(c);
  if (hit) return hit;
  const out = { a: new Set<Zone>(c.touch?.a ?? []), b: new Set<Zone>(c.touch?.b ?? []) };
  for (const r of ['a', 'b'] as const) if (c.needs?.[r]?.includes('feel-lower')) out[r].add('genitals');
  const text = [c.text ?? '', ...(c.steps ?? [])].join(' ');
  for (const m of text.matchAll(/\{([ab]):(genitals|clit|chest)\}/g)) out[m[1] as 'a' | 'b'].add(m[2] === 'chest' ? 'chest' : 'genitals');
  for (const m of text.matchAll(/\{([ab])(?::their)?\}(?:['’]s)?((?:\s+(?:bare|inner|outer|lower|upper|soft|sensitive|warm|left|right|own|whole|tender))*)\s+([a-z-]+)/gi)) {
    const w = m[3]!.toLowerCase();
    if (/between\s*$/i.test(text.slice(Math.max(0, m.index! - 9), m.index))) continue; // "between {b:their} legs" = genitals
    if (/inner/i.test(m[2] ?? '') && /^thighs?$/.test(w)) { out[m[1] as 'a' | 'b'].add('thighs'); continue; }
    for (const [re, z] of ZONE_WORDS) if (re.test(w)) { out[m[1] as 'a' | 'b'].add(z); break; }
  }
  for (const m of text.matchAll(/between \{([ab]):their\} (?:legs|thighs)/g)) out[m[1] as 'a' | 'b'].add('genitals');
  TOUCH_CACHE.set(c, out);
  return out;
}

/** True when both partners can physically do their part of the card, and access-specific cards match. */
export function accessAllowed(c: AccessItem, couple: CoupleSetup, actor: 0 | 1): boolean {
  const a = couple.partners[actor];
  const b = couple.partners[actor === 0 ? 1 : 0];
  if (c.forAccess?.a && !hasAccess(a, c.forAccess.a)) return false;
  if (c.forAccess?.b && !hasAccess(b, c.forAccess.b)) return false;
  if (!roleCan(a, c.needs?.a, b) || !roleCan(b, c.needs?.b, a)) return false;
  // Body map: never centre a card on an area the touched partner has no feeling in.
  if (a.feel || b.feel) {
    const z = touchedZones(c);
    for (const zone of z.a) if (feelOf(a, zone) === 'none') return false;
    for (const zone of z.b) if (feelOf(b, zone) === 'none') return false;
  }
  return true;
}

/** Relative draw weight: cards whose pleasure relies on lower-body feeling for a partner with reduced sensation come up less. */
export function accessWeight(c: AccessItem, couple: CoupleSetup, actor: 0 | 1): number {
  const a = couple.partners[actor];
  const b = couple.partners[actor === 0 ? 1 : 0];
  let w = 1;
  if (a.feel || b.feel) {
    // Reduced feeling in an area the card centres on: draw it less often.
    const z = touchedZones(c);
    if ([...z.a].some((zone) => feelOf(a, zone) === 'reduced')) w *= 0.3;
    if ([...z.b].some((zone) => feelOf(b, zone) === 'reduced')) w *= 0.3;
  }
  if (c.forAccess) w *= 2; // written for you: show it a bit more
  return w;
}

/** Timer length for a card: capped at 45 s (and shortened) when either partner has low stamina / chronic pain. */
export function cardSecs(secs: number, couple: CoupleSetup): number {
  if (!couple.partners.some((p) => hasAccess(p, 'stamina'))) return secs;
  return Math.max(10, Math.min(45, Math.round((secs * 0.6) / 5) * 5));
}

export type Dir = 'ab' | 'ba' | 'mutual' | 'talk';

/** May `a` (actor) and `b` do directional act `t` in direction `d`, given each partner's give/receive comfort? */
export function dirAllowed(t: DirTag, d: Dir, a: Partner, b: Partner): boolean {
  const pa = prefOf(a, t);
  const pb = prefOf(b, t);
  switch (d) {
    case 'ab':
      return canGive(pa) && canReceive(pb);
    case 'ba':
      return canGive(pb) && canReceive(pa);
    case 'mutual':
      return pa === 'both' && pb === 'both';
    case 'talk':
      return pa !== 'none' && pb !== 'none';
  }
}

/** True when a card's tags are fine for this couple: shared hard limits plus each directional act's give/receive. */
export function tagsAllowed(tags: readonly LimitTag[] | undefined, dir: Card['dir'], couple: CoupleSetup, actor: 0 | 1): boolean {
  if (!tags) return true;
  const a = couple.partners[actor];
  const b = couple.partners[actor === 0 ? 1 : 0];
  for (const t of tags) {
    if (couple.limits.includes(t)) return false; // a shared limit (or a legacy one on a directional act) = neither of us
    if (isDirTag(t)) {
      if (!dirAllowed(t, dir?.[t] ?? 'ab', a, b)) return false;
    }
  }
  return true;
}

export const TOKENS = [
  'a',
  'b',
  'a:they',
  'a:them',
  'a:their',
  'a:theirs',
  'a:themself',
  'b:they',
  'b:them',
  'b:their',
  'b:theirs',
  'b:themself',
  'a:genitals',
  'a:chest',
  'a:clit',
  'b:genitals',
  'b:chest',
  'b:clit',
] as const;

export type TemplateToken = (typeof TOKENS)[number];

const PRONOUN_FORMS: Record<Pronoun, { they: string; them: string; their: string; theirs: string; themself: string }> = {
  he: { they: 'he', them: 'him', their: 'his', theirs: 'his', themself: 'himself' },
  she: { they: 'she', them: 'her', their: 'her', theirs: 'hers', themself: 'herself' },
  they: { they: 'they', them: 'them', their: 'their', theirs: 'theirs', themself: 'themself' },
};

function bodyWord(body: Body, kind: 'genitals' | 'chest' | 'clit', words: Words): string {
  if (kind === 'clit') return 'clit';
  if (kind === 'chest') {
    if (body === 'penis') return 'chest';
    return words === 'dirty' ? 'tits' : 'breasts';
  }
  // genitals
  if (body === 'penis') return words === 'dirty' ? 'cock' : 'penis';
  return words === 'dirty' ? 'pussy' : 'vulva';
}

function resolveToken(token: string, a: Partner, b: Partner, words: Words): string | null {
  if (token === 'a') return a.name;
  if (token === 'b') return b.name;
  const idx = token.indexOf(':');
  if (idx <= 0) return null;
  const who = token.slice(0, idx);
  const key = token.slice(idx + 1);
  const p = who === 'a' ? a : who === 'b' ? b : null;
  if (!p) return null;
  if (key === 'they' || key === 'them' || key === 'their' || key === 'theirs' || key === 'themself') {
    return PRONOUN_FORMS[p.pronoun][key];
  }
  if (key === 'genitals' || key === 'chest' || key === 'clit') {
    return bodyWord(p.body, key, words);
  }
  return null;
}

const AGREE_RE = /\{([ab]):they\}(\s+)((?:(?:also|always|never|just|probably|rarely|really|simply|next|still|only|both|all|truly|usually|often|ever)\s+)*)([A-Za-z]+)/g;
const IRREGULAR: Record<string, string> = { are: 'is', were: 'was', have: 'has', do: 'does', go: 'goes', aren: 'isn', weren: 'wasn', don: 'doesn', haven: 'hasn' };
/** Words after "they" that stay as they are for he/she: modals, past tense, non-verbs. */
const KEEP = new Set(
  'did had can cannot could would will may might must should shall came wore went got felt took made said saw knew thought was or and to so too re'.split(' '),
);

/** "want" -> "wants", "are" -> "is", "touch" -> "touches", "carry" -> "carries"; past tense / modals unchanged. */
export function singularVerb(w: string): string {
  const l = w.toLowerCase();
  if (IRREGULAR[l]) return IRREGULAR[l]!;
  if (KEEP.has(l) || l.endsWith('ed') || (l.endsWith('s') && !l.endsWith('ss'))) return w;
  if (/(ss|sh|ch|x|z|o)$/.test(l)) return w + 'es';
  if (/[^aeiou]y$/.test(l)) return w.slice(0, -1) + 'ies';
  return w + 's';
}

/**
 * Fill template tokens in `text` for `actor` (0 or 1 = "a", other = "b").
 * Unknown tokens are left untouched.
 */
export function fill(text: string, couple: CoupleSetup, actor: 0 | 1): string {
  const a = couple.partners[actor];
  const b = couple.partners[actor === 0 ? 1 : 0];
  // Cards are written for "they" ("{b:they} want"); he/she need the singular verb ("he wants").
  text = text.replace(AGREE_RE, (raw, who: string, sp: string, adverbs: string, verb: string) => {
    const p = who === 'a' ? a : b;
    if (p.pronoun === 'they') return raw;
    return `{${who}:they}${sp}${adverbs}${singularVerb(verb)}`;
  });
  return text.replace(/\{([a-z:]+)\}/gi, (raw, tok: string) => {
    const val = resolveToken(tok, a, b, couple.words);
    return val ?? raw;
  });
}

export interface EligibleOpts {
  heat?: Heat;
  minHeat?: Heat;
}

/** Filter cards by max/min heat, hard limits, available props, together/apart mode, and partner bodies. */
export function eligible<T extends Card>(cards: readonly T[], couple: CoupleSetup, actor: 0 | 1, opts?: EligibleOpts): T[] {
  const maxHeat = opts?.heat !== undefined ? Math.min(couple.heat, opts.heat) : couple.heat;
  const minHeat = opts?.minHeat ?? 1;
  const aBody = couple.partners[actor].body;
  const bBody = couple.partners[actor === 0 ? 1 : 0].body;
  const props = new Set(couple.props);

  return cards.filter((c) => {
    if (c.heat < minHeat || c.heat > maxHeat) return false;
    if (!tagsAllowed(c.tags, c.dir, couple, actor)) return false;
    if (!accessAllowed(c, couple, actor)) return false;
    if (c.props?.some((p) => !props.has(p))) return false;
    if (couple.apart) {
      if (c.where === 'together') return false;
    } else {
      if (c.where === 'apart') return false;
    }
    if (c.body?.a && c.body.a !== aBody) return false;
    if (c.body?.b && c.body.b !== bBody) return false;
    return true;
  });
}

/** Deterministically pick one card from `pool` whose id is not in `avoidIds`. */
export function pickCard<T extends Card>(
  rng: Rng,
  pool: readonly T[],
  avoidIds: ReadonlySet<string> | readonly string[] = [],
  weighting?: { couple: CoupleSetup; actor: 0 | 1 },
): T | undefined {
  const avoid = avoidIds instanceof Set ? avoidIds : new Set(avoidIds);
  const avail = pool.filter((c) => !avoid.has(c.id));
  if (avail.length === 0) return undefined;
  if (!weighting) return avail[rng.int(avail.length)];
  const ws = avail.map((c) => accessWeight(c, weighting.couple, weighting.actor));
  const total = ws.reduce((x, y) => x + y, 0);
  let r = rng.next() * total;
  for (let i = 0; i < avail.length; i++) {
    r -= ws[i]!;
    if (r < 0) return avail[i];
  }
  return avail[avail.length - 1];
}
