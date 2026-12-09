import { fill } from '../../couple/content';
import type { CoupleSetup } from '../../couple/setup';
import { CardView, heatBadge, skipButton, Timer } from '../../couple/ui';
import { avatar, bigButton, buttonRow, injectStyle, note, PartyScreen, promptCard, revealList, TextEntry } from '../../party/kit';
import { h } from '../../ui/dom';
import type { GameUI, Seat, UICtx } from '../types';
import { sameWord } from '../util';
import { TEXT_MAX, type AnswerValue, type KnowMeAction, type KnowMePriv, type KnowMePub, type KnowMeSettings, type KnowMeView } from './engine';
import { FORFEIT_BY_ID } from './forfeits';
import { QUESTION_BY_ID, type KnowQuestion } from './questions';

const CSS = `
.km .km-turn {
  display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap;
  padding: 10px 14px; border-radius: 20px; background: var(--panel); border: 1px solid var(--border-soft);
}
.km .km-turn-name { font-family: var(--font-display); font-size: 1.2rem; font-weight: 900; color: var(--text); }
.km .km-turn-sub { font-size: .88rem; color: var(--dim); font-weight: 700; }
.km .km-qcard {
  display: flex; flex-direction: column; gap: 10px; padding: 16px; border-radius: 22px;
  background: var(--panel); border: 2px solid var(--border-soft);
}
.km .km-qhead { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.km .km-qtype { font-size: .78rem; font-weight: 900; text-transform: uppercase; letter-spacing: .09em; color: var(--dim); }
.km .km-qtext { font-family: var(--font-display); font-size: clamp(1.2rem, 5vw, 1.55rem); font-weight: 900; line-height: 1.25; overflow-wrap: anywhere; }
.km .km-opts { display: grid; grid-template-columns: 1fr; gap: 8px; }
.km .km-opts.cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
@media (max-width: 380px) { .km .km-opts.cols-2 { grid-template-columns: 1fr; } }
.km .km-opt {
  display: flex; align-items: center; gap: 10px; text-align: left; width: 100%; min-height: 52px;
  padding: 12px 14px; border-radius: 16px; border: 2px solid var(--border-soft);
  background: rgba(255, 255, 255, .04); color: var(--text); font: inherit; font-weight: 700;
  font-size: .98rem; line-height: 1.25; cursor: pointer; transition: transform .08s, border-color .12s, background .12s;
}
.km .km-opt:hover:not(:disabled) { border-color: var(--accent); }
.km .km-opt:active:not(:disabled) { transform: scale(.98); }
.km .km-opt.on { border-color: var(--accent); background: rgba(255, 92, 138, .18); box-shadow: 0 0 0 2px var(--accent) inset; }
.km .km-opt-key {
  flex: none; width: 28px; height: 28px; border-radius: 999px; display: grid; place-items: center;
  background: rgba(255, 255, 255, .1); font-weight: 900; font-size: .85rem;
}
.km .km-opt.on .km-opt-key { background: var(--accent); color: var(--accent-ink); }
.km .km-scale-wrap { display: flex; flex-direction: column; gap: 8px; }
.km .km-scale-row { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
.km .km-scale-btn {
  min-height: 56px; border-radius: 16px; border: 2px solid var(--border-soft);
  background: rgba(255, 255, 255, .05); color: var(--text); font-family: var(--font-display);
  font-size: 1.35rem; font-weight: 900; cursor: pointer; transition: transform .08s, border-color .12s, background .12s;
}
.km .km-scale-btn:hover:not(:disabled) { border-color: var(--accent); }
.km .km-scale-btn:active:not(:disabled) { transform: scale(.96); }
.km .km-scale-btn.on { border-color: var(--accent); background: rgba(255, 92, 138, .22); box-shadow: 0 0 0 2px var(--accent) inset; }
.km .km-scale-labels { display: flex; justify-content: space-between; gap: 10px; font-size: .82rem; color: var(--dim); font-weight: 700; }
.km .km-compare { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
@media (max-width: 420px) { .km .km-compare { grid-template-columns: 1fr; } }
.km .km-ans-box {
  padding: 12px 14px; border-radius: 16px; background: var(--panel); border: 2px solid var(--border-soft);
  display: flex; flex-direction: column; gap: 4px;
}
.km .km-ans-box.good { border-color: var(--good); background: rgba(61, 220, 132, .12); }
.km .km-ans-box.bad { border-color: var(--danger); background: rgba(255, 79, 109, .12); }
.km .km-ans-who { font-size: .78rem; font-weight: 900; text-transform: uppercase; letter-spacing: .08em; color: var(--dim); }
.km .km-ans-val { font-size: 1.08rem; font-weight: 800; color: var(--text); overflow-wrap: anywhere; line-height: 1.3; }
.km .km-stats {
  display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; font-size: .84rem; font-weight: 800; color: var(--dim);
}
.km .km-pill {
  padding: 4px 10px; border-radius: 999px; background: rgba(255, 255, 255, .06); border: 1px solid var(--border-soft);
}
.km .km-pill.warn { color: var(--gold); border-color: rgba(245, 194, 107, .35); background: rgba(245, 194, 107, .1); }
.km .km-pill.good { color: var(--good); border-color: rgba(61, 220, 132, .35); background: rgba(61, 220, 132, .12); }
`;

const QTYPE_LABELS: Record<KnowQuestion['qType'], string> = {
  mc: 'Multiple choice',
  tot: 'This or that',
  scale: 'Scale 1–5',
  text: 'Open answer',
};

function formatAnswer(q: KnowQuestion | undefined, v: AnswerValue | null, couple: CoupleSetup, subject: 0 | 1): string {
  if (v === null) return 'Skipped';
  if (!q) return String(v);
  if (q.qType === 'mc' || q.qType === 'tot') {
    const idx = typeof v === 'number' ? v : -1;
    const raw = q.options?.[idx];
    return raw ? fill(raw, couple, subject) : String(v);
  }
  if (q.qType === 'scale') {
    if (v === 1 && q.low) return `1 / 5 (${fill(q.low, couple, subject)})`;
    if (v === 5 && q.high) return `5 / 5 (${fill(q.high, couple, subject)})`;
    return `${v} / 5`;
  }
  return String(v);
}

export function createUI(ctx: UICtx<KnowMeAction, KnowMeSettings>): GameUI<KnowMePub, KnowMePriv> {
  injectStyle('know-me', CSS);
  const scr = new PartyScreen(ctx.mount, { className: 'km' });
  const cardView = new CardView();
  const timer = new Timer({ onDone: () => ctx.sound('claim') });

  let cur: { pub: KnowMePub; viewer: Seat | null } | null = null;
  let roundKey = '';
  let localSelected: number | null = null;
  let lastForfeitKey = '';

  const actAs = (a: KnowMeAction, seat: Seat) => ctx.act(a, seat);
  const anyLocalSeat = (): Seat => ctx.localSeats[0] ?? 0;

  const textEntry = new TextEntry({
    max: TEXT_MAX,
    placeholder: 'Type your answer…',
    submitText: 'Lock in',
    onSubmit: (text) => {
      if (!cur) return;
      const { pub } = cur;
      ctx.sound('claim');
      if (pub.phase === 'answer') actAs({ t: 'answer', v: text }, pub.subject);
      else if (pub.phase === 'guess') actAs({ t: 'guess', v: text }, pub.guesser);
    },
  });

  function statsBar(pub: KnowMePub): HTMLElement {
    const p0 = ctx.players[0]?.name ?? ctx.settings.couple.partners[0].name;
    const p1 = ctx.players[1]?.name ?? ctx.settings.couple.partners[1].name;
    const pills: (HTMLElement | null)[] = [
      h('span', { class: 'km-pill', text: `${p0}: ${pub.scores[0]} pts · ${pub.misses[0]} miss` }),
      h('span', { class: 'km-pill', text: `${p1}: ${pub.scores[1]} pts · ${pub.misses[1]} miss` }),
    ];
    if (pub.forfeitsMode === 'every3' && (pub.phase === 'answer' || pub.phase === 'guess' || pub.phase === 'reveal')) {
      const rem = 3 - (pub.misses[pub.guesser] % 3);
      const gName = ctx.players[pub.guesser]?.name ?? ctx.settings.couple.partners[pub.guesser].name;
      pills.push(h('span', { class: 'km-pill warn', text: `${gName}: ${rem} miss${rem === 1 ? '' : 'es'} until forfeit` }));
    }
    return h('div', { class: 'km-stats' }, ...pills);
  }

  function questionCard(q: KnowQuestion, heat: KnowMePub['heat'], couple: CoupleSetup, subject: 0 | 1): HTMLElement {
    return h(
      'div',
      { class: 'km-qcard' },
      h('div', { class: 'km-qhead' }, h('span', { class: 'km-qtype', text: QTYPE_LABELS[q.qType] }), heatBadge(heat)),
      h('div', { class: 'km-qtext', text: fill(q.text, couple, subject) }),
    );
  }

  function renderChoiceInputs(q: KnowQuestion, couple: CoupleSetup, subject: 0 | 1, onSubmit: (v: number) => void): { body: HTMLElement; lockBtn: HTMLButtonElement } {
    const lockBtn = bigButton('Lock in', () => {
      if (localSelected === null) return;
      ctx.sound('claim');
      onSubmit(localSelected);
    }, { variant: 'primary', disabled: localSelected === null });

    if (q.qType === 'scale') {
      const btns = [1, 2, 3, 4, 5].map((n) => {
        const b = h('button', {
          class: `km-scale-btn${localSelected === n ? ' on' : ''}`,
          text: String(n),
          attrs: { type: 'button', 'aria-pressed': String(localSelected === n) },
          on: {
            click: () => {
              localSelected = n;
              ctx.sound('click');
              btns.forEach((el, idx) => {
                const active = idx + 1 === n;
                el.classList.toggle('on', active);
                el.setAttribute('aria-pressed', String(active));
              });
              lockBtn.disabled = false;
            },
          },
        });
        return b;
      });

      const body = h(
        'div',
        { class: 'km-scale-wrap' },
        h('div', { class: 'km-scale-row' }, ...btns),
        h(
          'div',
          { class: 'km-scale-labels' },
          h('span', { text: `1 = ${q.low ? fill(q.low, couple, subject) : 'Low'}` }),
          h('span', { text: `5 = ${q.high ? fill(q.high, couple, subject) : 'High'}` }),
        ),
      );
      return { body, lockBtn };
    }

    const opts = q.options ?? [];
    const colsClass = q.qType === 'tot' ? ' cols-2' : '';
    const letters = ['A', 'B', 'C', 'D'];
    const optBtns = opts.map((raw, idx) => {
      const label = fill(raw, couple, subject);
      const b = h(
        'button',
        {
          class: `km-opt${localSelected === idx ? ' on' : ''}`,
          attrs: { type: 'button', 'aria-pressed': String(localSelected === idx) },
          on: {
            click: () => {
              localSelected = idx;
              ctx.sound('click');
              optBtns.forEach((el, j) => {
                const active = j === idx;
                el.classList.toggle('on', active);
                el.setAttribute('aria-pressed', String(active));
              });
              lockBtn.disabled = false;
            },
          },
        },
        h('span', { class: 'km-opt-key', text: letters[idx] ?? String(idx + 1) }),
        h('span', { text: label }),
      );
      return b;
    });

    return { body: h('div', { class: `km-opts${colsClass}` }, ...optBtns), lockBtn };
  }

  function render(view: KnowMeView, viewer: Seat | null, _canAct: boolean): void {
    const { pub, priv } = view;
    cur = { pub, viewer };

    const couple = ctx.settings.couple;
    const subjectName = ctx.players[pub.subject]?.name ?? couple.partners[pub.subject].name;
    const guesserName = ctx.players[pub.guesser]?.name ?? couple.partners[pub.guesser].name;
    const roundText = `Round ${pub.round} of ${pub.rounds}`;

    const key = `${pub.round}-${pub.phase}-${pub.question?.id ?? ''}`;
    if (key !== roundKey) {
      roundKey = key;
      localSelected = null;
      textEntry.clear();
      textEntry.setDisabled(false);
    }

    if (pub.phase === 'over') {
      timer.sync(null, 0);
      lastForfeitKey = '';
      const p0 = ctx.players[0]?.name ?? couple.partners[0].name;
      const p1 = ctx.players[1]?.name ?? couple.partners[1].name;
      let headline = "It's a tie!";
      if (pub.scores[0] > pub.scores[1]) headline = `${p0} wins!`;
      else if (pub.scores[1] > pub.scores[0]) headline = `${p1} wins!`;

      const reason = pub.endReason === 'empty' ? 'Deck finished' : pub.endReason === 'left' ? 'Partner left' : 'Finished';
      scr.setHeader('Game over', reason);
      scr.setPrompt(
        promptCard('Know Me', headline, {
          sub: `${pub.scores[0]} – ${pub.scores[1]}`,
          tone: 'good',
        }),
      );
      scr.setBody(
        revealList(ctx.players, [
          { label: p0, value: `${pub.scores[0]} pts · ${pub.misses[0]} miss · ${pub.forfeitsDone[0]} forfeit`, seat: 0, highlight: pub.scores[0] >= pub.scores[1] },
          { label: p1, value: `${pub.scores[1]} pts · ${pub.misses[1]} miss · ${pub.forfeitsDone[1]} forfeit`, seat: 1, highlight: pub.scores[1] >= pub.scores[0] },
        ]),
      );
      scr.setFooter();
      return;
    }

    if (pub.phase === 'forfeit' && pub.forfeit) {
      const f = pub.forfeit;
      const targetName = ctx.players[f.target]?.name ?? couple.partners[f.target].name;
      const rawCard = FORFEIT_BY_ID.get(f.id);
      const filledText = rawCard ? fill(rawCard.text, couple, f.target) : f.id;
      const fKey = `${f.id}-${f.target}-${pub.timer?.n ?? 0}`;
      if (fKey !== lastForfeitKey) {
        lastForfeitKey = fKey;
        ctx.sound('deal');
      }

      scr.setHeader(roundText, 'Forfeit');
      scr.setPrompt(
        h(
          'div',
          { class: 'km-turn' },
          avatar(targetName, f.target, 'md'),
          h('span', { class: 'km-turn-name', text: `Forfeit for ${targetName}` }),
          h('span', { class: 'km-turn-sub', text: pub.forfeitsMode === 'end' ? 'End-of-match forfeit' : '3-miss forfeit' }),
        ),
      );
      cardView.set({
        id: f.id,
        heat: f.heat,
        label: `Forfeit · ${targetName}`,
        text: filledText,
        sub: f.secs ? `${f.secs}-second forfeit` : undefined,
      });
      timer.sync(pub.timer ? pub.timer.n : null, pub.timer?.limitMs ?? 0);
      scr.setBody(cardView.el, timer.el, statsBar(pub));

      const canSkip = ctx.localSeats.includes(f.target);
      scr.setFooter(
        bigButton('Done!', () => (ctx.sound('claim'), actAs({ t: 'done' }, anyLocalSeat())), { variant: 'good' }),
        canSkip
          ? skipButton(() => (ctx.sound('click'), actAs({ t: 'skip' }, f.target)), {
              label: 'Skip forfeit',
              sub: 'No shame — move on anytime',
            })
          : null,
      );
      return;
    }

    timer.sync(null, 0);
    lastForfeitKey = '';
    const q = pub.question ? QUESTION_BY_ID.get(pub.question.id) : undefined;
    if (!q || !pub.question) return;

    if (pub.phase === 'answer') {
      const iAmSubject = viewer === pub.subject || (ctx.mode === 'pass' && ctx.localSeats.includes(pub.subject));
      scr.setHeader(roundText, 'Secret answer');
      scr.setPrompt(
        h(
          'div',
          { class: 'km-turn' },
          avatar(subjectName, pub.subject, 'md'),
          h('span', { class: 'km-turn-name', text: `${subjectName}'s question` }),
          h('span', { class: 'km-turn-sub', text: iAmSubject ? 'Answer secretly about yourself' : `${subjectName} is answering…` }),
        ),
      );

      if (!iAmSubject) {
        scr.setBody(questionCard(q, pub.question.heat, couple, pub.subject), statsBar(pub), note(`Waiting for ${subjectName} to lock in a secret answer…`, { pulse: true }));
        scr.setFooter();
        return;
      }

      if (q.qType === 'text') {
        textEntry.input.placeholder = 'Type your secret answer…';
        scr.setBody(questionCard(q, pub.question.heat, couple, pub.subject), statsBar(pub));
        scr.setFooter(
          textEntry.el,
          skipButton(() => (ctx.sound('click'), actAs({ t: 'skip' }, pub.subject)), {
            label: 'New question',
            sub: 'Swap for a different card',
          }),
        );
        return;
      }

      const { body, lockBtn } = renderChoiceInputs(q, couple, pub.subject, (v) => actAs({ t: 'answer', v }, pub.subject));
      scr.setBody(questionCard(q, pub.question.heat, couple, pub.subject), body, statsBar(pub));
      scr.setFooter(
        lockBtn,
        skipButton(() => (ctx.sound('click'), actAs({ t: 'skip' }, pub.subject)), {
          label: 'New question',
          sub: 'Swap for a different card',
        }),
      );
      return;
    }

    if (pub.phase === 'guess') {
      const iAmGuesser = viewer === pub.guesser || (ctx.mode === 'pass' && ctx.localSeats.includes(pub.guesser));
      scr.setHeader(roundText, 'Guess');
      scr.setPrompt(
        h(
          'div',
          { class: 'km-turn' },
          avatar(guesserName, pub.guesser, 'md'),
          h('span', { class: 'km-turn-name', text: `${guesserName}'s guess` }),
          h('span', { class: 'km-turn-sub', text: `How did ${subjectName} answer?` }),
        ),
      );

      if (!iAmGuesser) {
        const myAnsCard =
          viewer === pub.subject && priv
            ? h('div', { class: 'km-ans-box' }, h('span', { class: 'km-ans-who', text: 'Your secret answer' }), h('span', { class: 'km-ans-val', text: formatAnswer(q, priv.myAnswer, couple, pub.subject) }))
            : null;
        scr.setBody(questionCard(q, pub.question.heat, couple, pub.subject), myAnsCard, statsBar(pub), note(`Waiting for ${guesserName} to guess…`, { pulse: true }));
        scr.setFooter();
        return;
      }

      if (q.qType === 'text') {
        textEntry.input.placeholder = `Guess ${subjectName}'s answer…`;
        scr.setBody(questionCard(q, pub.question.heat, couple, pub.subject), statsBar(pub));
        scr.setFooter(
          textEntry.el,
          skipButton(() => (ctx.sound('click'), actAs({ t: 'skip' }, pub.guesser)), {
            label: 'Pass',
            sub: 'Counts as a miss and reveals the answer',
          }),
        );
        return;
      }

      const { body, lockBtn } = renderChoiceInputs(q, couple, pub.subject, (v) => actAs({ t: 'guess', v }, pub.guesser));
      scr.setBody(questionCard(q, pub.question.heat, couple, pub.subject), body, statsBar(pub));
      scr.setFooter(
        lockBtn,
        skipButton(() => (ctx.sound('click'), actAs({ t: 'skip' }, pub.guesser)), {
          label: 'Pass',
          sub: 'Counts as a miss and reveals the answer',
        }),
      );
      return;
    }

    if (pub.phase === 'judge') {
      const subText = formatAnswer(q, pub.subjectAnswer, couple, pub.subject);
      const gueText = formatAnswer(q, pub.guesserAnswer, couple, pub.subject);
      const exactMatch = pub.subjectAnswer !== null && pub.guesserAnswer !== null && sameWord(String(pub.subjectAnswer), String(pub.guesserAnswer));

      scr.setHeader(roundText, 'Judge');
      scr.setPrompt(
        promptCard(`${subjectName}: Close enough?`, fill(q.text, couple, pub.subject), {
          tone: 'secret',
        }),
      );
      scr.setBody(
        h(
          'div',
          { class: 'km-compare' },
          h('div', { class: 'km-ans-box' }, h('span', { class: 'km-ans-who', text: `${subjectName} answered` }), h('span', { class: 'km-ans-val', text: subText })),
          h('div', { class: 'km-ans-box' }, h('span', { class: 'km-ans-who', text: `${guesserName} guessed` }), h('span', { class: 'km-ans-val', text: gueText })),
        ),
        exactMatch ? h('div', { class: 'km-stats' }, h('span', { class: 'km-pill good', text: 'Word match!' })) : null,
        statsBar(pub),
      );

      if (ctx.localSeats.includes(pub.subject)) {
        scr.setFooter(
          note(`${subjectName}, did ${guesserName} get close enough?`),
          buttonRow(
            bigButton('Yes — close enough!', () => (ctx.sound('claim'), actAs({ t: 'judge', ok: true }, pub.subject)), { variant: 'good' }),
            bigButton('No — miss', () => (ctx.sound('click'), actAs({ t: 'judge', ok: false }, pub.subject)), { variant: 'danger' }),
          ),
        );
      } else {
        scr.setFooter(note(`Waiting for ${subjectName} to judge…`, { pulse: true }));
      }
      return;
    }

    // phase === 'reveal'
    const subText = formatAnswer(q, pub.subjectAnswer, couple, pub.subject);
    const gueText = formatAnswer(q, pub.guesserAnswer, couple, pub.subject);
    const ok = !!pub.correct;

    scr.setHeader(roundText, 'Reveal');
    scr.setPrompt(
      promptCard(
        ok ? 'Matched!' : 'Missed!',
        ok ? `+1 point for ${guesserName}` : `Miss #${pub.misses[pub.guesser]} for ${guesserName}`,
        {
          tone: ok ? 'good' : 'bad',
          sub: pub.forfeitPending ? (pub.forfeitsMode === 'every3' ? '3 misses reached — forfeit card next!' : 'Match complete — loser draws a forfeit!') : undefined,
        },
      ),
    );
    scr.setBody(
      questionCard(q, pub.question.heat, couple, pub.subject),
      h(
        'div',
        { class: 'km-compare' },
        h('div', { class: 'km-ans-box' }, h('span', { class: 'km-ans-who', text: `${subjectName} answered` }), h('span', { class: 'km-ans-val', text: subText })),
        h('div', { class: `km-ans-box ${ok ? 'good' : 'bad'}` }, h('span', { class: 'km-ans-who', text: `${guesserName} guessed` }), h('span', { class: 'km-ans-val', text: gueText })),
      ),
      statsBar(pub),
    );

    const nextLabel = pub.forfeitPending ? 'Draw forfeit card' : pub.round >= pub.rounds ? 'See results' : 'Next round';
    scr.setFooter(bigButton(nextLabel, () => (ctx.sound(pub.forfeitPending ? 'flip' : 'click'), actAs({ t: 'next' }, anyLocalSeat())), { variant: 'primary' }));
  }

  return {
    update(view, viewer, canAct) {
      render(view, viewer, canAct);
    },
    destroy() {
      timer.destroy();
      scr.destroy();
    },
  };
}
