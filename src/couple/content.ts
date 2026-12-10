import type { Rng } from '../games/types';
import { canGive, canReceive, hasAccess, isDirTag, prefOf, type AccessFlag, type Body, type CoupleSetup, type DirTag, type Heat, type LimitTag, type Partner, type Pronoun, type PropTag, type Words } from './setup';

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

/** True when both partners can physically do their part of the card, and access-specific cards match. */
export function accessAllowed(c: Pick<Card, 'needs' | 'forAccess'>, couple: CoupleSetup, actor: 0 | 1): boolean {
  const a = couple.partners[actor];
  const b = couple.partners[actor === 0 ? 1 : 0];
  if (c.forAccess?.a && !hasAccess(a, c.forAccess.a)) return false;
  if (c.forAccess?.b && !hasAccess(b, c.forAccess.b)) return false;
  return roleCan(a, c.needs?.a, b) && roleCan(b, c.needs?.b, a);
}

/** Relative draw weight: cards whose pleasure relies on lower-body feeling for a partner with reduced sensation come up less. */
export function accessWeight(c: Pick<Card, 'needs' | 'forAccess'>, couple: CoupleSetup, actor: 0 | 1): number {
  const a = couple.partners[actor];
  const b = couple.partners[actor === 0 ? 1 : 0];
  let w = 1;
  if (c.needs?.a?.includes('feel-lower') && hasAccess(a, 'sensation')) w *= 0.25;
  if (c.needs?.b?.includes('feel-lower') && hasAccess(b, 'sensation')) w *= 0.25;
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
