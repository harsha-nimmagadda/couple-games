import { describe, expect, it } from 'vitest';
import {
  accessAllowed,
  ACCESS_FLAGS,
  DEFAULT_COUPLE,
  dirAllowed,
  DIR_TAGS,
  eligible,
  parseCouple,
  LIMITS,
  NEEDS,
  PROPS,
  TOKENS,
  type Body,
  type AccessFlag,
  type CoupleSetup,
  type Heat,
  type LimitTag,
  type Pronoun,
  type PropTag,
} from '../src/couple';
import { makeRng } from '../src/games/rng';
import type { PlayerInfo } from '../src/games/types';
import { jsonSize } from '../src/games/util';
import game from '../src/games/know-me';
import {
  apply,
  guesserOf,
  init,
  leave,
  parseAction,
  parseView,
  privateView,
  publicView,
  scheduledHeat,
  summary,
  TEXT_MAX,
  type AnswerValue,
  type KnowMeAction,
  type KnowMeSettings,
  type KnowMeState,
} from '../src/games/know-me/engine';
import { FORFEIT_BY_ID, FORFEITS } from '../src/games/know-me/forfeits';
import { QUESTION_BY_ID, QUESTIONS, type QuestionType } from '../src/games/know-me/questions';
import { MatchRunner } from '../src/shell/runner';

const T0 = 1_000_000;
const players: PlayerInfo[] = [
  { seat: 0, name: 'Alex', kind: 'human' },
  { seat: 1, name: 'Sam', kind: 'human' },
];

function must(s: KnowMeState, seat: number, a: KnowMeAction, now = T0): KnowMeState {
  const next = apply(s, seat, a, now);
  expect(next, `${JSON.stringify(a)} by ${seat} in ${s.phase}`).not.toBeNull();
  return next!;
}

function makeSettings(overrides: Partial<KnowMeSettings> = {}, coupleOverrides: Partial<CoupleSetup> = {}): KnowMeSettings {
  return {
    rounds: 16,
    ramp: true,
    forfeits: 'end',
    ...overrides,
    couple: {
      ...DEFAULT_COUPLE,
      ...coupleOverrides,
    },
  };
}

function sampleAnswer(qType: QuestionType, alt = false): AnswerValue {
  switch (qType) {
    case 'mc':
      return alt ? 2 : 1;
    case 'tot':
      return alt ? 1 : 0;
    case 'scale':
      return alt ? 4 : 2;
    case 'text':
      return alt ? 'Late night pizza' : 'Morning coffee';
  }
}

function playRoundOutcome(s: KnowMeState, correct: boolean): KnowMeState {
  const qType = s.question!.qType;
  const sub = s.subject;
  const gue = guesserOf(sub);
  const ans = sampleAnswer(qType, false);
  s = must(s, sub, { t: 'answer', v: ans });
  const gVal = sampleAnswer(qType, !correct);
  s = must(s, gue, { t: 'guess', v: gVal });
  if (qType === 'text') {
    s = must(s, sub, { t: 'judge', ok: correct });
  }
  return s;
}

describe('know-me content sanity', () => {
  it('has unique ids and at least 80 questions per heat level across all 4 types', () => {
    const qIds = QUESTIONS.map((q) => q.id);
    expect(new Set(qIds).size).toBe(QUESTIONS.length);
    for (const h of [1, 2, 3, 4] as const) {
      const atHeat = QUESTIONS.filter((q) => q.heat === h);
      expect(atHeat.length).toBeGreaterThanOrEqual(80);
      for (const qType of ['mc', 'tot', 'scale', 'text'] as const) {
        expect(atHeat.filter((q) => q.qType === qType).length).toBeGreaterThanOrEqual(15);
      }
      expect(atHeat.filter((q) => q.where === 'apart').length).toBeGreaterThanOrEqual(8);
    }
    for (const q of QUESTIONS) {
      if (q.qType === 'mc') {
        expect(q.options?.length, `${q.id} mc options`).toBe(4);
        q.options!.forEach((opt) => expect(opt.trim().length).toBeGreaterThan(0));
      } else if (q.qType === 'tot') {
        expect(q.options?.length, `${q.id} tot options`).toBe(2);
        q.options!.forEach((opt) => expect(opt.trim().length).toBeGreaterThan(0));
      } else if (q.qType === 'scale') {
        expect(q.low?.trim().length, `${q.id} scale low`).toBeGreaterThan(0);
        expect(q.high?.trim().length, `${q.id} scale high`).toBeGreaterThan(0);
      }
    }
  });

  it('has enough eligible content per heat for a default couple (no props, no limits), together and apart', () => {
    for (const apart of [false, true]) {
      for (const h of [1, 2, 3, 4] as const) {
        const couple = { ...DEFAULT_COUPLE, heat: h, apart, limits: [], props: [] };
        const opts = { heat: h, minHeat: h };
        const qs = eligible(QUESTIONS, couple, 0, opts);
        expect(qs.length, `questions heat ${h} apart=${apart}`).toBeGreaterThanOrEqual(100);
        for (const qType of ['mc', 'tot', 'scale', 'text'] as const) {
          expect(qs.filter((q) => q.qType === qType).length, `${qType} heat ${h} apart=${apart}`).toBeGreaterThanOrEqual(20);
        }
        expect(eligible(FORFEITS, couple, 0, opts).length, `forfeits heat ${h} apart=${apart}`).toBeGreaterThanOrEqual(apart ? 20 : 30);
      }
    }
  });

  it('has unique ids and at least 25 forfeits per heat level with apart variants', () => {
    const fIds = FORFEITS.map((f) => f.id);
    expect(new Set(fIds).size).toBe(FORFEITS.length);
    for (const id of fIds) {
      expect(QUESTION_BY_ID.has(id)).toBe(false);
    }
    for (const h of [1, 2, 3, 4] as const) {
      const atHeat = FORFEITS.filter((f) => f.heat === h);
      expect(atHeat.length).toBeGreaterThanOrEqual(25);
      const apart = atHeat.filter((f) => f.where === 'apart');
      expect(apart.length).toBeGreaterThanOrEqual(Math.ceil(atHeat.length / 3));
    }
  });

  it('uses only known template tokens and enforces body constraints for clit tokens', () => {
    const known = new Set<string>(TOKENS);
    const checkText = (id: string, text: string, body?: { a?: Body; b?: Body }) => {
      const matches = [...text.matchAll(/\{([^}]+)\}/g)];
      for (const m of matches) {
        const tok = m[1]!;
        expect(known.has(tok), `Unknown token {${tok}} in ${id}`).toBe(true);
        if (tok === 'a:clit') expect(body?.a, `${id} uses {a:clit} without body.a === 'vulva'`).toBe('vulva');
        if (tok === 'b:clit') expect(body?.b, `${id} uses {b:clit} without body.b === 'vulva'`).toBe('vulva');
      }
    };

    for (const q of QUESTIONS) {
      expect(q.text.trim().length).toBeGreaterThan(10);
      checkText(q.id, q.text, q.body);
      for (const opt of q.options ?? []) checkText(q.id, opt, q.body);
      if (q.low) checkText(q.id, q.low, q.body);
      if (q.high) checkText(q.id, q.high, q.body);
    }
    for (const f of FORFEITS) {
      expect(f.text.trim().length).toBeGreaterThan(10);
      checkText(f.id, f.text, f.body);
    }
  });
});

describe('know-me hidden info & scoring', () => {
  it('never exposes secret answer in publicView or guesser privateView before reveal', () => {
    let s = init(players, makeSettings({ rounds: 10, ramp: false }, { heat: 4 }), 11, T0);
    expect(s.phase).toBe('answer');
    expect(publicView(s).subjectAnswer).toBeNull();
    expect(privateView(s, 0)).toBeNull();
    expect(privateView(s, 1)).toBeNull();
    expect(summary(publicView(s)).passTo).toBe(0);

    // Subject (0) answers
    const qType = s.question!.qType;
    const secret = qType === 'text' ? 'Secret strawberry kiss' : sampleAnswer(qType, false);
    s = must(s, 0, { t: 'answer', v: secret });
    expect(s.phase).toBe('guess');

    const pubGuess = publicView(s);
    const privSubject = privateView(s, 0);
    const privGuesser = privateView(s, 1);

    expect(pubGuess.subjectAnswer).toBeNull();
    expect(pubGuess.guesserAnswer).toBeNull();
    expect(pubGuess.correct).toBeNull();
    expect(privGuesser).toBeNull();
    expect(privSubject).toEqual({ myAnswer: secret });
    expect(JSON.stringify(pubGuess)).not.toContain(String(secret));
    expect(summary(pubGuess).passTo).toBe(1);
    expect(summary(pubGuess).toAct).toEqual([1]);
  });

  it('scores mc, tot, scale, and text (with free-text judging) accurately and alternates roles', () => {
    // Use seed 1..50 to find at least one question of each type and verify exact scoring
    const seenTypes = new Set<QuestionType>();
    for (let seed = 1; seed <= 80 && seenTypes.size < 4; seed++) {
      let s = init(players, makeSettings({ rounds: 10, ramp: false }, { heat: 4 }), seed, T0);
      for (let r = 1; r <= 10 && seenTypes.size < 4; r++) {
        const qType = s.question!.qType;
        seenTypes.add(qType);
        const sub = s.subject;
        const gue = guesserOf(sub);
        expect(sub).toBe((r - 1) % 2);

        const beforeScore = s.scores[gue];
        const beforeMiss = s.misses[gue];

        if (r % 2 === 1) {
          // Correct guess
          s = playRoundOutcome(s, true);
          expect(s.phase).toBe('reveal');
          expect(s.correct).toBe(true);
          expect(s.scores[gue]).toBe(beforeScore + 1);
          expect(s.misses[gue]).toBe(beforeMiss);
          expect(publicView(s).subjectAnswer).not.toBeNull();
        } else {
          // Wrong guess
          s = playRoundOutcome(s, false);
          expect(s.phase).toBe('reveal');
          expect(s.correct).toBe(false);
          expect(s.scores[gue]).toBe(beforeScore);
          expect(s.misses[gue]).toBe(beforeMiss + 1);
        }
        s = must(s, sub, { t: 'next' });
      }
    }
    expect(seenTypes.size).toBe(4);
  });

  it('requires subject to judge free-text guesses as Close enough? Yes/No', () => {
    // Find a seed whose round 1 is 'text'
    let textSeed = 1;
    while (textSeed < 200) {
      const s0 = init(players, makeSettings({ rounds: 10, ramp: false }, { heat: 4 }), textSeed, T0);
      if (s0.question?.qType === 'text') break;
      textSeed++;
    }
    let s = init(players, makeSettings({ rounds: 10, ramp: false }, { heat: 4 }), textSeed, T0);
    expect(s.question!.qType).toBe('text');

    s = must(s, 0, { t: 'answer', v: 'Paris in autumn' });
    s = must(s, 1, { t: 'guess', v: 'Paris' });
    expect(s.phase).toBe('judge');
    expect(summary(publicView(s)).toAct).toEqual([0]);
    expect(summary(publicView(s)).passTo).toBeNull();
    expect(publicView(s).subjectAnswer).toBe('Paris in autumn');
    expect(publicView(s).guesserAnswer).toBe('Paris');

    // Guesser cannot judge!
    expect(apply(s, 1, { t: 'judge', ok: true }, T0)).toBeNull();

    // Subject accepts as close enough
    s = must(s, 0, { t: 'judge', ok: true });
    expect(s.phase).toBe('reveal');
    expect(s.correct).toBe(true);
    expect(s.scores).toEqual([0, 1]);
  });

  it('supports skip in answer (replacement question), guess (miss), and forfeit', () => {
    let s = init(players, makeSettings({ rounds: 10, forfeits: 'every3' }, { heat: 2 }), 5, T0);
    const firstId = s.question!.id;
    // Non-subject cannot skip in answer
    expect(apply(s, 1, { t: 'skip' }, T0)).toBeNull();
    // Subject skips -> gets new question, same round
    s = must(s, 0, { t: 'skip' });
    expect(s.phase).toBe('answer');
    expect(s.round).toBe(1);
    expect(s.question!.id).not.toBe(firstId);

    // Subject answers, guesser skips -> miss + reveal
    s = must(s, 0, { t: 'answer', v: sampleAnswer(s.question!.qType, false) });
    s = must(s, 1, { t: 'skip' });
    expect(s.phase).toBe('reveal');
    expect(s.correct).toBe(false);
    expect(s.guesserAnswer).toBeNull();
    expect(s.misses).toEqual([0, 1]);
  });
});

describe('know-me forfeit scheduling', () => {
  it('triggers forfeit every 3 misses for the missing player in every3 mode', () => {
    let s = init(players, makeSettings({ rounds: 10, ramp: false, forfeits: 'every3' }, { heat: 3 }), 12, T0);

    // Play 6 rounds: seat 0 is subject in rounds 1, 3, 5 (so seat 1 guesses 3 times and misses 3 times).
    // Seat 1 is subject in rounds 2, 4, 6 (seat 0 guesses correctly).
    for (let r = 1; r <= 6; r++) {
      const seat1Guesses = s.subject === 0;
      s = playRoundOutcome(s, !seat1Guesses);
      if (r < 5) {
        expect(publicView(s).forfeitPending).toBe(false);
        s = must(s, 0, { t: 'next' });
        expect(s.phase).toBe('answer');
      } else if (r === 5) {
        // Seat 1 just hit 3 misses!
        expect(s.misses).toEqual([0, 3]);
        expect(publicView(s).forfeitPending).toBe(true);
        s = must(s, 0, { t: 'next' });
        expect(s.phase).toBe('forfeit');
        expect(s.forfeit?.target).toBe(1);
        expect(FORFEIT_BY_ID.has(s.forfeit!.id)).toBe(true);
        // Non-target cannot skip forfeit, but either can tap done
        expect(apply(s, 0, { t: 'skip' }, T0)).toBeNull();
        s = must(s, 1, { t: 'done' });
        expect(s.forfeitsDone).toEqual([0, 1]);
        expect(s.phase).toBe('answer');
        expect(s.round).toBe(6);
      }
    }
  });

  it('triggers forfeit at the end for the loser (or both on a tie with misses) and skips on 0 misses', () => {
    // Case A: Seat 1 loses (0 correct vs 5 correct for Seat 0) -> Seat 1 draws forfeit at the end
    let sLose = init(players, makeSettings({ rounds: 10, ramp: false, forfeits: 'end' }, { heat: 2 }), 3, T0);
    for (let r = 1; r <= 10; r++) {
      const seat0Guesses = sLose.subject === 1;
      sLose = playRoundOutcome(sLose, seat0Guesses);
      expect(sLose.phase).toBe('reveal');
      if (r < 10) {
        expect(publicView(sLose).forfeitPending).toBe(false);
        sLose = must(sLose, 0, { t: 'next' });
        expect(sLose.phase).toBe('answer');
      }
    }
    expect(sLose.scores).toEqual([5, 0]);
    expect(sLose.misses).toEqual([0, 5]);
    expect(publicView(sLose).forfeitPending).toBe(true);
    sLose = must(sLose, 0, { t: 'next' });
    expect(sLose.phase).toBe('forfeit');
    expect(sLose.forfeit?.target).toBe(1);
    sLose = must(sLose, 1, { t: 'done' });
    expect(sLose.phase).toBe('over');
    expect(sLose.endReason).toBe('rounds');
    expect(summary(publicView(sLose)).outcome!.winners).toEqual([0]);

    // Case B: Perfect game (0 misses each) -> no forfeit at the end
    let sPerfect = init(players, makeSettings({ rounds: 10, ramp: false, forfeits: 'end' }, { heat: 2 }), 3, T0);
    for (let r = 1; r <= 10; r++) {
      sPerfect = playRoundOutcome(sPerfect, true);
      if (r < 10) sPerfect = must(sPerfect, 0, { t: 'next' });
    }
    expect(publicView(sPerfect).forfeitPending).toBe(false);
    sPerfect = must(sPerfect, 0, { t: 'next' });
    expect(sPerfect.phase).toBe('over');
    expect(summary(publicView(sPerfect)).outcome!.winners).toEqual([0, 1]);

    // Case C: Tie with misses (both miss all 5) -> both draw forfeits in sequence
    let sTie = init(players, makeSettings({ rounds: 10, ramp: false, forfeits: 'end' }, { heat: 2 }), 3, T0);
    for (let r = 1; r <= 10; r++) {
      sTie = playRoundOutcome(sTie, false);
      if (r < 10) sTie = must(sTie, 0, { t: 'next' });
    }
    expect(publicView(sTie).forfeitPending).toBe(true);
    sTie = must(sTie, 0, { t: 'next' });
    expect(sTie.phase).toBe('forfeit');
    expect(sTie.forfeit?.target).toBe(0);
    sTie = must(sTie, 0, { t: 'done' });
    expect(sTie.phase).toBe('forfeit');
    expect(sTie.forfeit?.target).toBe(1);
    sTie = must(sTie, 1, { t: 'skip' });
    expect(sTie.phase).toBe('over');
    expect(sTie.forfeitsDone).toEqual([1, 0]);
    expect(sTie.forfeitsSkipped).toEqual([0, 1]);
  });
});

describe('know-me filters, validation, and runner', () => {
  it('filters questions and forfeits accurately over 200 random couple setups', () => {
    const allLimits = LIMITS.map((l) => l.id);
    const allProps = PROPS.map((p) => p.id);
    const bodies: Body[] = ['penis', 'vulva'];
    const pronouns: Pronoun[] = ['he', 'she', 'they'];

    for (let seed = 1; seed <= 200; seed++) {
      const r = makeRng(seed * 7919);
      const limits: LimitTag[] = allLimits.filter(() => r.int(3) === 0);
      const props: PropTag[] = allProps.filter(() => r.int(2) === 0);
      const maxHeat = (1 + r.int(4)) as Heat;
      const apart = r.int(2) === 0;
      const couple: CoupleSetup = {
        partners: [
          { name: 'A', body: bodies[r.int(2)]!, pronoun: pronouns[r.int(3)]! },
          { name: 'B', body: bodies[r.int(2)]!, pronoun: pronouns[r.int(3)]! },
        ],
        heat: maxHeat,
        words: r.int(2) === 0 ? 'tasteful' : 'dirty',
        limits,
        props,
        apart,
        safeword: 'Red',
      };

      const limitSet = new Set(limits);
      const propSet = new Set(props);
      let s = init(players, makeSettings({ rounds: 10, ramp: r.int(2) === 0, forfeits: 'every3' }, couple), seed, T0);
      let guard = 0;
      while (s.phase !== 'over' && guard++ < 40) {
        if (s.phase === 'answer') {
          const q = QUESTION_BY_ID.get(s.question!.id)!;
          const actor = s.subject;
          expect(q.heat).toBeLessThanOrEqual(maxHeat);
          for (const tag of q.tags ?? []) expect(limitSet.has(tag)).toBe(false);
          for (const prop of q.props ?? []) expect(propSet.has(prop)).toBe(true);
          if (apart) expect(q.where).not.toBe('together');
          else expect(q.where).not.toBe('apart');
          if (q.body?.a) expect(q.body.a).toBe(couple.partners[actor].body);
          if (q.body?.b) expect(q.body.b).toBe(couple.partners[guesserOf(actor)].body);

          s = playRoundOutcome(s, r.int(3) === 0);
          s = must(s, 0, { t: 'next' });
        } else if (s.phase === 'forfeit') {
          const f = FORFEIT_BY_ID.get(s.forfeit!.id)!;
          const target = s.forfeit!.target;
          expect(f.heat).toBeLessThanOrEqual(maxHeat);
          for (const tag of f.tags ?? []) expect(limitSet.has(tag)).toBe(false);
          for (const prop of f.props ?? []) expect(propSet.has(prop)).toBe(true);
          if (apart) expect(f.where).not.toBe('together');
          else expect(f.where).not.toBe('apart');
          if (f.body?.a) expect(f.body.a).toBe(couple.partners[target].body);
          if (f.body?.b) expect(f.body.b).toBe(couple.partners[guesserOf(target)].body);

          s = must(s, target, { t: 'done' });
        }
      }
      expect(s.phase).toBe('over');
    }
  });

  it('parseAction cleans free text and rejects malformed actions and views', () => {
    // Free text cleaning
    const cleaned = parseAction({ t: 'answer', v: '  Hello\u200b\u202e   world\n!  ' });
    expect(cleaned).toEqual({ t: 'answer', v: 'Hello world !' });
    const capped = parseAction({ t: 'guess', v: 'x'.repeat(TEXT_MAX + 30) });
    expect(capped).toEqual({ t: 'guess', v: 'x'.repeat(TEXT_MAX) });

    for (const bad of [
      null,
      'next',
      {},
      { t: 'answer', v: '' },
      { t: 'answer', v: '   \u200b\t  ' },
      { t: 'answer', v: -1 },
      { t: 'answer', v: 6 },
      { t: 'guess', v: 2.5 },
      { t: 'judge', ok: 'yes' },
      { t: 'unknown' },
    ]) {
      expect(parseAction(bad)).toBeNull();
    }

    // Wrong answer type for current question rejected by apply
    const s = init(players, makeSettings({ rounds: 10 }, { heat: 4 }), 1, T0);
    if (s.question!.qType === 'mc') {
      expect(apply(s, 0, { t: 'answer', v: 'text' }, T0)).toBeNull();
      expect(apply(s, 0, { t: 'answer', v: 4 }, T0)).toBeNull();
    }

    // parseView validation & leak rejection
    const qType = s.question!.qType;
    const sGuess = must(s, 0, { t: 'answer', v: sampleAnswer(qType, false) });
    const goodSubjectView = JSON.parse(JSON.stringify({ pub: publicView(sGuess), priv: privateView(sGuess, 0) }));
    const goodGuesserView = JSON.parse(JSON.stringify({ pub: publicView(sGuess), priv: privateView(sGuess, 1) }));
    expect(parseView(goodSubjectView)).toEqual(goodSubjectView);
    expect(parseView(goodGuesserView)).toEqual(goodGuesserView);
    expect(jsonSize(goodSubjectView.pub)).toBeLessThanOrEqual(24 * 1024);
    expect(jsonSize(goodSubjectView.priv)).toBeLessThanOrEqual(4 * 1024);

    const reject = (mutate: (v: any) => void) => {
      const v = structuredClone(goodSubjectView);
      mutate(v);
      expect(parseView(v)).toBeNull();
    };
    reject((v) => (v.pub.phase = 'bogus'));
    reject((v) => (v.pub.subject = 2));
    reject((v) => (v.pub.guesser = 0)); // must be opposite of subject
    reject((v) => (v.pub.subjectAnswer = 1)); // leak in guess phase!
    reject((v) => (v.pub.question.id = 'nonexistent'));
    reject((v) => (v.pub.scores = [0]));
    reject((v) => (v.priv = { myAnswer: 'x'.repeat(TEXT_MAX * 5) }));
    expect(parseView(null)).toBeNull();

    // priv rejected outside guess phase
    const answerView = JSON.parse(JSON.stringify({ pub: publicView(s), priv: { myAnswer: 1 } }));
    expect(parseView(answerView)).toBeNull();
  });

  it('plays full matches through MatchRunner in pass and online modes and handles leave()', () => {
    for (const mode of ['pass', 'online'] as const) {
      for (const forfeits of ['end', 'every3'] as const) {
        const settings = makeSettings({ rounds: 10, ramp: true, forfeits }, { heat: 4 });
        const r = new MatchRunner(game, players, settings, { manual: true, now: () => T0, seed: 42, mode });
        let guard = 0;
        while (!r.over && guard++ < 150) {
          expect(parseView(JSON.parse(JSON.stringify(r.view(0))))).not.toBeNull();
          expect(parseView(JSON.parse(JSON.stringify(r.view(1))))).not.toBeNull();
          const pub = r.view(null).pub as ReturnType<typeof publicView>;
          if (pub.phase === 'answer') {
            expect(r.view(pub.guesser).priv).toBeNull();
            expect(pub.subjectAnswer).toBeNull();
            expect(r.submit(pub.subject, { t: 'answer', v: sampleAnswer(pub.question!.qType, false) })).toBe(true);
          } else if (pub.phase === 'guess') {
            expect(r.view(pub.guesser).priv).toBeNull();
            expect(pub.subjectAnswer).toBeNull();
            expect(r.submit(pub.guesser, { t: 'guess', v: sampleAnswer(pub.question!.qType, guard % 3 !== 0) })).toBe(true);
          } else if (pub.phase === 'judge') {
            expect(r.submit(pub.subject, { t: 'judge', ok: guard % 2 === 0 })).toBe(true);
          } else if (pub.phase === 'reveal') {
            expect(r.submit(pub.subject, { t: 'next' })).toBe(true);
          } else if (pub.phase === 'forfeit') {
            expect(r.submit(pub.forfeit!.target, { t: 'done' })).toBe(true);
          }
        }
        expect(r.over).toBe(true);
        const sum = r.summary();
        expect(sum.outcome).not.toBeNull();
        r.stop();
      }
    }

    // leave() mid-match ends gracefully and reveals any in-flight answer
    let s = init(players, makeSettings({ rounds: 10 }, { heat: 2 }), 9, T0);
    s = must(s, 0, { t: 'answer', v: sampleAnswer(s.question!.qType, false) });
    const left = leave(s, 1, T0)!;
    expect(left.phase).toBe('over');
    expect(left.endReason).toBe('left');
    expect(left.gone).toEqual([false, true]);
    expect(parseView(JSON.parse(JSON.stringify({ pub: publicView(left), priv: privateView(left, 0) })))).not.toBeNull();
  });

  it('game definition flags, ramp helper, and settings parsing match spec', () => {
    expect(game.id).toBe('know-me');
    expect(game.order).toBe(60);
    expect(game.minPlayers).toBe(2);
    expect(game.maxPlayers).toBe(2);
    expect(game.passAndPlay).toBe(true);
    expect(game.hiddenInfo).toBe(true);
    expect(scheduledHeat(1, 16, 4, true)).toBe(1);
    expect(scheduledHeat(16, 16, 4, true)).toBe(4);
    expect(scheduledHeat(1, 16, 4, false)).toBe(4);
    expect(game.settings.parse({ rounds: 99, ramp: 'nope', forfeits: 'bad', couple: null })).toEqual(game.settings.defaults);
  });
});

describe('know-me give/receive directions', () => {
  const DIRS = ['ab', 'ba', 'mutual', 'talk'];
  const items = [
    ...QUESTIONS.map((c) => ({ pool: 'q', c })),
    ...FORFEITS.map((c) => ({ pool: 'f', c })),
  ];

  it('every directional tag has an explicit valid dir', () => {
    for (const { c } of items) {
      for (const t of c.tags ?? []) {
        if (!(DIR_TAGS as readonly string[]).includes(t)) continue;
        expect(DIRS, `${c.id} ${t}`).toContain((c.dir as Record<string, string> | undefined)?.[t]);
      }
    }
  });

  it('questions are talk-only', () => {
    for (const q of QUESTIONS) for (const d of Object.values(q.dir ?? {})) expect(d).toBe('talk');
  });

  it('eligible items pass dirAllowed for the real actor under varied prefs', () => {
    const pools = [
      { name: 'questions', cards: QUESTIONS },
      { name: 'forfeits', cards: FORFEITS },
    ];
    for (const tag of DIR_TAGS) {
      for (const actor of [0, 1] as const) {
        const other = (1 - actor) as 0 | 1;
        const variants: Array<[string, string]> = [
          ['give', 'receive'],
          ['receive', 'give'],
          ['none', 'both'],
          ['both', 'none'],
          ['both', 'both'],
        ];
        for (const [pa, pb] of variants) {
          const prefs: Record<number, Record<string, string>> = { [actor]: { [tag]: pa! }, [other]: { [tag]: pb! } };
          const couple = parseCouple({
            ...DEFAULT_COUPLE,
            heat: 4,
            partners: [
              { ...DEFAULT_COUPLE.partners[0], prefs: prefs[0] },
              { ...DEFAULT_COUPLE.partners[1], prefs: prefs[1] },
            ],
          });
          for (const { name, cards } of pools) {
            for (const h of [1, 2, 3, 4] as Heat[]) {
              for (const c of eligible(cards, couple, actor, { heat: h, minHeat: h })) {
                for (const t of c.tags ?? []) {
                  if (!(DIR_TAGS as readonly string[]).includes(t)) continue;
                  const d = (c.dir as Record<string, 'ab' | 'ba' | 'mutual' | 'talk'>)[t]!;
                  expect(
                    dirAllowed(t as (typeof DIR_TAGS)[number], d, couple.partners[actor], couple.partners[other]),
                    `${name} ${c.id} ${t}/${d} actor ${actor} ${pa}/${pb}`,
                  ).toBe(true);
                }
              }
            }
          }
        }
      }
    }
  });

  it('drawn forfeits and questions respect prefs for the real actor', () => {
    for (let seed = 1; seed <= 25; seed++) {
      for (const actor of [0, 1] as const) {
        const prefs = Object.fromEntries(DIR_TAGS.map((t) => [t, 'give']));
        const rprefs = Object.fromEntries(DIR_TAGS.map((t) => [t, 'receive']));
        const couple = parseCouple({
          ...DEFAULT_COUPLE,
          heat: 4,
          partners: [
            { ...DEFAULT_COUPLE.partners[0], prefs: actor === 0 ? prefs : rprefs },
            { ...DEFAULT_COUPLE.partners[1], prefs: actor === 0 ? rprefs : prefs },
          ],
        });
        let s = init(players, makeSettings({ rounds: 10, forfeits: 'every3' }, couple), seed, T0);
        let guard = 0;
        while (s.phase !== 'over' && guard++ < 40) {
          const id = s.phase === 'answer' ? s.question!.id : s.phase === 'forfeit' ? s.forfeit!.id : null;
          const seat = s.phase === 'answer' ? s.subject : s.phase === 'forfeit' ? s.forfeit!.target : 0;
          if (id) {
            const c = QUESTION_BY_ID.get(id) ?? FORFEIT_BY_ID.get(id)!;
            for (const t of c.tags ?? []) {
              if (!(DIR_TAGS as readonly string[]).includes(t)) continue;
              const d = (c.dir as Record<string, 'ab' | 'ba' | 'mutual' | 'talk'>)[t]!;
              expect(dirAllowed(t as (typeof DIR_TAGS)[number], d, couple.partners[seat], couple.partners[1 - seat])).toBe(true);
            }
          }
          if (s.phase === 'forfeit') s = must(s, seat, { t: 'done' });
          else {
            s = playRoundOutcome(s, guard % 2 === 0);
            s = must(s, 0, { t: 'next' });
          }
        }
      }
    }
  });
});

describe('know-me physical access', () => {
  const withAccess = (heat: Heat, apart: boolean, a0: AccessFlag[], a1: AccessFlag[]): CoupleSetup => ({
    ...DEFAULT_COUPLE,
    heat,
    apart,
    limits: [],
    props: [],
    partners: [
      { ...DEFAULT_COUPLE.partners[0], access: a0 },
      { ...DEFAULT_COUPLE.partners[1], access: a1 },
    ],
  });
  const all = [...QUESTIONS, ...FORFEITS];

  it('uses only valid needs and forAccess values', () => {
    for (const c of all) {
      for (const role of ['a', 'b'] as const) {
        for (const n of c.needs?.[role] ?? []) expect(NEEDS, `${c.id} need ${n}`).toContain(n);
        const fa = c.forAccess?.[role];
        if (fa) expect(ACCESS_FLAGS, `${c.id} forAccess ${fa}`).toContain(fa);
      }
    }
    expect(QUESTIONS.filter((q) => q.forAccess).length).toBeGreaterThanOrEqual(30);
    expect(FORFEITS.filter((f) => f.forAccess).length).toBeGreaterThanOrEqual(40);
  });

  it('never draws an item the real actor cannot do, over full simulated matches', () => {
    for (const flag of ACCESS_FLAGS) {
      for (const seat of [0, 1] as const) {
        for (let seed = 1; seed <= 12; seed++) {
          const acc: [AccessFlag[], AccessFlag[]] = seat === 0 ? [[flag], []] : [[], [flag]];
          const couple = withAccess(4, seed % 2 === 0, acc[0], acc[1]);
          let s = init(players, makeSettings({ rounds: 10, ramp: seed % 3 === 0, forfeits: 'every3' }, couple), seed, T0);
          let guard = 0;
          while (s.phase !== 'over' && guard++ < 80) {
            if (s.phase === 'answer') {
              const q = QUESTION_BY_ID.get(s.question!.id)!;
              expect(accessAllowed(q, couple, s.subject), `${q.id} flag ${flag} seat ${seat}`).toBe(true);
              s = playRoundOutcome(s, false);
              s = must(s, 0, { t: 'next' });
            } else if (s.phase === 'forfeit') {
              const f = FORFEIT_BY_ID.get(s.forfeit!.id)!;
              expect(accessAllowed(f, couple, s.forfeit!.target), `${f.id} flag ${flag} seat ${seat}`).toBe(true);
              s = must(s, s.forfeit!.target, { t: 'done' });
            } else {
              s = must(s, 0, { t: 'next' });
            }
          }
          expect(s.phase).toBe('over');
        }
      }
    }
  });

  it('forAccess items only show for the partner with the flag, and exist when they have it', () => {
    for (const flag of ACCESS_FLAGS) {
      for (const heat of [1, 2, 3, 4] as const) {
        const none = withAccess(heat, false, [], []);
        const opts = { heat, minHeat: heat };
        for (const actor of [0, 1] as const) {
          for (const c of eligible(all, none, actor, opts)) expect(c.forAccess, c.id).toBeUndefined();
        }
        for (const apart of [false, true]) {
          const has = withAccess(heat, apart, [flag], [flag]);
          const forFlag = (c: { forAccess?: { a?: AccessFlag; b?: AccessFlag } }) => c.forAccess?.a === flag || c.forAccess?.b === flag;
          for (const actor of [0, 1] as const) {
            for (const c of eligible(all, has, actor, opts)) {
              if (c.forAccess) expect(forFlag(c), c.id).toBe(true);
            }
          }
        }
      }
      const one = withAccess(4, false, [flag], []);
      const shown = [0, 1].flatMap((actor) => eligible(all, one, actor as 0 | 1, { heat: 4, minHeat: 1 }));
      expect(shown.some((c) => c.forAccess), `flag ${flag}`).toBe(true);
    }
    // a card written for a's flag never appears when a lacks it
    const couple = withAccess(4, false, [], ['mobility']);
    for (const c of eligible(all, couple, 0, { heat: 4, minHeat: 1 })) expect(c.forAccess?.a).toBeUndefined();
  });

  it('keeps healthy pools with mobility on one partner', () => {
    const counts: string[] = [];
    for (const seat of [0, 1] as const) {
      for (const apart of [false, true]) {
        for (const h of [1, 2, 3, 4] as const) {
          const couple = withAccess(h, apart, seat === 0 ? ['mobility'] : [], seat === 1 ? ['mobility'] : []);
          for (const actor of [0, 1] as const) {
            const opts = { heat: h, minHeat: h };
            const q = eligible(QUESTIONS, couple, actor, opts).length;
            const f = eligible(FORFEITS, couple, actor, opts).length;
            counts.push(`mob=${seat} apart=${apart} h${h} actor${actor}: q=${q} f=${f}`);
            expect(q).toBeGreaterThanOrEqual(80);
            expect(f).toBeGreaterThanOrEqual(apart ? 12 : 15);
          }
        }
      }
    }
    console.log(counts.join('\n'));
  });
});

describe('know-me polish: tallies, forfeit log, results', () => {
  /** Play rounds with a fixed outcome per round until the predicate holds. */
  function playUntil(s: KnowMeState, outcome: (round: number) => boolean, stop: (s: KnowMeState) => boolean): KnowMeState {
    let guard = 0;
    while (!stop(s) && guard++ < 400) {
      if (s.phase === 'answer') s = playRoundOutcome(s, outcome(s.round));
      else if (s.phase === 'reveal') s = must(s, 0, { t: 'next' });
      else if (s.phase === 'forfeit') s = must(s, 1, { t: 'done' });
      else break;
    }
    return s;
  }

  it('records each guess on the guesser\'s bulb tally, in order, and shows it publicly', () => {
    let s = init(players, makeSettings({ rounds: 10, ramp: false }, { heat: 2 }), 7, T0);
    s = playRoundOutcome(s, true); // seat 1 guesses right
    expect(publicView(s).tally).toEqual(['', '1']);
    s = must(s, 0, { t: 'next' });
    s = playRoundOutcome(s, false); // seat 0 misses
    expect(publicView(s).tally).toEqual(['0', '1']);
    s = must(s, 0, { t: 'next' });
    s = must(s, s.subject, { t: 'answer', v: sampleAnswer(s.question!.qType) });
    s = must(s, guesserOf(s.subject), { t: 'skip' }); // a pass is a miss
    expect(publicView(s).tally).toEqual(['0', '10']);
    const v = JSON.parse(JSON.stringify({ pub: publicView(s), priv: null }));
    expect(parseView(v)).toEqual(v);
    v.pub.tally = ['0', '12'];
    expect(parseView(v)).toBeNull();
  });

  it('marks Next and Done as quiet housekeeping, and real turns as not quiet', () => {
    let s = init(players, makeSettings({ rounds: 10, ramp: false, forfeits: 'every3' }, { heat: 2 }), 7, T0);
    expect(summary(publicView(s)).quiet).toBeFalsy();
    s = playRoundOutcome(s, false);
    expect(summary(publicView(s)).quiet).toBe(true);
    s = playUntil(s, () => false, (x) => x.phase === 'forfeit');
    expect(s.phase).toBe('forfeit');
    expect(summary(publicView(s)).quiet).toBe(true);
  });

  it('logs forfeits as paid or passed, and only reveals the log once the match is over', () => {
    let s = init(players, makeSettings({ rounds: 10, ramp: false, forfeits: 'every3' }, { heat: 2 }), 21, T0);
    s = playUntil(s, () => false, (x) => x.phase === 'forfeit');
    const first = s.forfeit!;
    s = must(s, first.target, { t: 'skip' });
    expect(publicView(s).forfeitLog).toEqual([]);
    s = playUntil(s, () => false, (x) => x.phase === 'forfeit');
    const second = s.forfeit!;
    s = must(s, 0, { t: 'done' });
    s = playUntil(s, () => true, (x) => x.phase === 'over');
    expect(s.phase).toBe('over');
    const log = publicView(s).forfeitLog;
    expect(log[0]).toEqual({ t: first.target, id: first.id, o: 'skip' });
    expect(log[1]).toEqual({ t: second.target, id: second.id, o: 'done' });
    const v = JSON.parse(JSON.stringify({ pub: publicView(s), priv: null }));
    expect(parseView(v)).toEqual(v);
    v.pub.forfeitLog[0].id = 'nope';
    expect(parseView(v)).toBeNull();
  });

  it('a partner leaving mid-forfeit leaves that forfeit owed on the results', () => {
    let s = init(players, makeSettings({ rounds: 10, ramp: false, forfeits: 'every3' }, { heat: 2 }), 21, T0);
    s = playUntil(s, () => false, (x) => x.phase === 'forfeit');
    const f = s.forfeit!;
    const left = leave(s, 0, T0)!;
    expect(left.phase).toBe('over');
    expect(publicView(left).forfeitLog).toEqual([{ t: f.target, id: f.id, o: 'owed' }]);
  });

  it('a partner leaving before the end-of-match forfeit leaves it owed', () => {
    let s = init(players, makeSettings({ rounds: 10, ramp: false, forfeits: 'end' }, { heat: 2 }), 3, T0);
    // Seat 1 guesses right every time, seat 0 always misses: seat 0 loses.
    s = playUntil(s, () => true, (x) => x.round === 10 && x.phase === 'answer');
    s = playRoundOutcome(s, s.subject === 0);
    expect(publicView(s).forfeitPending).toBe(true);
    const left = leave(s, 1, T0)!;
    const loser = s.scores[0] < s.scores[1] ? 0 : 1;
    expect(publicView(left).forfeitLog).toEqual([{ t: loser, id: null, o: 'owed' }]);
    expect(parseView(JSON.parse(JSON.stringify({ pub: publicView(left), priv: null })))).not.toBeNull();
  });

  it('when the deck runs out early, the end-of-match forfeit still happens (rule fix)', () => {
    let s = init(players, makeSettings({ rounds: 24, ramp: false, forfeits: 'end' }, { heat: 2 }), 5, T0);
    s = playRoundOutcome(s, false); // seat 1 misses: seat 0 leads 0-0 on points, seat 1 has a miss
    s = must(s, 0, { t: 'next' });
    s = playRoundOutcome(s, true); // seat 0 scores
    // Every question has now been used: the next round cannot be drawn.
    s = { ...s, usedQuestionIds: QUESTIONS.map((q) => q.id) };
    s = must(s, 0, { t: 'next' });
    expect(s.phase).toBe('forfeit');
    expect(s.forfeit!.target).toBe(1);
    expect(s.endReason).toBe('empty');
    s = must(s, 1, { t: 'done' });
    expect(s.phase).toBe('over');
    expect(s.endReason).toBe('empty');
    expect(publicView(s).forfeitLog).toEqual([{ t: 1, id: expect.any(String), o: 'done' }]);

    // Swapping the last card in the answer phase ends the night the same way.
    let a = init(players, makeSettings({ rounds: 24, ramp: false, forfeits: 'end' }, { heat: 2 }), 5, T0);
    a = playRoundOutcome(a, false);
    a = must(a, 0, { t: 'next' });
    a = { ...a, usedQuestionIds: QUESTIONS.map((q) => q.id) };
    a = must(a, a.subject, { t: 'skip' });
    expect(a.phase).toBe('forfeit');
    expect(a.forfeit!.target).toBe(1);
  });

  it('results title names the winner with the score, or calls a tie', async () => {
    const { resultsTitle } = await import('../src/games/know-me/results');
    const s = init(players, makeSettings({ rounds: 10 }, { heat: 2 }), 1, T0);
    const ctx = (scores: [number, number]) => ({
      pub: { ...publicView(s), phase: 'over' as const, scores },
      outcome: { winners: [] },
      players,
      localSeats: [0, 1],
    });
    expect(resultsTitle(ctx([7, 5]))).toBe('Alex wins 7–5');
    expect(resultsTitle(ctx([2, 6]))).toBe('Sam wins 6–2');
    expect(resultsTitle(ctx([4, 4]))).toBe('A tie, 4–4');
    expect(game.resultsTitle).toBe(resultsTitle);
    expect(typeof game.renderResults).toBe('function');
    expect(typeof game.renderHero).toBe('function');
  });
});
