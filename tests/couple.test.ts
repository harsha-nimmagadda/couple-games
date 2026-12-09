import { describe, expect, it } from 'vitest';
import {
  DEFAULT_COUPLE,
  eligible,
  fill,
  mergeOnline,
  parseCouple,
  pickCard,
  TOKENS,
  type Body,
  type Card,
  type CoupleSetup,
  type Pronoun,
  type Words,
} from '../src/couple';
import { makeRng } from '../src/games/rng';

describe('parseCouple', () => {
  it('returns defaults for null/junk without throwing', () => {
    for (const x of [null, undefined, 42, 'str', [], true, () => 1]) {
      expect(parseCouple(x)).toEqual(DEFAULT_COUPLE);
    }
  });

  it('clamps heat, dedupes limits/props, cleans names and safeword', () => {
    const c = parseCouple({
      partners: [
        { name: '  Alex\u0000\u202e   ' + 'x'.repeat(30), body: 'vulva', pronoun: 'they' },
        { name: '   ', body: 'invalid', pronoun: 'ze' },
      ],
      heat: 99,
      words: 'dirty',
      limits: ['oral', 'anal', 'oral', 'not-a-limit', 123],
      props: ['ice', 'oil', 'ice', 'laser'],
      apart: true,
      safeword: '  Peach\u0007  ',
    });
    expect(c.partners[0]).toEqual({ name: 'Alex ' + 'x'.repeat(15), body: 'vulva', pronoun: 'they' });
    expect(c.partners[1]).toEqual(DEFAULT_COUPLE.partners[1]);
    expect(c.heat).toBe(4);
    expect(c.words).toBe('dirty');
    expect(c.limits).toEqual(['oral', 'anal']);
    expect(c.props).toEqual(['ice', 'oil']);
    expect(c.apart).toBe(true);
    expect(c.safeword).toBe('Peach');

    expect(parseCouple({ heat: -5 }).heat).toBe(1);
    expect(parseCouple({ heat: 2.6 }).heat).toBe(3);
    expect(parseCouple({ heat: NaN }).heat).toBe(DEFAULT_COUPLE.heat);
  });
});

describe('mergeOnline', () => {
  it('merges host and guest setups according to the couple kit rules', () => {
    const host: CoupleSetup = {
      partners: [
        { name: 'Sam', body: 'penis', pronoun: 'he' },
        { name: 'Ignored', body: 'vulva', pronoun: 'she' },
      ],
      heat: 4,
      words: 'dirty',
      limits: ['anal', 'photos'],
      props: ['oil'],
      apart: false,
      safeword: 'Mango',
    };
    const guest: CoupleSetup = {
      partners: [
        { name: 'Riley', body: 'vulva', pronoun: 'they' },
        { name: 'Ignored2', body: 'penis', pronoun: 'he' },
      ],
      heat: 3,
      words: 'tasteful',
      limits: ['photos', 'spanking'],
      props: ['oil', 'blindfold'],
      apart: false,
      safeword: 'Blue',
    };

    const merged = mergeOnline(host, guest, true);
    expect(merged).toEqual({
      partners: [
        { name: 'Sam', body: 'penis', pronoun: 'he' },
        { name: 'Riley', body: 'vulva', pronoun: 'they' },
      ],
      heat: 3,
      words: 'dirty',
      limits: ['anal', 'photos', 'spanking'],
      props: ['oil', 'blindfold'],
      apart: true,
      safeword: 'Mango',
    });
  });
});

describe('fill', () => {
  it('fills every token across pronouns, bodies, words, and actors; leaves unknown tokens as-is', () => {
    const pronouns: Pronoun[] = ['he', 'she', 'they'];
    const bodies: Body[] = ['penis', 'vulva'];
    const wordsList: Words[] = ['tasteful', 'dirty'];

    for (const pA of pronouns) {
      for (const pB of pronouns) {
        for (const bA of bodies) {
          for (const bB of bodies) {
            for (const words of wordsList) {
              const couple: CoupleSetup = {
                ...DEFAULT_COUPLE,
                words,
                partners: [
                  { name: 'Alice', body: bA, pronoun: pA },
                  { name: 'Bob', body: bB, pronoun: pB },
                ],
              };
              for (const actor of [0, 1] as const) {
                const tpl = TOKENS.map((t) => `{${t}}`).join('|') + '|{unknown}|{a:nope}';
                const out = fill(tpl, couple, actor);
                expect(out).toContain('{unknown}');
                expect(out).toContain('{a:nope}');
                for (const tok of TOKENS) {
                  expect(out).not.toContain(`{${tok}}`);
                }
                const parts = out.split('|');
                const expectedA = actor === 0 ? 'Alice' : 'Bob';
                const expectedB = actor === 0 ? 'Bob' : 'Alice';
                expect(parts[0]).toBe(expectedA);
                expect(parts[1]).toBe(expectedB);
              }
            }
          }
        }
      }
    }
  });

  it('picks exact body vocabulary for tasteful vs dirty', () => {
    const cTasteful: CoupleSetup = {
      ...DEFAULT_COUPLE,
      words: 'tasteful',
      partners: [
        { name: 'A', body: 'penis', pronoun: 'he' },
        { name: 'B', body: 'vulva', pronoun: 'she' },
      ],
    };
    const cDirty: CoupleSetup = { ...cTasteful, words: 'dirty' };

    expect(fill('{a:genitals} {a:chest} {b:genitals} {b:chest} {b:clit}', cTasteful, 0)).toBe('penis chest vulva breasts clit');
    expect(fill('{a:genitals} {a:chest} {b:genitals} {b:chest} {b:clit}', cDirty, 0)).toBe('cock chest pussy tits clit');
    expect(fill('{a:they}/{a:them}/{a:their}/{a:theirs}/{a:themself}', cTasteful, 0)).toBe('he/him/his/his/himself');
    expect(fill('{b:they}/{b:them}/{b:their}/{b:theirs}/{b:themself}', cTasteful, 0)).toBe('she/her/her/hers/herself');
    const theyCouple: CoupleSetup = {
      ...cTasteful,
      partners: [
        { name: 'A', body: 'penis', pronoun: 'they' },
        { name: 'B', body: 'vulva', pronoun: 'they' },
      ],
    };
    expect(fill('{a:they}/{a:them}/{a:their}/{a:theirs}/{a:themself}', theyCouple, 0)).toBe('they/them/their/theirs/themself');
  });
});

describe('eligible and pickCard', () => {
  const cards: Card[] = [
    { id: 'c1', heat: 1, text: 'Sweet any' },
    { id: 'c2', heat: 2, text: 'Flirty oral', tags: ['oral'] },
    { id: 'c3', heat: 3, text: 'Steamy oil+ice', props: ['oil', 'ice'] },
    { id: 'c4', heat: 2, text: 'Together only', where: 'together' },
    { id: 'c5', heat: 2, text: 'Apart only', where: 'apart' },
    { id: 'c6', heat: 3, text: 'Actor vulva, partner penis', body: { a: 'vulva', b: 'penis' } },
    { id: 'c7', heat: 4, text: 'Explicit any' },
  ];

  it('filters by heat, minHeat, limits, props, where/apart, and body', () => {
    const couple: CoupleSetup = {
      partners: [
        { name: 'P1', body: 'penis', pronoun: 'he' },
        { name: 'P2', body: 'vulva', pronoun: 'she' },
      ],
      heat: 3,
      words: 'tasteful',
      limits: ['oral'],
      props: ['oil'],
      apart: false,
      safeword: 'Red',
    };

    // Actor 0 (penis) -> partner 1 (vulva)
    expect(eligible(cards, couple, 0).map((c) => c.id)).toEqual(['c1', 'c4']);
    // Actor 1 (vulva) -> partner 0 (penis): c6 now matches body
    expect(eligible(cards, couple, 1).map((c) => c.id)).toEqual(['c1', 'c4', 'c6']);
    // With ice added too, c3 passes
    expect(eligible(cards, { ...couple, props: ['oil', 'ice'] }, 0).map((c) => c.id)).toEqual(['c1', 'c3', 'c4']);
    // Apart true swaps c4 for c5
    expect(eligible(cards, { ...couple, apart: true }, 0).map((c) => c.id)).toEqual(['c1', 'c5']);
    // Heat cap overrides higher opts.heat, minHeat filters low cards
    expect(eligible(cards, couple, 1, { heat: 4, minHeat: 2 }).map((c) => c.id)).toEqual(['c4', 'c6']);
  });

  it('pickCard is deterministic and skips avoidIds', () => {
    const pool = cards.slice(0, 3);
    const a = pickCard(makeRng(9), pool, ['c1', 'c3']);
    expect(a?.id).toBe('c2');
    expect(pickCard(makeRng(9), pool, new Set(['c1', 'c2', 'c3']))).toBeUndefined();
    expect(pickCard(makeRng(5), pool, [])).toEqual(pickCard(makeRng(5), pool, []));
  });
});

describe('fill: verb agreement after they-pronouns', () => {
  const base = parseCouple({ partners: [{ name: 'Sam', body: 'penis', pronoun: 'he' }, { name: 'Alex', body: 'vulva', pronoun: 'she' }] });
  const they = parseCouple({ partners: [{ name: 'Sam', body: 'penis', pronoun: 'he' }, { name: 'Alex', body: 'vulva', pronoun: 'they' }] });
  it('conjugates for he/she and leaves they alone', () => {
    expect(fill('Ask how {b:they} want it.', base, 0)).toBe('Ask how she wants it.');
    expect(fill('Ask how {b:they} want it.', they, 0)).toBe('Ask how they want it.');
    expect(fill('While {b:they} are relaxed, {b:they} do not move.', base, 0)).toBe('While she is relaxed, she does not move.');
    expect(fill('Until {b:they} were shaking.', base, 1)).toBe('Until he was shaking.');
    expect(fill('Whatever {b:they} touch, {b:they} watch, {b:they} carry, {b:they} kiss.', base, 0)).toBe('Whatever she touches, she watches, she carries, she kisses.');
    expect(fill('{b:they} would like, {b:they} did not, {b:they} trembled, {b:they} cannot.', base, 0)).toBe('she would like, she did not, she trembled, she cannot.');
    expect(fill('{b:they} always stays, {b:they} never know.', base, 0)).toBe('she always stays, she never knows.');
  });
});
