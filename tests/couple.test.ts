import { describe, expect, it } from 'vitest';
import {
  DEFAULT_COUPLE,
  accessWeight,
  hasAccess,
  touchedZones,
  cardSecs,
  eligible,
  fill,
  mergeOnline,
  parseCouple,
  pickCard,
  TOKENS,
  type Body,
  type Card,
  type CoupleSetup,
  type Pref,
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
    // Legacy shared limits on directional acts become 'none' for both partners.
    expect(c.partners[0]).toEqual({ name: 'Alex ' + 'x'.repeat(15), body: 'vulva', pronoun: 'they', prefs: { oral: 'none', anal: 'none' } });
    expect(c.partners[1]).toEqual({ ...DEFAULT_COUPLE.partners[1], prefs: { oral: 'none', anal: 'none' } });
    expect(c.heat).toBe(4);
    expect(c.words).toBe('dirty');
    expect(c.limits).toEqual([]); // moved into partner prefs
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
        { name: 'Sam', body: 'penis', pronoun: 'he', prefs: { anal: 'none' } },
        { name: 'Riley', body: 'vulva', pronoun: 'they', prefs: { spanking: 'none' } },
      ],
      heat: 3,
      words: 'dirty',
      limits: ['photos'],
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

describe('give / receive preferences', () => {
  const card = (id: string, dir?: Card['dir']): Card => ({ id, heat: 1, text: 'x', tags: ['oral'], dir });
  const cards = [card('ab'), card('ba', { oral: 'ba' }), card('mutual', { oral: 'mutual' }), card('talk', { oral: 'talk' }), card('default')];
  const ids = (prefs0: Pref, prefs1: Pref, actor: 0 | 1 = 0) =>
    eligible(cards, parseCouple({ heat: 1, partners: [{ name: 'A', prefs: { oral: prefs0 } }, { name: 'B', prefs: { oral: prefs1 } }] }), actor).map((c) => c.id);
  it('shows a card only when the giver may give and the receiver may receive', () => {
    expect(ids('both', 'both')).toEqual(['ab', 'ba', 'mutual', 'talk', 'default']);
    expect(ids('give', 'receive')).toEqual(['ab', 'talk', 'default']); // A gives, B receives
    expect(ids('give', 'receive', 1)).toEqual(['ba', 'talk']); // actor B: only "A does it to B" cards
    expect(ids('receive', 'give')).toEqual(['ba', 'talk']);
    expect(ids('both', 'give')).toEqual(['ba', 'talk']);
    expect(ids('none', 'both')).toEqual([]);
    expect(ids('both', 'none')).toEqual([]);
  });
  it('legacy shared limits still block every direction', () => {
    const c = { ...DEFAULT_COUPLE, heat: 4 as const, limits: ['oral' as const] };
    expect(eligible(cards, c, 0)).toEqual([]);
  });
  it('parses prefs, drops junk, omits both', () => {
    const c = parseCouple({ partners: [{ name: 'A', prefs: { oral: 'give', anal: 'both', spanking: 'nope', photos: 'none' } }] });
    expect(c.partners[0].prefs).toEqual({ oral: 'give' });
  });
});

describe('physical access', () => {
  const mk = (access0: string[] = [], access1: string[] = []) =>
    parseCouple({ heat: 4, partners: [{ name: 'A', access: access0 }, { name: 'B', access: access1 }] });
  const cards: Card[] = [
    { id: 'kneel-a', heat: 1, text: 'x', needs: { a: ['kneel'] } },
    { id: 'carry-b', heat: 1, text: 'x', needs: { b: ['carry'] } },
    { id: 'hands-a', heat: 1, text: 'x', needs: { a: ['hands'] } },
    { id: 'long-b', heat: 1, text: 'x', needs: { b: ['long'] } },
    { id: 'pen', heat: 1, text: 'x', needs: { a: ['penetration'] } },
    { id: 'chair-a', heat: 1, text: 'x', forAccess: { a: 'mobility' } },
    { id: 'plain', heat: 1, text: 'x' },
  ];
  it('mobility also blocks rolling over / lying face-down for that role', () => {
    const roll: Card[] = [{ id: 'roll-b', heat: 1, text: 'x', needs: { b: ['roll'] } }];
    expect(eligible(roll, mk([], ['mobility']), 0)).toEqual([]);
    expect(eligible(roll, mk(['mobility']), 0).length).toBe(1);
  });
  const ids = (c: CoupleSetup, actor: 0 | 1 = 0) => eligible(cards, c, actor).map((x) => x.id);
  it('hides what a partner cannot do, per role', () => {
    expect(ids(mk())).toEqual(['kneel-a', 'carry-b', 'hands-a', 'long-b', 'pen', 'plain']);
    expect(ids(mk(['mobility']))).toEqual(['carry-b', 'hands-a', 'long-b', 'pen', 'chair-a', 'plain']);
    expect(ids(mk([], ['mobility']))).toEqual(['kneel-a', 'hands-a', 'long-b', 'pen', 'plain']);
    expect(ids(mk(['hands']))).toEqual(['kneel-a', 'carry-b', 'long-b', 'pen', 'plain']);
    expect(ids(mk([], ['stamina']))).toEqual(['kneel-a', 'carry-b', 'hands-a', 'pen', 'plain']);
    expect(ids(mk([], ['noPenetration']))).toEqual(['kneel-a', 'carry-b', 'hands-a', 'long-b', 'plain']);
    expect(ids(mk([], ['mobility']), 1)).toEqual(['carry-b', 'hands-a', 'long-b', 'pen', 'chair-a', 'plain']);
  });
  it('weights lower-body cards down for reduced sensation, and caps timers for low stamina', () => {
    const c = mk([], ['sensation']);
    expect(accessWeight({ needs: { b: ['feel-lower'] } }, c, 0)).toBeCloseTo(0.3);
    expect(accessWeight({ needs: { a: ['feel-lower'] } }, c, 0)).toBe(1);
    expect(cardSecs(90, mk(['stamina']))).toBe(45);
    expect(cardSecs(30, mk(['stamina']))).toBe(20);
    expect(cardSecs(90, mk())).toBe(90);
  });
  it('parses access flags and drops junk', () => {
    expect(parseCouple({ partners: [{ name: 'A', access: ['mobility', 'x', 'mobility', 'hands'] }] }).partners[0].access).toEqual(['mobility', 'hands']);
  });
});

describe('body map', () => {
  const couple = (feel1: Record<string, string>) =>
    parseCouple({ heat: 4, partners: [{ name: 'Sam', body: 'penis', feel: {} }, { name: 'Alex', body: 'penis', feel: feel1 }] });
  const cards: Card[] = [
    { id: 'hand', heat: 4, text: 'Stroke {b:their} {b:genitals} slowly for 60 seconds.' },
    { id: 'tagged', heat: 4, text: 'Pleasure {b} however {b:they} like.', needs: { b: ['feel-lower'] } },
    { id: 'thigh', heat: 3, text: 'Kiss {b:their} inner thighs.' },
    { id: 'feet', heat: 1, text: 'Massage {b}’s feet.' },
    { id: 'neck', heat: 2, text: 'Kiss {b:their} neck and ears.' },
    { id: 'own', heat: 4, text: 'Touch your own {a:genitals} while {b} watches.' },
    { id: 'between', heat: 4, text: 'Slide a hand between {b:their} legs.' },
  ];
  const ids = (c: CoupleSetup, actor: 0 | 1 = 0) => eligible(cards, c, actor).map((x) => x.id);
  it('works out which areas a card touches, per role', () => {
    expect([...touchedZones(cards[0]!).b]).toEqual(['genitals']);
    expect([...touchedZones(cards[2]!).b]).toEqual(['thighs']);
    expect([...touchedZones(cards[3]!).b]).toEqual(['feet']);
    expect([...touchedZones(cards[5]!).a]).toEqual(['genitals']);
    expect([...touchedZones(cards[6]!).b]).toEqual(['genitals']);
  });
  it('hides cards centred on an area with no feeling, for that partner only', () => {
    const c = couple({ genitals: 'none', feet: 'none' });
    expect(ids(c, 0)).toEqual(['thigh', 'neck', 'own']); // Sam acts on Alex: no genital or feet cards for Alex
    expect(ids(c, 1)).toEqual(['hand', 'tagged', 'thigh', 'feet', 'neck', 'between']); // Alex acts on Sam: all fine, but not Alex's own genitals
  });
  it('reduced feeling only lowers the odds', () => {
    const c = couple({ genitals: 'reduced' });
    expect(ids(c, 0)).toHaveLength(7);
    expect(accessWeight(cards[0]!, c, 0)).toBeCloseTo(0.3);
    expect(accessWeight(cards[4]!, c, 0)).toBe(1);
  });
  it('migrates the old switch and counts the map as sensation', () => {
    const p = parseCouple({ partners: [{ name: 'A', access: ['sensation', 'hands'] }] }).partners[0];
    expect(p.access).toEqual(['hands']);
    expect(p.feel).toEqual({ genitals: 'reduced', bum: 'reduced', thighs: 'reduced', legs: 'reduced', feet: 'reduced' });
    expect(hasAccess(p, 'sensation')).toBe(true);
    expect(parseCouple({ partners: [{ name: 'A', feel: { chest: 'none', nose: 'none', legs: 'meh' } }] }).partners[0].feel).toEqual({ chest: 'none' });
  });
});
