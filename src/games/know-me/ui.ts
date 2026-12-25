/**
 * Know Me, "Quiz Night for Two": two podiums with your names in lights, the question on a marquee card, answers on flip
 * panels, a "Locked in ✓" shutter, a reveal flip and forfeits in a spotlight. Styles live in theme.css.
 */
import { fill } from '../../couple/content';
import type { CoupleSetup } from '../../couple/setup';
import { heatBadge, skipButton, Timer } from '../../couple/ui';
import { bigButton, buttonRow, note, PartyScreen, TextEntry } from '../../party/kit';
import { h } from '../../ui/dom';
import type { GameUI, Seat, UICtx } from '../types';
import { sameWord } from '../util';
import { bulbTally } from './art';
import { TEXT_MAX, type AnswerValue, type KnowMeAction, type KnowMePriv, type KnowMePub, type KnowMeSettings, type KnowMeView } from './engine';
import { FORFEIT_BY_ID } from './forfeits';
import { QUESTION_BY_ID, type KnowQuestion } from './questions';
import { rememberCouple } from './results';
import { sounds } from './sounds';

const QTYPE_LABELS: Record<KnowQuestion['qType'], string> = {
  mc: 'Pick one',
  tot: 'This or that',
  scale: 'Scale 1–5',
  text: 'Open answer',
};
const LETTERS = ['A', 'B', 'C', 'D'];

const reducedMotion = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The answer as words (and the panel letter for choices). */
function formatAnswer(q: KnowQuestion | undefined, v: AnswerValue | null, couple: CoupleSetup, subject: 0 | 1): { key: string; text: string } {
  if (v === null) return { key: '–', text: 'Passed' };
  if (!q) return { key: '', text: String(v) };
  if (q.qType === 'mc' || q.qType === 'tot') {
    const idx = typeof v === 'number' ? v : -1;
    const raw = q.options?.[idx];
    return { key: LETTERS[idx] ?? '', text: raw ? fill(raw, couple, subject) : String(v) };
  }
  if (q.qType === 'scale') {
    const anchor = v === 1 && q.low ? fill(q.low, couple, subject) : v === 5 && q.high ? fill(q.high, couple, subject) : '';
    return { key: String(v), text: anchor ? `${v} of 5 · ${anchor}` : `${v} of 5` };
  }
  return { key: '', text: String(v) };
}

export function createUI(ctx: UICtx<KnowMeAction, KnowMeSettings>): GameUI<KnowMePub, KnowMePriv> {
  const couple = ctx.settings.couple;
  rememberCouple(couple);
  const scr = new PartyScreen(ctx.mount, { className: 'km' });
  const timer = new Timer({ onDone: () => sounds.ding() });
  const name = (s: 0 | 1): string => ctx.players[s]?.name ?? couple.partners[s].name;

  let cur: KnowMePub | null = null;
  let selKey = '';
  let selected: number | null = null;
  let prev: { phase: KnowMePub['phase']; fKey: string } | null = null;
  const later: ReturnType<typeof setTimeout>[] = [];
  const after = (fn: () => void, ms: number) => later.push(setTimeout(fn, ms));

  const textEntry = new TextEntry({
    max: TEXT_MAX,
    placeholder: 'Type your answer…',
    submitText: 'Lock in',
    onSubmit: (text) => {
      if (!cur) return;
      sounds.lock();
      if (cur.phase === 'answer') ctx.act({ t: 'answer', v: text }, cur.subject);
      else if (cur.phase === 'guess') ctx.act({ t: 'guess', v: text }, cur.guesser);
    },
  });
  textEntry.el.classList.add('km-entry');

  // ---- set pieces ------------------------------------------------------------------------------

  /** The two podiums: name in lights, score, bulb tally, and the role in words. */
  function podiums(pub: KnowMePub): HTMLElement {
    const over = pub.phase === 'over';
    const pod = (s: 0 | 1) => {
      const inSpot = pub.phase === 'forfeit' && pub.forfeit?.target === s;
      const role = over
        ? pub.scores[s] > pub.scores[s === 0 ? 1 : 0] ? '★ Winner' : pub.scores[0] === pub.scores[1] ? 'Tied' : ''
        : pub.phase === 'forfeit' ? (inSpot ? 'Forfeit' : '') : s === pub.subject ? 'Answers' : 'Guesses';
      const acting =
        inSpot || (pub.phase === 'answer' && s === pub.subject) || (pub.phase === 'guess' && s === pub.guesser) || (pub.phase === 'judge' && s === pub.subject);
      let warn: string | null = null;
      if (pub.forfeitsMode === 'every3' && !over && s === pub.guesser && pub.phase !== 'forfeit') {
        const left = 3 - (pub.misses[s] % 3);
        warn = `Forfeit in ${left} miss${left === 1 ? '' : 'es'}`;
      }
      return h(
        'div',
        { class: `km-pod s${s}${acting ? ' on' : ''}${pub.gone[s] ? ' gone' : ''}` },
        h('span', { class: 'km-pod-role', text: pub.gone[s] ? 'Left' : acting ? `▸ ${role}` : role || '\u00a0' }),
        h(
          'div',
          { class: 'km-pod-face' },
          h('span', { class: 'km-pod-name', text: name(s) }),
          h('span', { class: 'km-pod-score', text: String(pub.scores[s]), attrs: { 'aria-label': `${pub.scores[s]} points` } }),
        ),
        bulbTally(pub.tally[s], 8),
        warn ? h('span', { class: 'km-pod-warn', text: warn }) : null,
      );
    };
    const plaque = h(
      'div',
      { class: 'km-plaque' },
      h('span', { class: 'km-plaque-l', text: over ? 'Final' : 'Round' }),
      over ? null : h('span', { class: 'km-plaque-r', text: `${pub.round}/${pub.rounds}` }),
    );
    return h('div', { class: 'km-set' }, pod(0), plaque, pod(1));
  }

  /** The question on a marquee card (bulb rows top and bottom). `chase` runs the bulbs for a right answer. */
  function questionCard(q: KnowQuestion, pub: KnowMePub, chase = false): HTMLElement {
    return h(
      'div',
      { class: `km-q${chase ? ' chase' : ''}` },
      h('span', { class: 'km-marq top', attrs: { 'aria-hidden': 'true' } }),
      h(
        'div',
        { class: 'km-q-in' },
        h('div', { class: 'km-q-head' }, h('span', { class: 'km-q-type', text: `${QTYPE_LABELS[q.qType]} · about ${name(pub.subject)}` }), heatBadge(pub.question?.heat ?? pub.heat)),
        h('p', { class: 'km-q-text', text: fill(q.text, couple, pub.subject) }),
      ),
      h('span', { class: 'km-marq bot', attrs: { 'aria-hidden': 'true' } }),
    );
  }

  /** Flip panels (pick one, this or that) or big 1–5 pads (scale), plus their Lock in button. */
  function choiceInputs(q: KnowQuestion, subject: 0 | 1, submit: (v: number) => void): { body: HTMLElement; lock: HTMLButtonElement } {
    const lockText = (v: number | null) => (v === null ? 'Lock in' : `Lock in ${q.qType === 'scale' ? v : LETTERS[v]}`);
    const lock = bigButton(lockText(selected), () => {
      if (selected === null) return;
      sounds.lock();
      submit(selected);
    }, { variant: 'primary', disabled: selected === null });
    const lockLabel = lock.querySelector('.big-main');

    const choose = (v: number, all: HTMLElement[], idx: number) => {
      selected = v;
      sounds.pick();
      all.forEach((el, j) => {
        el.classList.toggle('on', j === idx);
        el.setAttribute('aria-pressed', String(j === idx));
      });
      lock.disabled = false;
      if (lockLabel) lockLabel.textContent = lockText(v);
    };

    if (q.qType === 'scale') {
      const pads: HTMLElement[] = [];
      for (let n = 1; n <= 5; n++) {
        pads.push(
          h('button', {
            class: `km-pad${selected === n ? ' on' : ''}`,
            text: String(n),
            attrs: { type: 'button', 'aria-pressed': String(selected === n), 'aria-label': `${n} of 5` },
            on: { click: () => choose(n, pads, n - 1) },
          }),
        );
      }
      const body = h(
        'div',
        { class: 'km-scale' },
        h('div', { class: 'km-pads' }, ...pads),
        h(
          'div',
          { class: 'km-scale-ends' },
          h('span', { text: `1 · ${q.low ? fill(q.low, couple, subject) : 'Low'}` }),
          h('span', { text: `5 · ${q.high ? fill(q.high, couple, subject) : 'High'}` }),
        ),
      );
      return { body, lock };
    }

    const panels: HTMLElement[] = [];
    (q.options ?? []).forEach((raw, idx) => {
      panels.push(
        h(
          'button',
          {
            class: `km-panel${selected === idx ? ' on' : ''}`,
            attrs: { type: 'button', 'aria-pressed': String(selected === idx) },
            on: { click: () => choose(idx, panels, idx) },
          },
          h('span', { class: 'km-key', text: LETTERS[idx] ?? String(idx + 1) }),
          h('span', { class: 'km-panel-text', text: fill(raw, couple, subject) }),
        ),
      );
    });
    return { body: h('div', { class: `km-panels ${q.qType}` }, ...panels), lock };
  }

  /** A revealed answer panel (flips over on arrival). */
  function answerPanel(label: string, a: { key: string; text: string }, cls: string, stamp?: string): HTMLElement {
    return h(
      'div',
      { class: `km-ans ${cls}` },
      h('span', { class: 'km-ans-who', text: label }),
      h('div', { class: 'km-ans-row' }, a.key ? h('span', { class: 'km-key', text: a.key }) : null, h('span', { class: 'km-ans-text', text: a.text })),
      stamp ? h('span', { class: 'km-stamp', text: stamp }) : null,
    );
  }

  // ---- sounds on state changes -----------------------------------------------------------------

  function cue(pub: KnowMePub): void {
    const fKey = pub.forfeit ? `${pub.forfeit.id}-${pub.forfeit.target}-${pub.timer?.n ?? 0}` : '';
    if (prev) {
      if (pub.phase === 'reveal' && prev.phase !== 'reveal') {
        sounds.flip();
        const ok = !!pub.correct;
        after(() => (ok ? sounds.ding() : sounds.bzzt()), reducedMotion() ? 0 : 420);
      }
      if (pub.phase === 'judge' && prev.phase !== 'judge') sounds.flip();
      if (pub.phase === 'forfeit' && fKey !== prev.fKey) sounds.spotlight();
      if (pub.phase === 'over' && prev.phase !== 'over') sounds.stinger();
    }
    prev = { phase: pub.phase, fKey };
  }

  // ---- render ----------------------------------------------------------------------------------

  function render(view: KnowMeView, viewer: Seat | null, canAct: boolean): void {
    const { pub, priv } = view;
    cur = pub;
    const before = prev?.phase ?? null;
    cue(pub);

    const subj = name(pub.subject);
    const gues = name(pub.guesser);
    scr.setHeader(`Round ${pub.round} of ${pub.rounds}`);
    scr.setPrompt(podiums(pub));

    const key = `${pub.round}-${pub.phase}-${pub.question?.id ?? ''}-${viewer ?? 'x'}`;
    if (key !== selKey) {
      selKey = key;
      selected = null;
      textEntry.clear();
    }
    textEntry.setDisabled(!canAct);

    if (pub.phase === 'over') {
      timer.sync(null, 0);
      const tie = pub.scores[0] === pub.scores[1];
      const w: 0 | 1 = pub.scores[0] >= pub.scores[1] ? 0 : 1;
      const why =
        pub.endReason === 'empty' ? 'The deck ran out of questions for your settings.' : pub.endReason === 'left' ? 'A partner left the game.' : `All ${pub.rounds} rounds played.`;
      scr.setBody(
        h(
          'div',
          { class: 'km-final' },
          h('span', { class: 'km-final-k', text: 'And the winner is…' }),
          h('p', { class: 'km-final-main', text: tie ? `A tie, ${pub.scores[0]}–${pub.scores[1]}` : `${name(w)} wins ${pub.scores[w]}–${pub.scores[w === 0 ? 1 : 0]}` }),
          h('p', { class: 'km-final-why', text: why }),
        ),
      );
      scr.setFooter();
      return;
    }

    if (pub.phase === 'forfeit' && pub.forfeit) {
      const f = pub.forfeit;
      const target = name(f.target);
      const raw = FORFEIT_BY_ID.get(f.id);
      const tie = pub.scores[0] === pub.scores[1];
      const mine = pub.scores[f.target];
      const theirs = pub.scores[f.target === 0 ? 1 : 0];
      const why =
        pub.forfeitsMode === 'every3'
          ? `${pub.misses[f.target]} misses for ${target}`
          : tie
            ? `A tie, ${mine}–${theirs}: you both pay one`
            : `${target} lost ${mine}–${theirs}`;
      timer.sync(pub.timer ? pub.timer.n : null, pub.timer?.limitMs ?? 0);
      scr.setBody(
        h(
          'div',
          { class: `km-spot s${f.target}` },
          h('span', { class: 'km-spot-beam', attrs: { 'aria-hidden': 'true' } }),
          h(
            'article',
            { class: 'km-fcard', attrs: { 'aria-live': 'polite' } },
            h('div', { class: 'km-fcard-top' }, h('span', { class: 'km-fcard-lbl', text: `Forfeit · ${target}` }), heatBadge(f.heat)),
            h('p', { class: 'km-fcard-why', text: why }),
            h('p', { class: 'km-fcard-text', text: raw ? fill(raw.text, couple, f.target) : f.id }),
            f.secs ? h('p', { class: 'km-fcard-secs', text: `${f.secs} seconds` }) : null,
          ),
          timer.el,
        ),
      );
      const canSkip = ctx.localSeats.includes(f.target);
      scr.setFooter(
        bigButton('Done!', () => ctx.act({ t: 'done' }, ctx.localSeats[0] ?? 0), { variant: 'primary' }),
        canSkip ? skipButton(() => (sounds.pick(), ctx.act({ t: 'skip' }, f.target)), { label: 'Skip forfeit', sub: 'No shame, move on' }) : null,
      );
      return;
    }

    timer.sync(null, 0);
    const q = pub.question ? QUESTION_BY_ID.get(pub.question.id) : undefined;
    if (!q || !pub.question) return;

    if (pub.phase === 'answer') {
      if (viewer !== pub.subject) {
        // The other partner (online): the question, and a shut panel while the subject answers in secret.
        scr.setBody(
          questionCard(q, pub),
          h('div', { class: 'km-shut wait', attrs: { role: 'status' } }, h('span', { class: 'km-shut-title', text: `${subj} is answering…` }), h('span', { class: 'km-shut-sub', text: `Then it's your guess, ${gues}.` })),
        );
        scr.setFooter();
        return;
      }
      const swap = skipButton(() => (sounds.pick(), ctx.act({ t: 'skip' }, pub.subject)), { label: 'New question', sub: 'Swap this card' });
      if (q.qType === 'text') {
        textEntry.input.placeholder = 'Your secret answer…';
        textEntry.input.setAttribute('aria-label', 'Your secret answer');
        scr.setBody(questionCard(q, pub), note(`Only you see this, ${subj}. Answer about yourself.`));
        scr.setFooter(textEntry.el, swap);
        return;
      }
      const { body, lock } = choiceInputs(q, pub.subject, (v) => ctx.act({ t: 'answer', v }, pub.subject));
      scr.setBody(questionCard(q, pub), body);
      scr.setFooter(lock, swap);
      return;
    }

    if (pub.phase === 'guess') {
      if (viewer !== pub.guesser) {
        // The subject, answer locked in. On one phone this is what they see for a moment before passing the phone (the
        // guesser may already be looking), so the answer itself only shows online, on the subject's own phone.
        const mine = ctx.mode === 'online' && viewer === pub.subject && priv ? formatAnswer(q, priv.myAnswer, couple, pub.subject) : null;
        scr.setBody(
          questionCard(q, pub),
          h(
            'div',
            { class: 'km-locked', attrs: { role: 'status' } },
            h('span', { class: 'km-locked-title', text: 'Locked in ✓' }),
            mine ? h('span', { class: 'km-locked-mine', text: `Your answer: ${mine.key && q.qType !== 'scale' ? `${mine.key} · ` : ''}${mine.text}` }) : null,
            h('span', { class: 'km-locked-sub', text: ctx.mode === 'pass' ? `Pass the phone to ${gues}` : `${gues} is guessing…` }),
          ),
        );
        scr.setFooter();
        return;
      }
      const pass = skipButton(() => (sounds.pick(), ctx.act({ t: 'skip' }, pub.guesser)), { label: 'Pass', sub: 'Counts as a miss' });
      if (q.qType === 'text') {
        textEntry.input.placeholder = `Guess ${subj}'s answer…`;
        textEntry.input.setAttribute('aria-label', `Your guess for ${subj}'s answer`);
        scr.setBody(questionCard(q, pub), note(`${subj} has locked in. ${subj} judges if you're close enough.`));
        scr.setFooter(textEntry.el, pass);
        return;
      }
      const { body, lock } = choiceInputs(q, pub.subject, (v) => ctx.act({ t: 'guess', v }, pub.guesser));
      scr.setBody(questionCard(q, pub), body);
      scr.setFooter(lock, pass);
      return;
    }

    const sa = formatAnswer(q, pub.subjectAnswer, couple, pub.subject);
    const ga = formatAnswer(q, pub.guesserAnswer, couple, pub.subject);

    if (pub.phase === 'judge') {
      const exact = pub.subjectAnswer !== null && pub.guesserAnswer !== null && sameWord(String(pub.subjectAnswer), String(pub.guesserAnswer));
      scr.setBody(
        questionCard(q, pub),
        h('div', { class: 'km-duo' }, answerPanel(`${subj} answered`, sa, 'flip secret'), answerPanel(`${gues} guessed`, ga, 'flip guess')),
        exact ? h('p', { class: 'km-word', text: 'Word for word!' }) : null,
      );
      if (ctx.localSeats.includes(pub.subject)) {
        scr.setFooter(
          h('p', { class: 'km-ask', text: `${subj}, is that close enough?` }),
          buttonRow(
            bigButton('Close enough ✓', () => ctx.act({ t: 'judge', ok: true }, pub.subject), { variant: 'good' }),
            bigButton('Miss ✗', () => ctx.act({ t: 'judge', ok: false }, pub.subject), { variant: 'danger' }),
          ),
        );
      } else {
        scr.setFooter(note(`${subj} is judging: close enough?`, { pulse: true }));
      }
      return;
    }

    // reveal (open answers already flipped over while being judged)
    const ok = !!pub.correct;
    const flip = before === 'judge' ? '' : 'flip ';
    const verdict = ok ? `Match! +1 for ${gues}` : pub.guesserAnswer === null ? `${gues} passed: a miss` : `Miss for ${gues}`;
    const forfeitNext = pub.forfeitPending
      ? pub.forfeitsMode === 'every3' && !ok && pub.misses[pub.guesser] % 3 === 0
        ? `That's 3 misses: a forfeit for ${gues} next.`
        : 'Last round done: the forfeit comes next.'
      : null;
    scr.setBody(
      questionCard(q, pub, ok),
      h(
        'div',
        { class: `km-duo ${ok ? 'ok' : 'no'}` },
        answerPanel(`${subj} answered`, sa, `${flip}secret`),
        answerPanel(`${gues} guessed`, ga, `${flip}guess ${ok ? 'hit' : 'miss'}`, ok ? '✓ Match' : '✗ Miss'),
      ),
      h('p', { class: `km-verdict ${ok ? 'hit' : 'miss'}`, attrs: { role: 'status' }, text: verdict }),
      forfeitNext ? h('p', { class: 'km-next-ff', text: forfeitNext }) : null,
    );
    const label = pub.forfeitPending ? 'To the spotlight: forfeit' : pub.round >= pub.rounds ? 'See the results' : 'Next round';
    scr.setFooter(bigButton(label, () => ctx.act({ t: 'next' }, ctx.localSeats[0] ?? 0), { variant: 'primary' }));
  }

  return {
    update(view, viewer, canAct) {
      render(view, viewer, canAct);
    },
    destroy() {
      for (const t of later) clearTimeout(t);
      timer.destroy();
      scr.destroy();
    },
  };
}
