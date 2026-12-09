import { fill } from '../../couple/content';
import { CardView, heatBadge, Timer } from '../../couple/ui';
import { avatar, bigButton, buttonRow, injectStyle, note, PartyScreen, promptCard, revealList, SecretCard } from '../../party/kit';
import { h } from '../../ui/dom';
import type { GameUI, Seat, UICtx } from '../types';
import { DATE_BY_ID, type DateSlotKey } from './datenight';
import {
  DATE_SLOT_KEYS,
  REEL_KEYS,
  type SceneAction,
  type ScenePriv,
  type ScenePub,
  type SceneSettings,
  type SceneView,
} from './engine';
import { ESCALATION_BY_ID, MOTIVE_BY_ID, REEL_BY_ID, type ReelKey } from './reels';

const REEL_META: Record<ReelKey, { label: string; icon: string }> = {
  setting: { label: 'Setting', icon: '🕯️' },
  characters: { label: 'Characters', icon: '🎭' },
  mood: { label: 'Mood', icon: '✨' },
  twist: { label: 'Twist', icon: '🎲' },
};

const DATE_SLOT_META: Record<DateSlotKey, { label: string; icon: string }> = {
  warmup: { label: '1. Warm-up', icon: '💬' },
  dinner: { label: '2. Dinner & Drink', icon: '🍽️' },
  activity: { label: '3. Activity', icon: '🎵' },
  gettingClose: { label: '4. Getting close', icon: '💫' },
  finale: { label: '5. Finale', icon: '🔥' },
};

const CSS = `
.sm .sm-reels { display: flex; flex-direction: column; gap: 10px; }
.sm .sm-reel {
  display: flex; flex-direction: column; gap: 8px; padding: 12px 14px; border-radius: 20px;
  background: var(--panel); border: 2px solid var(--border-soft);
}
.sm .sm-reel-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.sm .sm-reel-title { display: flex; align-items: center; gap: 8px; font-size: .85rem; font-weight: 900; text-transform: uppercase; letter-spacing: .08em; color: var(--gold); }
.sm .sm-reel-actions { display: flex; align-items: center; gap: 8px; }
.sm .sm-reel-text { font-size: 1.05rem; font-weight: 700; line-height: 1.38; color: var(--text); overflow-wrap: anywhere; }
.sm .sm-reroll { min-height: 36px; padding: 4px 12px; font-size: .84rem; }

.sm .sm-recap {
  display: flex; flex-direction: column; gap: 6px; padding: 12px 14px; border-radius: 18px;
  background: rgba(255, 255, 255, .04); border: 1px solid var(--border-soft);
}
.sm .sm-recap-title { font-size: .8rem; font-weight: 900; text-transform: uppercase; letter-spacing: .09em; color: var(--gold); margin-bottom: 2px; }
.sm .sm-recap-row { font-size: .9rem; line-height: 1.35; color: var(--dim); overflow-wrap: anywhere; }
.sm .sm-recap-row b { color: var(--text); }

.sm .sm-esc-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.sm .sm-esc-actions { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }

.sm .sm-reveal-card {
  display: flex; flex-direction: column; gap: 10px; padding: 14px; border-radius: 20px;
  background: var(--panel); border: 2px solid var(--border-soft);
}
.sm .sm-reveal-who { display: flex; align-items: center; gap: 10px; font-weight: 900; font-size: 1.05rem; }
.sm .sm-reveal-motive { font-size: 1.04rem; font-weight: 700; line-height: 1.38; color: var(--text); overflow-wrap: anywhere; }
.sm .sm-judge-row { display: flex; gap: 8px; }
.sm .sm-judge-row .btn { flex: 1 1 0; min-height: 46px; font-size: .92rem; }
.sm .sm-judge-row .btn.chosen-yes { background: var(--good); color: #062915; border-color: transparent; }
.sm .sm-judge-row .btn.chosen-no { background: rgba(255, 77, 94, .24); border-color: var(--danger); color: var(--text); }

.sm .sm-checklist { display: flex; flex-direction: column; gap: 10px; }
.sm .sm-step {
  display: flex; align-items: flex-start; gap: 10px; padding: 12px; border-radius: 20px;
  background: var(--panel); border: 2px solid var(--border-soft);
  transition: opacity .15s, border-color .15s;
}
.sm .sm-step.done { border-color: rgba(61, 220, 132, .45); opacity: .78; }
.sm .sm-check {
  flex: none; width: 44px; height: 44px; border-radius: 14px; border: 2px solid var(--border);
  background: var(--input-bg); color: var(--text); font-size: 1.25rem; font-weight: 900;
  display: inline-flex; align-items: center; justify-content: center;
}
.sm .sm-step.done .sm-check { background: var(--good); color: #062915; border-color: transparent; }
.sm .sm-step-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
.sm .sm-step-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
.sm .sm-step-label { font-size: .84rem; font-weight: 900; color: var(--gold); text-transform: uppercase; letter-spacing: .06em; }
.sm .sm-step-text { font-size: 1rem; font-weight: 700; line-height: 1.38; color: var(--text); overflow-wrap: anywhere; }
.sm .sm-step.done .sm-step-text { text-decoration: line-through; color: var(--dim); }
`;

export function createUI(ctx: UICtx<SceneAction, SceneSettings>): GameUI<ScenePub, ScenePriv> {
  injectStyle('scene-maker', CSS);
  const scr = new PartyScreen(ctx.mount, { className: 'sm' });
  const motiveCard = new CardView();
  const escCard = new CardView();
  const secretPeek = new SecretCard('Tap to peek at your secret motive');
  const timer = new Timer({ onDone: () => ctx.sound('claim') });
  let lastSceneKey = '';

  const actAs = (a: SceneAction, seat: Seat) => ctx.act(a, seat);
  const anyLocalSeat = (): Seat => ctx.localSeats[0] ?? 0;

  function partnerName(seat: 0 | 1): string {
    return ctx.players[seat]?.name ?? ctx.settings.couple.partners[seat].name;
  }

  function renderRecap(pub: ScenePub): HTMLElement | null {
    if (!pub.reels) return null;
    const couple = ctx.settings.couple;
    return h(
      'div',
      { class: 'sm-recap' },
      h('div', { class: 'sm-recap-title', text: 'Your locked scene' }),
      ...REEL_KEYS.map((k) => {
        const c = REEL_BY_ID.get(pub.reels![k]);
        const txt = c ? fill(c.text, couple, 0) : pub.reels![k];
        return h('div', { class: 'sm-recap-row' }, h('b', { text: `${REEL_META[k].label}: ` }), txt);
      }),
    );
  }

  function render(view: SceneView, viewer: Seat | null, _canAct: boolean): void {
    const { pub, priv } = view;
    const couple = ctx.settings.couple;

    if (pub.phase !== 'scene') {
      timer.sync(null, 0);
    }

    if (pub.phase === 'unavailable') {
      scr.setHeader('Scene Maker', 'Notice');
      const msg =
        pub.unavailableReason === 'roleplay-limit'
          ? 'Roleplay is in your couple limits, so Scene mode is turned off for tonight.'
          : 'Your current couple limits, props, or distance filters leave no options for every scene reel.';
      scr.setPrompt(promptCard('Scene mode unavailable', 'Try Date Night instead', { sub: msg }));
      scr.setBody(
        note('Date Night mode builds a 5-step evening plan tailored to your heat, limits, and setup — no roleplay needed.'),
      );
      scr.setFooter(
        bigButton('Switch to Date Night', () => (ctx.sound('flip'), actAs({ t: 'switchMode', mode: 'datenight' }, anyLocalSeat())), { variant: 'primary' }),
        bigButton('End match', () => actAs({ t: 'end' }, anyLocalSeat()), { variant: 'ghost' }),
      );
      return;
    }

    if (pub.phase === 'build' && pub.reels) {
      scr.setHeader('Scene Maker', 'Build');
      scr.setPrompt(
        promptCard('Set the scene', 'Spin the reels together', {
          sub: couple.apart ? 'Long-distance scene mode · reroll any piece, then Lock in.' : 'Reroll any piece you want, then Lock in.',
        }),
      );
      scr.setBody(
        h(
          'div',
          { class: 'sm-reels' },
          ...REEL_KEYS.map((k) => {
            const card = REEL_BY_ID.get(pub.reels![k]);
            const meta = REEL_META[k];
            const rerollBtn = h('button', {
              class: 'btn small sm-reroll',
              text: '↻ Reroll',
              attrs: { type: 'button', 'aria-label': `Reroll ${meta.label}` },
              on: { click: () => (ctx.sound('shuffle'), actAs({ t: 'rerollReel', reel: k }, anyLocalSeat())) },
            });
            return h(
              'div',
              { class: 'sm-reel' },
              h(
                'div',
                { class: 'sm-reel-top' },
                h('span', { class: 'sm-reel-title', text: `${meta.icon} ${meta.label}` }),
                h('div', { class: 'sm-reel-actions' }, card ? heatBadge(card.heat) : null, rerollBtn),
              ),
              h('div', { class: 'sm-reel-text', text: card ? fill(card.text, couple, 0) : pub.reels![k] }),
            );
          }),
        ),
      );
      scr.setFooter(
        buttonRow(
          bigButton('🎲 Reroll all', () => (ctx.sound('shuffle'), actAs({ t: 'rerollAll' }, anyLocalSeat()))),
          bigButton('🔒 Lock in', () => (ctx.sound('claim'), actAs({ t: 'lock' }, anyLocalSeat())), { variant: 'primary' }),
        ),
      );
      return;
    }

    if (pub.phase === 'motives') {
      const seat = viewer;
      if (seat === null || !priv) {
        scr.setHeader('Secret motives', 'Waiting');
        scr.setPrompt(promptCard('Secret motives', 'Dealing private rules…', { tone: 'secret' }));
        scr.setBody(note('Waiting for each partner to view their secret motive.', { pulse: true }));
        scr.setFooter();
        return;
      }

      const motive = MOTIVE_BY_ID.get(priv.motive);
      const motiveText = motive ? fill(motive.text, couple, seat as 0 | 1) : priv.motive;
      motiveCard.set({
        id: priv.motive,
        heat: motive?.heat ?? pub.maxHeat,
        label: `Secret motive · ${partnerName(seat as 0 | 1)}`,
        text: motiveText,
        sub: 'Keep this hidden! At the end of the scene you will reveal whether you pulled it off.',
      });

      scr.setHeader('Secret motive', partnerName(seat as 0 | 1));
      scr.setPrompt(promptCard('Eyes only', 'Your secret rule for this scene', { tone: 'secret' }));
      scr.setBody(motiveCard.el, renderRecap(pub));

      const acked = pub.motiveAck[seat];
      if (ctx.mode === 'pass') {
        const nextLabel = seat === 0 ? `Got it — Pass to ${partnerName(1)}` : 'Got it — Start scene!';
        scr.setFooter(
          bigButton(nextLabel, () => (ctx.sound('click'), actAs({ t: 'ackMotive' }, seat)), {
            variant: seat === 0 ? 'primary' : 'good',
          }),
        );
      } else if (!acked) {
        scr.setFooter(
          bigButton('Got it — Ready to start', () => (ctx.sound('click'), actAs({ t: 'ackMotive' }, seat)), { variant: 'primary' }),
        );
      } else {
        scr.setFooter(note(`Waiting for ${partnerName(seat === 0 ? 1 : 0)} to ready up…`, { pulse: true }));
      }
      return;
    }

    if (pub.phase === 'scene') {
      const sceneKey = pub.timer ? `${pub.timer.n}` : 'scene';
      if (sceneKey !== lastSceneKey) {
        lastSceneKey = sceneKey;
        ctx.sound('deal');
      }

      scr.setHeader(`Scene · ${pub.sceneLength} min`, 'In character');
      scr.setPrompt();
      timer.sync(pub.timer ? pub.timer.n : null, pub.timer?.limitMs ?? 0);

      let escEl: HTMLElement | null = null;
      if (pub.escalationPrompt && !pub.escalationDismissed) {
        const esc = ESCALATION_BY_ID.get(pub.escalationPrompt);
        escCard.set({
          id: pub.escalationPrompt,
          heat: esc?.heat ?? pub.maxHeat,
          label: `Escalation prompt · Step ${pub.escalationStep}`,
          text: esc ? fill(esc.text, couple, 0) : pub.escalationPrompt,
          sub: 'Optional nudge — follow it if it fits the moment.',
        });
        escEl = h(
          'div',
          { class: 'sm-esc-wrap' },
          escCard.el,
          h(
            'div',
            { class: 'sm-esc-actions' },
            h('button', {
              class: 'btn tiny ghost',
              text: 'Hide prompt',
              attrs: { type: 'button' },
              on: { click: () => actAs({ t: 'dismissPrompt' }, anyLocalSeat()) },
            }),
          ),
        );
      }

      if (viewer !== null && priv?.motive) {
        const m = MOTIVE_BY_ID.get(priv.motive);
        secretPeek.set(
          h('div', { class: 'pk-prompt tone-secret' },
            h('div', { class: 'pk-prompt-label', text: 'Your secret motive' }),
            h('div', { class: 'pk-prompt-sub', text: m ? fill(m.text, couple, viewer as 0 | 1) : priv.motive }),
          ),
        );
      }

      scr.setBody(
        timer.el,
        escEl,
        h(
          'div',
          { class: 'sm-esc-actions' },
          h('button', {
            class: 'btn small',
            text: pub.escalationPrompt ? '🔥 Next escalation prompt' : '🔥 Pull an escalation prompt',
            attrs: { type: 'button' },
            on: { click: () => (ctx.sound('flip'), actAs({ t: 'nextPrompt' }, anyLocalSeat())) },
          }),
        ),
        renderRecap(pub),
        viewer !== null && priv?.motive ? secretPeek.el : null,
      );

      scr.setFooter(
        bigButton('🎭 End scene & reveal motives', () => (ctx.sound('flip'), actAs({ t: 'endScene' }, anyLocalSeat())), {
          variant: 'primary',
        }),
      );
      return;
    }

    if (pub.phase === 'reveal') {
      scr.setHeader('Scene wrap-up', 'Reveal');
      scr.setPrompt(
        promptCard('Secret motives revealed!', 'Did they achieve it?', {
          tone: 'good',
          sub: pub.endReason === 'timer' ? 'Time is up! See what each of you was secretly up to.' : 'Confess your secret rules and vote for a laugh!',
        }),
      );

      const cards = ([0, 1] as const).map((target) => {
        const mId = pub.motives?.[target] ?? '';
        const m = MOTIVE_BY_ID.get(mId);
        const text = m ? fill(m.text, couple, target) : mId;
        const canVote = ctx.mode === 'pass' || (viewer !== null && viewer !== target);
        const judgeSeat: Seat = ctx.mode === 'pass' ? (target === 0 ? 1 : 0) : (viewer ?? anyLocalSeat());
        const verdict = pub.achieved[target];

        const yesBtn = h('button', {
          class: `btn${verdict === true ? ' chosen-yes' : ''}`,
          text: '✅ Nailed it!',
          attrs: { type: 'button' },
          on: { click: () => (ctx.sound('claim'), actAs({ t: 'judge', target, achieved: true }, judgeSeat)) },
        });
        const noBtn = h('button', {
          class: `btn${verdict === false ? ' chosen-no' : ''}`,
          text: '😅 Busted / Missed',
          attrs: { type: 'button' },
          on: { click: () => (ctx.sound('click'), actAs({ t: 'judge', target, achieved: false }, judgeSeat)) },
        });
        yesBtn.disabled = !canVote;
        noBtn.disabled = !canVote;

        return h(
          'div',
          { class: 'sm-reveal-card' },
          h('div', { class: 'sm-reveal-who' }, avatar(partnerName(target), target, 'sm'), h('span', { text: `${partnerName(target)}'s secret motive` })),
          h('div', { class: 'sm-reveal-motive', text }),
          h('div', { class: 'sm-judge-row' }, yesBtn, noBtn),
        );
      });

      scr.setBody(...cards);
      scr.setFooter(
        bigButton('Finish scene', () => (ctx.sound('win'), actAs({ t: 'finishReveal' }, anyLocalSeat())), { variant: 'good' }),
      );
      return;
    }

    if (pub.phase === 'checklist' && pub.plan) {
      const doneCount = pub.checked.filter(Boolean).length;
      scr.setHeader('Date Night', `${doneCount} / 5 done`);
      scr.setPrompt(
        promptCard("Tonight's Evening Plan", couple.apart ? 'Long-distance date night' : 'Your custom date checklist', {
          sub: 'Tick off each step as you go, or reroll any idea you want to swap.',
        }),
      );
      scr.setBody(
        h(
          'div',
          { class: 'sm-checklist' },
          ...DATE_SLOT_KEYS.map((slot, idx) => {
            const card = DATE_BY_ID.get(pub.plan![slot]);
            const meta = DATE_SLOT_META[slot];
            const done = pub.checked[idx]!;
            const checkBtn = h('button', {
              class: 'sm-check',
              text: done ? '✓' : '',
              attrs: {
                type: 'button',
                role: 'checkbox',
                'aria-checked': String(done),
                'aria-label': `Mark ${meta.label} done`,
              },
              on: { click: () => (ctx.sound('click'), actAs({ t: 'toggleStep', index: idx as 0 | 1 | 2 | 3 | 4 }, anyLocalSeat())) },
            });
            const rerollBtn = h('button', {
              class: 'btn small sm-reroll',
              text: '↻ Reroll',
              attrs: { type: 'button', 'aria-label': `Reroll ${meta.label}` },
              on: { click: () => (ctx.sound('shuffle'), actAs({ t: 'rerollStep', step: slot }, anyLocalSeat())) },
            });
            return h(
              'div',
              { class: `sm-step${done ? ' done' : ''}` },
              checkBtn,
              h(
                'div',
                { class: 'sm-step-body' },
                h(
                  'div',
                  { class: 'sm-step-top' },
                  h('span', { class: 'sm-step-label', text: `${meta.icon} ${meta.label}` }),
                  h('div', { class: 'sm-reel-actions' }, card ? heatBadge(card.heat) : null, rerollBtn),
                ),
                h('div', { class: 'sm-step-text', text: card ? fill(card.text, couple, 0) : pub.plan![slot] }),
              ),
            );
          }),
        ),
      );
      scr.setFooter(
        bigButton(
          doneCount === 5 ? '✨ Complete evening' : 'Finish evening',
          () => (ctx.sound('win'), actAs({ t: 'finishDate' }, anyLocalSeat())),
          { variant: doneCount === 5 ? 'good' : 'primary' },
        ),
      );
      return;
    }

    // phase === 'over'
    scr.setHeader('Game over', pub.mode === 'datenight' ? 'Evening complete' : 'Scene complete');
    if (pub.mode === 'datenight') {
      const doneCount = pub.checked.filter(Boolean).length;
      scr.setPrompt(
        promptCard('Date Night', 'Evening complete!', {
          tone: 'good',
          sub: `${doneCount} of 5 steps ticked off`,
        }),
      );
      scr.setBody(
        pub.plan
          ? revealList(
              ctx.players,
              DATE_SLOT_KEYS.map((slot, idx) => {
                const c = DATE_BY_ID.get(pub.plan![slot]);
                return {
                  label: `${DATE_SLOT_META[slot].label}: ${c ? fill(c.text, couple, 0) : pub.plan![slot]}`,
                  value: pub.checked[idx] ? 'Done ✓' : 'Skipped',
                  highlight: pub.checked[idx],
                };
              }),
            )
          : null,
      );
      scr.setFooter();
      return;
    }

    scr.setPrompt(
      promptCard('Scene Maker', 'Curtain call!', {
        tone: 'good',
        sub: 'Thanks for playing together.',
      }),
    );
    scr.setBody(
      pub.motives
        ? revealList(
            ctx.players,
            ([0, 1] as const).map((s) => {
              const m = MOTIVE_BY_ID.get(pub.motives![s]);
              const v = pub.achieved[s];
              return {
                label: `${partnerName(s)}: ${m ? fill(m.text, couple, s) : pub.motives![s]}`,
                value: v === true ? 'Nailed it ✨' : v === false ? 'Busted 😅' : '—',
                seat: s,
                highlight: v === true,
              };
            }),
          )
        : null,
    );
    scr.setFooter();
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
