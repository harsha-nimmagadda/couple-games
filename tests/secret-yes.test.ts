import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_COUPLE,
  LIMITS,
  TOKENS,
  type Body,
  type CoupleSetup,
  type Heat,
  type LimitTag,
  type Pronoun,
} from '../src/couple';
import { ACCESS_FLAGS, NEEDS, accessAllowed, type AccessFlag } from '../src/couple';
import { dirAllowed, eligible, DIR_TAGS, isDirTag, parseCouple, type DirTag, type Pref } from '../src/couple';
import { makeRng } from '../src/games/rng';
import type { PlayerInfo } from '../src/games/types';
import { jsonSize } from '../src/games/util';
import game from '../src/games/secret-yes';
import { CATEGORIES, DESIRES, DESIRE_BY_ID, PAIRS_BY_ID, type DesireCategory } from '../src/games/secret-yes/desires';
import {
  ALL_CATEGORIES,
  apply,
  buildDeck,
  init,
  leave,
  parseAction,
  parseView,
  privateView,
  publicView,
  summary,
  type Choice,
  type SecretYesAction,
  type SecretYesSettings,
  type SecretYesState,
} from '../src/games/secret-yes/engine';
import {
  clearSavedOverlaps,
  findNewMatches,
  loadSavedOverlaps,
  saveOverlaps,
  SECRET_YES_STORAGE_KEY,
} from '../src/games/secret-yes/history';
import { MatchRunner } from '../src/shell/runner';

const T0 = 1_000_000;
const players: PlayerInfo[] = [
  { seat: 0, name: 'Alex', kind: 'human' },
  { seat: 1, name: 'Sam', kind: 'human' },
];

function must(s: SecretYesState, seat: number, a: SecretYesAction, now = T0): SecretYesState {
  const next = apply(s, seat, a, now);
  expect(next, `${JSON.stringify(a)} by ${seat} in ${s.phase}`).not.toBeNull();
  return next!;
}

function makeSettings(overrides: Partial<SecretYesSettings> = {}, coupleOverrides: Partial<CoupleSetup> = {}): SecretYesSettings {
  return {
    categories: [...ALL_CATEGORIES],
    count: 40,
    ...overrides,
    couple: {
      ...DEFAULT_COUPLE,
      ...coupleOverrides,
    },
  };
}

function answerSeatAll(s: SecretYesState, seat: 0 | 1, chooser: (itemId: string, entryIdx: number) => Choice): SecretYesState {
  let cur = s;
  for (let i = 0; i < cur.entries.length; i++) {
    const priv = privateView(cur, seat);
    expect(priv).not.toBeNull();
    expect(priv!.itemId).not.toBeNull();
    const entryIdx = cur.seatOrder[seat][priv!.index]!;
    const choice = chooser(priv!.itemId!, entryIdx);
    cur = must(cur, seat, { t: 'answer', itemId: priv!.itemId!, choice });
  }
  const readyPriv = privateView(cur, seat);
  expect(readyPriv).not.toBeNull();
  expect(readyPriv!.itemId).toBeNull();
  cur = must(cur, seat, { t: 'lock' });
  return cur;
}

describe('secret-yes content sanity', () => {
  it('has at least 150 items with unique ids across all 11 categories', () => {
    expect(DESIRES.length).toBeGreaterThanOrEqual(330);
    const ids = DESIRES.map((d) => d.id);
    expect(new Set(ids).size).toBe(DESIRES.length);

    expect(CATEGORIES.length).toBe(11);
    for (const cat of CATEGORIES) {
      const items = DESIRES.filter((d) => d.category === cat.id);
      expect(items.length, `category ${cat.id} should have items`).toBeGreaterThanOrEqual(10);
    }
  });

  it('has deep pools per heat for the default couple (no props, no limits), together and apart', () => {
    const count = (apart: boolean, heat: Heat) => {
      const couple = { ...DEFAULT_COUPLE, heat: 4 as Heat, apart };
      const { entries } = buildDeck(couple, [...ALL_CATEGORIES], 'all', 1);
      return entries.filter((e) => e.heat === heat).length;
    };
    for (const heat of [1, 2, 3, 4] as const) {
      expect(count(false, heat), `heat ${heat} together`).toBeGreaterThanOrEqual(60);
      expect(count(true, heat), `heat ${heat} apart`).toBeGreaterThanOrEqual(30);
    }
    const { entries } = buildDeck({ ...DEFAULT_COUPLE, heat: 4 }, [...ALL_CATEGORIES], 'all', 1);
    for (const cat of CATEGORIES) {
      expect(entries.filter((e) => e.category === cat.id).length, `category ${cat.id} together`).toBeGreaterThanOrEqual(15);
    }
  });

  it('uses only known template tokens, enforces clit body constraints, and validates asymmetric pairs', () => {
    const known = new Set<string>(TOKENS);
    for (const d of DESIRES) {
      for (const field of [d.text, d.matchText ?? '']) {
        for (const m of field.matchAll(/\{([^}]+)\}/g)) {
          const tok = m[1]!;
          expect(known.has(tok), `Unknown token {${tok}} in ${d.id}`).toBe(true);
          if (field === d.text) {
            if (tok === 'a:clit') expect(d.body?.a, `${d.id} uses {a:clit}`).toBe('vulva');
            if (tok === 'b:clit') expect(d.body?.b, `${d.id} uses {b:clit}`).toBe('vulva');
          }
        }
      }
      expect(d.text.trim().length).toBeGreaterThan(10);

      // Symmetric items whose text mentions {a} or {b} must supply a seat-neutral matchText.
      if (!d.pairId && /\{[ab](?::[^}]+)?\}/.test(d.text)) {
        expect(d.matchText, `${d.id} needs a neutral matchText`).toBeTruthy();
        expect(/\{[ab](?::[^}]+)?\}/.test(d.matchText!), `${d.id} matchText should be seat-neutral`).toBe(false);
      }
    }

    // Verify every pairId has both give & receive with matching metadata and mirrored body constraints.
    const pairCounts = new Map<string, number>();
    for (const d of DESIRES) {
      if (d.pairId) {
        pairCounts.set(d.pairId, (pairCounts.get(d.pairId) ?? 0) + 1);
        expect(d.role === 'give' || d.role === 'receive').toBe(true);
      }
    }
    for (const [pairId, count] of pairCounts) {
      expect(count, `pair ${pairId} must have exactly 2 items`).toBe(2);
      const p = PAIRS_BY_ID.get(pairId);
      expect(p).toBeDefined();
      expect(p!.give.category).toBe(p!.receive.category);
      expect(p!.give.heat).toBe(p!.receive.heat);
      expect(p!.give.where).toBe(p!.receive.where);
      expect(p!.give.tags ?? []).toEqual(p!.receive.tags ?? []);
      expect(p!.give.body?.a).toBe(p!.receive.body?.b);
      expect(p!.give.body?.b).toBe(p!.receive.body?.a);
      expect(p!.give.matchText).toBeTruthy();
    }
  });
});

describe('secret-yes redaction & privacy (CRITICAL)', () => {
  it('never leaks individual answers, itemIds, or partner choices during the answer phase', () => {
    let s = init(players, makeSettings({ count: 20 }, { heat: 4 }), 42, T0, 'online');

    // Seat 0 answers first 10 items with 'no' and next 10 with 'yes'
    for (let i = 0; i < 20; i++) {
      const p0 = privateView(s, 0)!;
      const p1Before = privateView(s, 1)!;
      expect(p0).not.toBeNull();
      expect(p1Before).not.toBeNull();

      // Public view during answer phase must contain zero itemIds, zero choices, zero matches
      const pubJson = JSON.stringify(publicView(s));
      expect(pubJson).not.toContain(p0.itemId!);
      expect(pubJson).not.toContain('"yes"');
      expect(pubJson).not.toContain('"maybe"');
      expect(pubJson).not.toContain('"no"');

      // Seat 1's privateView must never contain seat 0's choice or previous choices
      const p1Json = JSON.stringify(p1Before);
      expect(p1Json).not.toContain('"yes"');
      expect(p1Json).not.toContain('"maybe"');
      expect(p1Json).not.toContain('"no"');

      s = must(s, 0, { t: 'answer', itemId: p0.itemId!, choice: i < 10 ? 'no' : 'yes' });
    }

    // Seat 0 locks in: seat 0's privateView becomes null; seat 1's privateView and pub still leak nothing
    s = must(s, 0, { t: 'lock' });
    expect(privateView(s, 0)).toBeNull();

    const pub = publicView(s);
    expect(pub.answered).toEqual([20, 0]);
    expect(pub.done).toEqual([true, false]);
    expect(pub.matches).toEqual([]);
    expect(pub.privateCount).toBe(0);
    const pubJsonAfterLock = JSON.stringify(pub);
    for (const entry of s.entries) {
      expect(pubJsonAfterLock).not.toContain(entry.itemIds[0]);
      expect(pubJsonAfterLock).not.toContain(entry.itemIds[1]);
    }
    const p1Json = JSON.stringify(privateView(s, 1));
    expect(p1Json).not.toContain('"yes"');
    expect(p1Json).not.toContain('"no"');
  });

  it('reveals ONLY yes+yes and yes+maybe overlaps; hides no, mismatched, and maybe+maybe forever', () => {
    let s = init(players, makeSettings({ count: 20 }, { heat: 4 }), 77, T0, 'online');
    expect(s.entries.length).toBe(20);

    // Assign deterministic patterns per entryIdx:
    // 0..2: yes + yes (3 -> tier 'yes')
    // 3..5: yes + maybe (3 -> tier 'maybe')
    // 6..8: maybe + yes (3 -> tier 'maybe')
    // 9..11: maybe + maybe (3 -> PRIVATE!)
    // 12..14: no + yes (3 -> PRIVATE!)
    // 15..17: yes + no (3 -> PRIVATE!)
    // 18..19: no + no (2 -> PRIVATE!)
    const pattern0: Choice[] = [
      'yes', 'yes', 'yes',
      'yes', 'yes', 'yes',
      'maybe', 'maybe', 'maybe',
      'maybe', 'maybe', 'maybe',
      'no', 'no', 'no',
      'yes', 'yes', 'yes',
      'no', 'no',
    ];
    const pattern1: Choice[] = [
      'yes', 'yes', 'yes',
      'maybe', 'maybe', 'maybe',
      'yes', 'yes', 'yes',
      'maybe', 'maybe', 'maybe',
      'yes', 'yes', 'yes',
      'no', 'no', 'no',
      'no', 'no',
    ];

    s = answerSeatAll(s, 0, (_id, idx) => pattern0[idx]!);
    s = answerSeatAll(s, 1, (_id, idx) => pattern1[idx]!);

    expect(s.phase).toBe('reveal');
    // privateView must be null for both seats once revealed
    expect(privateView(s, 0)).toBeNull();
    expect(privateView(s, 1)).toBeNull();

    const pub = publicView(s);
    expect(pub.matches.length).toBe(9);
    expect(pub.matches.filter((m) => m.tier === 'yes').length).toBe(3);
    expect(pub.matches.filter((m) => m.tier === 'maybe').length).toBe(6);
    expect(pub.privateCount).toBe(11);

    // Ensure none of the private entry keys (indices 9..19) appear anywhere in publicView JSON
    const pubJson = JSON.stringify(pub);
    for (let idx = 9; idx < 20; idx++) {
      expect(pubJson).not.toContain(`"${s.entries[idx]!.key}"`);
    }
    // Ensure raw 'no' string never appears in publicView
    expect(pubJson).not.toContain('"no"');

    // Ensure maybe+yes and yes+maybe produce identical 'maybe' tier without leaking who said yes vs maybe
    const maybeMatches = pub.matches.filter((m) => m.tier === 'maybe');
    for (const m of maybeMatches) {
      expect(Object.keys(m).sort()).toEqual(['giver', 'itemId', 'key', 'tier']);
    }

    // Internal state purged raw answers on reveal
    expect(s.answers).toEqual([[], []]);
  });

  it('reveals nothing if a partner disconnects during the answer phase', () => {
    let s = init(players, makeSettings({ count: 20 }, { heat: 4 }), 5, T0, 'online');
    const p0 = privateView(s, 0)!;
    s = must(s, 0, { t: 'answer', itemId: p0.itemId!, choice: 'yes' });
    const left = leave(s, 1, T0)!;
    expect(left.phase).toBe('over');
    expect(left.endReason).toBe('left');
    expect(privateView(left, 0)).toBeNull();
    expect(privateView(left, 1)).toBeNull();
    const pub = publicView(left);
    expect(pub.matches).toEqual([]);
    expect(pub.privateCount).toBe(0);
    expect(JSON.stringify(pub)).not.toContain(p0.itemId!);
  });
});

describe('secret-yes asymmetric give/receive pairing & filters', () => {
  it('pairs A give with B receive independently from B give with A receive', () => {
    // Use sensual category at heat 3 which includes s03 (blindfold) pair
    let s = init(
      players,
      makeSettings({ categories: ['sensual'], count: 'all' }, {
        heat: 3,
        partners: [
          { name: 'Alex', body: 'penis', pronoun: 'he' },
          { name: 'Sam', body: 'vulva', pronoun: 'she' },
        ],
      }),
      12,
      T0,
      'online',
    );

    const dir01Idx = s.entries.findIndex((e) => e.key === 's03:0');
    const dir10Idx = s.entries.findIndex((e) => e.key === 's03:1');
    expect(dir01Idx).toBeGreaterThanOrEqual(0);
    expect(dir10Idx).toBeGreaterThanOrEqual(0);
    expect(s.entries[dir01Idx]!.itemIds).toEqual(['s03g', 's03r']);
    expect(s.entries[dir10Idx]!.itemIds).toEqual(['s03r', 's03g']);

    // Seat 0 says YES to giving blindfold (s03:0) and NO to receiving blindfold (s03:1)
    // Seat 1 says YES to receiving blindfold (s03:0) and YES to giving blindfold (s03:1)
    s = answerSeatAll(s, 0, (_id, idx) => (idx === dir01Idx ? 'yes' : 'no'));
    s = answerSeatAll(s, 1, (_id, idx) => (idx === dir01Idx || idx === dir10Idx ? 'yes' : 'no'));

    const pub = publicView(s);
    expect(pub.matches).toEqual([{ key: 's03:0', tier: 'yes', itemId: 's03g', giver: 0 }]);
    expect(pub.privateCount).toBe(s.entries.length - 1);
  });

  it('enforces anatomy-specific give/receive pairing on mixed-body couples', () => {
    const couple: CoupleSetup = {
      ...DEFAULT_COUPLE,
      heat: 4,
      partners: [
        { name: 'Alex', body: 'penis', pronoun: 'he' },
        { name: 'Sam', body: 'vulva', pronoun: 'she' },
      ],
    };
    const { entries } = buildDeck(couple, ['oral'], 'all', 1);
    // o02 is clit oral -> only 0 -> 1 is eligible (Alex gives, Sam receives)
    expect(entries.some((e) => e.key === 'o02:0')).toBe(true);
    expect(entries.some((e) => e.key === 'o02:1')).toBe(false);
    // o03 is penis oral -> only 1 -> 0 is eligible (Sam gives, Alex receives)
    expect(entries.some((e) => e.key === 'o03:1')).toBe(true);
    expect(entries.some((e) => e.key === 'o03:0')).toBe(false);
  });

  it('respects category selection, item counts, and ignores props', () => {
    const sRomance = init(players, makeSettings({ categories: ['romance'], count: 'all' }, { heat: 4, props: [] }), 1, T0);
    expect(sRomance.entries.length).toBeGreaterThan(0);
    expect(sRomance.entries.every((e) => e.category === 'romance')).toBe(true);

    // Even with props: [], toys & props category items are NOT blocked by props (only by limits)
    const sToys = init(players, makeSettings({ categories: ['toys'], count: 'all' }, { heat: 4, props: [], limits: [] }), 1, T0);
    expect(sToys.entries.length).toBeGreaterThanOrEqual(10);

    // Count 20 vs 40 vs all
    const s20 = init(players, makeSettings({ count: 20 }, { heat: 4 }), 1, T0);
    const s40 = init(players, makeSettings({ count: 40 }, { heat: 4 }), 1, T0);
    const sAll = init(players, makeSettings({ count: 'all' }, { heat: 4 }), 1, T0);
    expect(s20.entries.length).toBe(20);
    expect(s40.entries.length).toBe(40);
    expect(sAll.entries.length).toBeGreaterThan(100);

    // Empty pool (roleplay with every limit ruled out) ends cleanly
    const sEmpty = init(players, makeSettings({ categories: ['roleplay'], count: 20 }, { heat: 4, limits: LIMITS.map((l) => l.id) }), 1, T0);
    expect(sEmpty.phase).toBe('over');
    expect(sEmpty.endReason).toBe('empty');
    expect(summary(publicView(sEmpty)).outcome).not.toBeNull();
  });

  it('filters are never violated over 200 seeds with random couple setups and categories', () => {
    const allLimits = LIMITS.map((l) => l.id);
    const bodies: Body[] = ['penis', 'vulva'];
    const pronouns: Pronoun[] = ['he', 'she', 'they'];

    for (let seed = 1; seed <= 200; seed++) {
      const r = makeRng(seed * 7919);
      const limits: LimitTag[] = allLimits.filter(() => r.int(3) === 0);
      const maxHeat = (1 + r.int(4)) as Heat;
      const apart = r.int(2) === 0;
      const cats = ALL_CATEGORIES.filter(() => r.int(2) === 0);
      const selectedCats: DesireCategory[] = cats.length > 0 ? cats : ['romance'];
      const couple: CoupleSetup = {
        partners: [
          { name: 'A', body: bodies[r.int(2)]!, pronoun: pronouns[r.int(3)]! },
          { name: 'B', body: bodies[r.int(2)]!, pronoun: pronouns[r.int(3)]! },
        ],
        heat: maxHeat,
        words: r.int(2) === 0 ? 'tasteful' : 'dirty',
        limits,
        props: [],
        apart,
        safeword: 'Red',
      };

      const s = init(players, makeSettings({ categories: selectedCats, count: 'all' }, couple), seed, T0);
      const limitSet = new Set(limits);
      const catSet = new Set(selectedCats);

      for (const e of s.entries) {
        expect(catSet.has(e.category)).toBe(true);
        for (const seat of [0, 1] as const) {
          const item = DESIRE_BY_ID.get(e.itemIds[seat])!;
          const otherSeat: 0 | 1 = seat === 0 ? 1 : 0;
          expect(item.heat).toBeLessThanOrEqual(maxHeat);
          for (const tag of item.tags ?? []) expect(limitSet.has(tag)).toBe(false);
          if (apart) expect(item.where).not.toBe('together');
          else expect(item.where).not.toBe('apart');
          if (item.body?.a) expect(item.body.a).toBe(couple.partners[seat].body);
          if (item.body?.b) expect(item.body.b).toBe(couple.partners[otherSeat].body);
        }
      }
    }
  });
});

describe('secret-yes flow, back/lock, tonight shortlist, parsing, and MatchRunner', () => {
  it('supports back navigation, passTo curtain in pass mode, Tonight shortlist, and finish', () => {
    let s = init(players, makeSettings({ count: 20 }, { heat: 4 }), 3, T0, 'pass');

    // Pass mode starts with passTo: 0 and blocks seat 1
    expect(summary(publicView(s)).passTo).toBe(0);
    expect(summary(publicView(s)).toAct).toEqual([0]);
    const p1Item = privateView(s, 1)!.itemId!;
    expect(apply(s, 1, { t: 'answer', itemId: p1Item, choice: 'yes' }, T0)).toBeNull();

    // Seat 0 answers first item, goes back, changes answer, completes all 20
    const first0 = privateView(s, 0)!.itemId!;
    s = must(s, 0, { t: 'answer', itemId: first0, choice: 'no' });
    s = must(s, 0, { t: 'back' });
    expect(privateView(s, 0)!.itemId).toBe(first0);
    expect(privateView(s, 0)!.choice).toBe('no');
    s = must(s, 0, { t: 'answer', itemId: first0, choice: 'yes' });
    expect(publicView(s).answered[0]).toBe(1);

    // Cannot lock before finishing all 20
    expect(apply(s, 0, { t: 'lock' }, T0)).toBeNull();

    for (let i = 1; i < 20; i++) {
      const p0 = privateView(s, 0)!;
      s = must(s, 0, { t: 'answer', itemId: p0.itemId!, choice: 'yes' });
    }
    s = must(s, 0, { t: 'lock' });

    // Now passTo switches to 1
    expect(summary(publicView(s)).passTo).toBe(1);
    expect(summary(publicView(s)).toAct).toEqual([1]);

    // Seat 1 answers all 20 with yes
    s = answerSeatAll(s, 1, () => 'yes');
    expect(s.phase).toBe('reveal');
    expect(summary(publicView(s)).passTo).toBeNull();
    expect(summary(publicView(s)).outcome).toBeNull();

    // Tonight shortlist toggle (star & unstar)
    const firstMatchKey = publicView(s).matches[0]!.key;
    s = must(s, 0, { t: 'star', key: firstMatchKey });
    expect(publicView(s).tonight).toEqual([firstMatchKey]);
    s = must(s, 1, { t: 'star', key: firstMatchKey });
    expect(publicView(s).tonight).toEqual([]);
    s = must(s, 1, { t: 'star', key: firstMatchKey });

    // Rejects starring invalid/non-matched keys
    expect(apply(s, 0, { t: 'star', key: 'not-in-matches' }, T0)).toBeNull();

    // Finish transitions to over with outcome
    s = must(s, 0, { t: 'finish' });
    expect(s.phase).toBe('over');
    const sum = summary(publicView(s));
    expect(sum.outcome).not.toBeNull();
    expect(sum.outcome!.winners).toEqual([0, 1]);
    expect(sum.outcome!.text).toContain("Tonight's shortlist");
  });

  it('parseAction and parseView accept valid payloads, reject malformed ones, and fit within budgets', () => {
    expect(parseAction({ t: 'answer', itemId: 'r01', choice: 'yes' })).toEqual({ t: 'answer', itemId: 'r01', choice: 'yes' });
    expect(parseAction({ t: 'back' })).toEqual({ t: 'back' });
    expect(parseAction({ t: 'lock' })).toEqual({ t: 'lock' });
    expect(parseAction({ t: 'star', key: 'r01' })).toEqual({ t: 'star', key: 'r01' });
    expect(parseAction({ t: 'finish' })).toEqual({ t: 'finish' });

    for (const bad of [
      null,
      'lock',
      {},
      { t: 'answer', itemId: 'nonexistent', choice: 'yes' },
      { t: 'answer', itemId: 'r01', choice: 'skip' },
      { t: 'star', key: '' },
      { t: 'unknown' },
    ]) {
      expect(parseAction(bad)).toBeNull();
    }

    // Check view parsing & size budgets even with ALL items matching and starred
    let s = init(players, makeSettings({ count: 'all' }, { heat: 4 }), 99, T0, 'online');
    const answerView = JSON.parse(JSON.stringify({ pub: publicView(s), priv: privateView(s, 0) }));
    expect(parseView(answerView)).toEqual(answerView);
    expect(jsonSize(answerView.pub)).toBeLessThanOrEqual(24 * 1024);
    expect(jsonSize(answerView.priv)).toBeLessThanOrEqual(4 * 1024);

    s = answerSeatAll(s, 0, () => 'yes');
    s = answerSeatAll(s, 1, () => 'yes');
    for (const m of publicView(s).matches) {
      s = must(s, 0, { t: 'star', key: m.key });
    }
    const revealView = JSON.parse(JSON.stringify({ pub: publicView(s), priv: privateView(s, 0) }));
    expect(parseView(revealView)).toEqual(revealView);
    expect(jsonSize(revealView.pub)).toBeLessThanOrEqual(24 * 1024);

    const reject = (base: unknown, mutate: (v: any) => void) => {
      const v = structuredClone(base);
      mutate(v);
      expect(parseView(v)).toBeNull();
    };
    reject(answerView, (v) => (v.pub.phase = 'bogus'));
    reject(answerView, (v) => (v.priv.choice = 'bogus'));
    reject(answerView, (v) => (v.priv.itemId = 'nonexistent'));
    reject(revealView, (v) => (v.priv = { index: 0, total: 1, itemId: 'r01', choice: null, done: false }));
    reject(revealView, (v) => (v.pub.tonight = ['not-in-matches']));
    reject(revealView, (v) => (v.pub.matches[0].tier = 'no'));
    expect(parseView(null)).toBeNull();
  });

  it('plays full matches through MatchRunner in pass and online modes', () => {
    for (const mode of ['pass', 'online'] as const) {
      const settings = makeSettings({ count: 20 }, { heat: 4 });
      const r = new MatchRunner(game, players, settings, { manual: true, now: () => T0, seed: 42, mode });
      let guard = 0;

      while (!r.over && guard++ < 200) {
        const pub = r.view(null).pub as ReturnType<typeof publicView>;
        if (pub.phase === 'answer') {
          const seat = mode === 'pass' ? (r.summary().passTo as 0 | 1) : !pub.done[0] ? 0 : 1;
          const v = r.view(seat);
          expect(parseView(JSON.parse(JSON.stringify(v)))).not.toBeNull();
          const priv = v.priv as ReturnType<typeof privateView>;
          if (priv?.itemId) {
            expect(r.submit(seat, { t: 'answer', itemId: priv.itemId, choice: guard % 3 === 0 ? 'maybe' : 'yes' })).toBe(true);
          } else {
            expect(r.submit(seat, { t: 'lock' })).toBe(true);
          }
        } else if (pub.phase === 'reveal') {
          if (pub.matches.length > 0 && pub.tonight.length === 0) {
            expect(r.submit(0, { t: 'star', key: pub.matches[0]!.key })).toBe(true);
          }
          expect(r.submit(0, { t: 'finish' })).toBe(true);
        }
      }

      expect(r.over).toBe(true);
      expect(r.summary().outcome?.winners).toEqual([0, 1]);
      r.stop();
    }
  });

  it('game definition metadata matches spec', () => {
    expect(game.id).toBe('secret-yes');
    expect(game.order).toBe(50);
    expect(game.minPlayers).toBe(2);
    expect(game.maxPlayers).toBe(2);
    expect(game.passAndPlay).toBe(true);
    expect(game.hiddenInfo).toBe(true);
    expect(game.settings.parse({ count: 99, categories: ['bogus'], couple: null })).toEqual(game.settings.defaults);
  });
});

describe('secret-yes localStorage overlap history (ju.secretyes.v1)', () => {
  const store = new Map<string, string>();
  const origLS = (globalThis as { localStorage?: Storage }).localStorage;

  beforeEach(() => {
    store.clear();
    (globalThis as { localStorage?: unknown }).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
      clear: () => store.clear(),
    };
  });

  afterEach(() => {
    if (origLS === undefined) delete (globalThis as { localStorage?: unknown }).localStorage;
    else (globalThis as { localStorage?: Storage }).localStorage = origLS;
  });

  it('saves only overlap keys/tiers and highlights new matches or upgrades in later sessions', () => {
    expect(loadSavedOverlaps()).toBeNull();
    saveOverlaps([
      { key: 'r01', tier: 'yes' },
      { key: 'r02', tier: 'maybe' },
    ], 1000);

    const raw = store.get(SECRET_YES_STORAGE_KEY)!;
    expect(raw).toBeTruthy();
    expect(raw).not.toContain('"no"');

    const prev = loadSavedOverlaps();
    expect(prev?.matches).toEqual({ r01: 'yes', r02: 'maybe' });

    // Next session: r01 still yes (not new), r02 upgraded maybe->yes (new!), r03 brand new maybe (new!)
    const newSet = findNewMatches(
      [
        { key: 'r01', tier: 'yes' },
        { key: 'r02', tier: 'yes' },
        { key: 'r03', tier: 'maybe' },
      ],
      prev,
    );
    expect([...newSet].sort()).toEqual(['r02', 'r03']);

    // Saving again upgrades r02 to yes, adds r03, never downgrades yes->maybe
    saveOverlaps([{ key: 'r01', tier: 'maybe' }, { key: 'r02', tier: 'yes' }, { key: 'r03', tier: 'maybe' }], 2000);
    expect(loadSavedOverlaps()?.matches).toEqual({ r01: 'yes', r02: 'yes', r03: 'maybe' });

    clearSavedOverlaps();
    expect(loadSavedOverlaps()).toBeNull();
  });
});

describe('secret-yes give/receive direction tags', () => {
  const VALID = new Set(['ab', 'ba', 'mutual', 'talk']);
  const PREF_CASES: [Pref, Pref][] = [['give', 'receive'], ['receive', 'give'], ['none', 'both'], ['both', 'none'], ['both', 'both']];

  function coupleWith(t: DirTag, p0: Pref, p1: Pref, heat: Heat = 4): CoupleSetup {
    return parseCouple({
      ...DEFAULT_COUPLE,
      heat,
      partners: [
        { ...DEFAULT_COUPLE.partners[0], prefs: { [t]: p0 } },
        { ...DEFAULT_COUPLE.partners[1], prefs: { [t]: p1 } },
      ],
    });
  }

  it('every directional tag on every item has an explicit valid dir; pairs are mirrored', () => {
    for (const d of DESIRES) {
      for (const t of d.tags ?? []) {
        if (!isDirTag(t)) continue;
        expect(VALID.has(d.dir?.[t] as string), `${d.id} ${t}`).toBe(true);
      }
      for (const k of Object.keys(d.dir ?? {})) expect(d.tags).toContain(k);
    }
    for (const pr of PAIRS_BY_ID.values()) {
      for (const t of DIR_TAGS) {
        const g = pr.give.dir?.[t];
        const r = pr.receive.dir?.[t];
        expect(r, pr.pairId).toBe(g === 'ab' ? 'ba' : g === 'ba' ? 'ab' : g);
      }
    }
  });

  for (const t of DIR_TAGS) {
    it(`${t}: deck entries and eligibility respect give/receive for the real actor`, () => {
      for (const [p0, p1] of PREF_CASES) {
        const couple = coupleWith(t, p0, p1);
        for (const seat of [0, 1] as const) {
          for (const d of eligible(DESIRES, couple, seat)) {
            if (d.tags?.includes(t)) {
              expect(dirAllowed(t, d.dir![t]!, couple.partners[seat], couple.partners[seat === 0 ? 1 : 0]), `${d.id} ${p0}/${p1}`).toBe(true);
            }
          }
        }
        for (let seed = 1; seed <= 15; seed++) {
          const { entries } = buildDeck(couple, ALL_CATEGORIES, 'all', seed);
          for (const e of entries) {
            for (const seat of [0, 1] as const) {
              const item = DESIRE_BY_ID.get(e.itemIds[seat])!;
              if (!item.tags?.includes(t)) continue;
              expect(
                dirAllowed(t, item.dir![t]!, couple.partners[seat], couple.partners[seat === 0 ? 1 : 0]),
                `${item.id} seat ${seat} ${p0}/${p1}`,
              ).toBe(true);
            }
          }
        }
      }
    });
  }

  it('give/receive pairs go to the right partner', () => {
    const couple = coupleWith('oral', 'give', 'receive');
    const { entries } = buildDeck(couple, ALL_CATEGORIES, 'all', 3);
    const oral = entries.filter((e) => e.kind === 'dir' && DESIRE_BY_ID.get(e.itemIds[0])!.tags?.includes('oral'));
    expect(oral.length).toBeGreaterThan(0);
    for (const e of oral) expect(e.giver).toBe(0);
    // sym oral-act items (mutual) need both partners fully 'both'
    expect(entries.some((e) => e.key === 'o09')).toBe(false);
  });
});

describe('secret-yes physical access', () => {
  const FLAGS = ['mobility', 'sensation', 'hands', 'stamina', 'noPenetration'] as const;
  const withAccess = (flags0: readonly AccessFlag[], flags1: readonly AccessFlag[], heat: Heat = 4, apart = false): CoupleSetup => ({
    ...DEFAULT_COUPLE,
    heat,
    apart,
    partners: [
      { ...DEFAULT_COUPLE.partners[0], ...(flags0.length ? { access: [...flags0] } : {}) },
      { ...DEFAULT_COUPLE.partners[1], ...(flags1.length ? { access: [...flags1] } : {}) },
    ],
  });

  it('every needs / forAccess value is valid, and pair halves mirror each other', () => {
    for (const d of DESIRES) {
      for (const role of ['a', 'b'] as const) {
        for (const n of d.needs?.[role] ?? []) expect(NEEDS).toContain(n);
        const f = d.forAccess?.[role];
        if (f) expect(ACCESS_FLAGS).toContain(f);
        expect(d.needs?.[role]?.length ?? 1, `${d.id} empty needs`).toBeGreaterThan(0);
      }
    }
    for (const p of PAIRS_BY_ID.values()) {
      expect(p.give.needs?.a ?? []).toEqual(p.receive.needs?.b ?? []);
      expect(p.give.needs?.b ?? []).toEqual(p.receive.needs?.a ?? []);
      expect(p.give.forAccess?.a).toBe(p.receive.forAccess?.b);
      expect(p.give.forAccess?.b).toBe(p.receive.forAccess?.a);
    }
  });

  it('never deals an item the real actor cannot do, for every flag on each seat, over many seeds', () => {
    for (const flag of FLAGS) {
      for (const seat of [0, 1] as const) {
        for (let seed = 1; seed <= 15; seed++) {
          for (const apart of [false, true]) {
            const flags: [AccessFlag[], AccessFlag[]] = [[], []];
            flags[seat] = [flag];
            const couple = withAccess(flags[0], flags[1], 4, apart);
            const s = init(players, makeSettings({ count: 'all' }, couple), seed, T0);
            for (const e of s.entries) {
              for (const actor of [0, 1] as const) {
                const item = DESIRE_BY_ID.get(e.itemIds[actor])!;
                expect(accessAllowed(item, couple, actor), `${flag} seat ${seat}: ${item.id}`).toBe(true);
              }
            }
          }
        }
      }
    }
  });

  it('plays a full simulated match with access flags set without ever showing a blocked item', () => {
    const couple = withAccess(['mobility', 'hands'], ['sensation', 'stamina', 'noPenetration']);
    let s = init(players, makeSettings({ count: 40 }, couple), 11, T0, 'online');
    for (const seat of [0, 1] as const) {
      s = answerSeatAll(s, seat, (id) => {
        expect(accessAllowed(DESIRE_BY_ID.get(id)!, couple, seat)).toBe(true);
        return 'yes';
      });
    }
    expect(s.phase).toBe('reveal');
  });

  it('forAccess items only appear when the written-for partner has the flag, and appear when they do', () => {
    const access = DESIRES.filter((d) => d.forAccess);
    expect(access.length).toBeGreaterThanOrEqual(40);
    for (const flag of FLAGS) {
      expect(access.filter((d) => d.forAccess?.a === flag || d.forAccess?.b === flag).length, flag).toBeGreaterThanOrEqual(8);
    }
    for (const flag of FLAGS) {
      const none = buildDeck(withAccess([], []), [...ALL_CATEGORIES], 'all', 1).entries;
      for (const e of none) for (const id of e.itemIds) expect(DESIRE_BY_ID.get(id)!.forAccess).toBeUndefined();
      for (const seat of [0, 1] as const) {
        const flags: [AccessFlag[], AccessFlag[]] = [[], []];
        flags[seat] = [flag];
        const couple = withAccess(flags[0], flags[1]);
        const { entries } = buildDeck(couple, [...ALL_CATEGORIES], 'all', 1);
        const written = entries.filter((e) => e.itemIds.some((id) => DESIRE_BY_ID.get(id)!.forAccess));
        expect(written.length, `${flag} seat ${seat}`).toBeGreaterThan(0);
        for (const e of written) {
          for (const actor of [0, 1] as const) {
            const f = DESIRE_BY_ID.get(e.itemIds[actor])!.forAccess;
            if (f?.a) expect(couple.partners[actor].access).toContain(f.a);
            if (f?.b) expect(couple.partners[actor === 0 ? 1 : 0].access).toContain(f.b);
          }
        }
      }
    }
  });

  it('keeps healthy pools with mobility on either partner at every heat', () => {
    const report: string[] = [];
    for (const seat of [0, 1] as const) {
      const flags: [AccessFlag[], AccessFlag[]] = [[], []];
      flags[seat] = ['mobility'];
      for (const heat of [1, 2, 3, 4] as const) {
        for (const apart of [false, true]) {
          const couple = withAccess(flags[0], flags[1], 4, apart);
          const { entries } = buildDeck(couple, [...ALL_CATEGORIES], 'all', 1);
          const n = entries.filter((e) => e.heat === heat).length;
          report.push(`seat${seat} h${heat} ${apart ? 'apart' : 'together'}=${n}`);
          expect(n, `mobility seat ${seat} heat ${heat} apart=${apart}`).toBeGreaterThanOrEqual(apart ? 25 : 45);
        }
      }
    }
    console.log(report.join('\n'));
  });
});

describe('secret-yes polish: envelopes, quiet turns, Locked in, privacy of the reveal', () => {
  it('splits notes into envelopes of 10 and puts a breather only between full envelopes', async () => {
    const { envelopeAt, isBreather, ENVELOPE_SIZE } = await import('../src/games/secret-yes/envelopes');
    expect(ENVELOPE_SIZE).toBe(10);
    expect(envelopeAt(0, 40)).toEqual({ n: 1, count: 4, pos: 1, size: 10 });
    expect(envelopeAt(11, 40)).toEqual({ n: 2, count: 4, pos: 2, size: 10 });
    expect(envelopeAt(39, 40)).toEqual({ n: 4, count: 4, pos: 10, size: 10 });
    // A short last envelope.
    expect(envelopeAt(84, 87)).toEqual({ n: 9, count: 9, pos: 5, size: 7 });
    expect(envelopeAt(3, 5)).toEqual({ n: 1, count: 1, pos: 4, size: 5 });
    // Out-of-range indexes clamp (the "all sorted" screen asks for index === total).
    expect(envelopeAt(40, 40).n).toBe(4);
    const breathers = Array.from({ length: 41 }, (_, i) => i).filter((i) => isBreather(i, 40));
    expect(breathers).toEqual([10, 20, 30]);
    expect([0, 5, 20].filter((i) => isBreather(i, 20))).toEqual([]);
    expect(isBreather(10, 20)).toBe(true);
  });

  it('marks answering and the reveal as quiet so no "Your turn!" banner fires mid-notes', () => {
    let s = init(players, makeSettings({ count: 20 }, { heat: 4 }), 8, T0, 'online');
    expect(summary(publicView(s)).quiet).toBe(true);
    s = answerSeatAll(s, 0, () => 'yes');
    // Only seat 1 is left to act: that alone must not raise a turn banner on their phone.
    const mid = summary(publicView(s));
    expect(mid.toAct).toEqual([1]);
    expect(mid.quiet).toBe(true);
    s = answerSeatAll(s, 1, () => 'yes');
    expect(s.phase).toBe('reveal');
    expect(summary(publicView(s)).quiet).toBe(true);
  });

  it('one phone: keeps the partner who locked in on their Locked in view before the hand-over (lingerMs)', () => {
    let s = init(players, makeSettings({ count: 20 }, { heat: 4 }), 9, T0, 'pass');
    expect(summary(publicView(s)).lingerMs).toBeGreaterThanOrEqual(1000);
    s = answerSeatAll(s, 0, () => 'maybe');
    const sum = summary(publicView(s));
    expect(sum.passTo).toBe(1);
    expect(sum.lingerMs).toBeGreaterThanOrEqual(1000);
    // What partner 0 sees during the linger: no private view (the UI shows "Locked in"), done flag set.
    expect(privateView(s, 0)).toBeNull();
    expect(publicView(s).done).toEqual([true, false]);
  });

  it("never shows one partner's answer to the other, before or after the reveal", () => {
    let s = init(players, makeSettings({ count: 20 }, { heat: 4 }), 21, T0, 'online');
    // Seat 0 answers No to everything; seat 1 then sees none of it on the same entries.
    s = answerSeatAll(s, 0, () => 'no');
    for (let i = 0; i < s.entries.length; i++) {
      const q = privateView(s, 1)!;
      expect(q.choice).toBeNull();
      const pubJson = JSON.stringify(publicView(s));
      expect(pubJson).not.toMatch(/"(yes|maybe|no)"/);
      s = must(s, 1, { t: 'answer', itemId: q.itemId!, choice: 'yes' });
    }
    s = must(s, 1, { t: 'lock' });
    expect(s.phase).toBe('reveal');
    const pub = publicView(s);
    expect(pub.matches).toEqual([]);
    expect(pub.privateCount).toBe(s.entries.length);
    // The answers are purged from state once the reveal is computed, and no view carries a choice.
    expect(s.answers).toEqual([[], []]);
    expect(privateView(s, 0)).toBeNull();
    expect(privateView(s, 1)).toBeNull();
    expect(Object.keys(pub).sort()).toEqual(
      ['answered', 'done', 'endReason', 'gone', 'matches', 'mode', 'passTurn', 'phase', 'privateCount', 'tonight', 'total'].sort(),
    );
  });

  it('results helpers: sealed count line and filled match text', async () => {
    const { sealedLine, matchText } = await import('../src/games/secret-yes/results');
    expect(sealedLine(0)).toMatch(/nothing stayed sealed/i);
    expect(sealedLine(1)).toMatch(/^1 note stayed sealed/);
    expect(sealedLine(7)).toMatch(/^7 notes stayed sealed/);
    const pair = [...PAIRS_BY_ID.values()][0]!;
    const couple = { ...DEFAULT_COUPLE, partners: [{ ...DEFAULT_COUPLE.partners[0], name: 'Rae' }, { ...DEFAULT_COUPLE.partners[1], name: 'Kit' }] as CoupleSetup['partners'] };
    const text = matchText({ key: `${pair.pairId}:1`, tier: 'yes', itemId: pair.give.id, giver: 1 }, couple);
    expect(text).not.toMatch(/[{}]/);
    expect(text.length).toBeGreaterThan(5);
  });
});
