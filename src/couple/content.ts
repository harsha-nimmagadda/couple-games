import type { Rng } from '../games/types';
import { canGive, canReceive, isDirTag, prefOf, type Body, type CoupleSetup, type DirTag, type Heat, type LimitTag, type Partner, type Pronoun, type PropTag, type Words } from './setup';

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
export function pickCard<T extends Card>(rng: Rng, pool: readonly T[], avoidIds: ReadonlySet<string> | readonly string[] = []): T | undefined {
  const avoid = avoidIds instanceof Set ? avoidIds : new Set(avoidIds);
  const avail = pool.filter((c) => !avoid.has(c.id));
  if (avail.length === 0) return undefined;
  return avail[rng.int(avail.length)];
}
