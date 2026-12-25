import { fill } from '../../couple/content';
import { heatBadge } from '../../couple/ui';
import { bigButton, note, PartyScreen } from '../../party/kit';
import { h } from '../../ui/dom';
import type { GameUI, Seat, UICtx } from '../types';
import { Candle, clock, dropSvg } from './candle';
import { CARD_BY_ID, requestText, ROUND_TYPES, type RoundType } from './cards';
import type { SlowBurnAction, SlowBurnPriv, SlowBurnPub, SlowBurnSettings, SlowBurnView } from './engine';
import { rememberCouple } from './results';
import { sounds } from './sounds';

/** What breaks the resister, per round type (shown beside the flame). */
function breakRule(deck: RoundType, r: string): string {
  switch (deck) {
    case 'no-hands':
      return `${r} keeps their hands still. Touching back breaks.`;
    case 'dont-react':
      return `${r} stays composed. A laugh, a gasp or a grin breaks.`;
    case 'statue':
      return `${r} holds perfectly still. Moving breaks.`;
    case 'massage':
      return `${r} lies back and receives. Reaching back breaks.`;
    case 'countdown-tease':
      return 'No going further until the candle burns out. Giving in early breaks.';
    case 'look-only':
      return 'Eyes only, no touching. Looking away or reaching out breaks.';
  }
}

const MAX_DROPS = 8;

export function createUI(ctx: UICtx<SlowBurnAction, SlowBurnSettings>): GameUI<SlowBurnPub, SlowBurnPriv> {
  const scr = new PartyScreen(ctx.mount, { className: 'sb' });
  const candle = new Candle();
  const couple = ctx.settings.couple;
  rememberCouple(couple);
  const onePhone = ctx.localSeats.length > 1;

  let lastView: SlowBurnView | null = null;
  let prevPhase: SlowBurnPub['phase'] | null = null;
  let prevCardId: string | null = null;
  let prevStep = -1;
  let prevScores: [number, number] | null = null;
  let sceneKey = '';
  let ledgerKey = '';
  let skipAsk = false;
  /** In-place updates for the current scene (steps, heat bar), so re-renders never restart its animations. */
  let patch: ((pub: SlowBurnPub) => void) | null = null;
  const timers = new Set<ReturnType<typeof setTimeout>>();

  const later = (fn: () => void, ms: number) => {
    const t = setTimeout(() => (timers.delete(t), fn()), ms);
    timers.add(t);
  };
  const actAs = (a: SlowBurnAction, seat: Seat) => ctx.act(a, seat);
  const anyLocalSeat = (): Seat => ctx.localSeats[0] ?? 0;
  const nameOf = (seat: 0 | 1): string => ctx.players[seat]?.name ?? couple.partners[seat].name;
  const other = (seat: 0 | 1): 0 | 1 => (seat === 0 ? 1 : 0);

  // ---- pieces ----------------------------------------------------------------------------------

  /** Willpower as wax drops collected per partner, with this round's roles and Partner's choice tokens. */
  function ledger(pub: SlowBurnPub, fresh: [boolean, boolean]): HTMLElement {
    const playing = pub.phase === 'ready' || pub.phase === 'choosing' || pub.phase === 'active' || pub.phase === 'resolved';
    const side = (seat: 0 | 1) => {
      const n = pub.scores[seat];
      const shown = Math.min(n, MAX_DROPS);
      const drops = h('span', { class: 'sb-drops', attrs: { 'aria-hidden': 'true' } });
      for (let i = 0; i < shown; i++) {
        const d = dropSvg();
        if (fresh[seat] && i === shown - 1) d.classList.add('new');
        drops.append(d);
      }
      if (n === 0) drops.append(dropSvg('sb-drop empty'));
      if (n > MAX_DROPS) drops.append(h('span', { class: 'sb-drops-more', text: `+${n - MAX_DROPS}` }));
      const role = playing ? (seat === pub.actor ? 'teases' : 'resists') : '';
      const tokens = pub.forfeits[seat];
      return h(
        'div',
        { class: `sb-led-side s${seat}${playing && seat === pub.actor ? ' teaser' : ''}` },
        h('div', { class: 'sb-led-name' }, h('b', { text: nameOf(seat) }), role ? h('span', { class: 'sb-led-role', text: role }) : null),
        h(
          'div',
          { class: 'sb-led-row' },
          drops,
          h('span', { class: 'sb-led-n', text: String(n) }),
          tokens > 0 ? h('span', { class: 'sb-ticket', attrs: { title: "Partner's choice tokens" }, text: `🎟 ${tokens}` }) : null,
        ),
      );
    };
    const tokenWords = ([0, 1] as const)
      .filter((s) => pub.forfeits[s] > 0)
      .map((s) => `, ${nameOf(s)} has ${pub.forfeits[s]} Partner's choice token${pub.forfeits[s] === 1 ? '' : 's'}`)
      .join('');
    return h(
      'div',
      { class: 'sb-ledger', attrs: { role: 'group', 'aria-label': `Willpower: ${nameOf(0)} ${pub.scores[0]}, ${nameOf(1)} ${pub.scores[1]}${tokenWords}` } },
      side(0),
      h('span', { class: 'sb-led-mid', text: 'Willpower' }),
      side(1),
    );
  }

  function card(opts: { heat: SlowBurnPub['heat']; label: string; text: string; sub?: string; tone?: string; token?: string }): HTMLElement {
    return h(
      'article',
      { class: `sb-card${opts.tone ? ` ${opts.tone}` : ''}` },
      h('header', { class: 'sb-card-head' }, h('span', { class: 'sb-card-label', text: opts.label }), heatBadge(opts.heat)),
      opts.token ? h('div', { class: 'sb-card-token', text: opts.token }) : null,
      h('p', { class: 'sb-card-text', text: opts.text }),
      opts.sub ? h('p', { class: 'sb-card-sub', text: opts.sub }) : null,
    );
  }

  function heatBar(pub: SlowBurnPub): HTMLElement {
    const btn = (text: string, label: string, delta: 1 | -1, disabled: boolean) => {
      const b = h('button', {
        class: 'btn small sb-heat-btn',
        text,
        attrs: { type: 'button', 'aria-label': label },
        on: { click: () => (ctx.sound('click'), actAs({ t: 'heat', delta }, anyLocalSeat())) },
      });
      b.disabled = disabled;
      return b;
    };
    return h(
      'div',
      { class: 'sb-heat' },
      h('span', { class: 'sb-heat-lbl', text: 'Heat' }),
      heatBadge(pub.heat),
      h('span', { class: 'sb-heat-btns' }, btn('Cooler', 'Cool the heat down', -1, pub.heat <= 1), btn('Hotter', 'Turn the heat up', 1, pub.heat >= pub.maxHeat)),
    );
  }

  function stepsPanel(steps: readonly string[], idx: number, actor: 0 | 1): HTMLElement {
    const i = Math.max(0, Math.min(steps.length - 1, idx));
    const dots = h('span', { class: 'sb-step-dots', attrs: { 'aria-hidden': 'true' } });
    steps.forEach((_, k) => dots.append(h('i', { class: k < i ? 'done' : k === i ? 'now' : '' })));
    return h(
      'div',
      { class: 'sb-steps', attrs: { 'aria-live': 'polite' } },
      h('div', { class: 'sb-steps-head' }, h('span', { class: 'sb-steps-lbl', text: `Step ${i + 1} of ${steps.length}` }), dots),
      h('p', { class: 'sb-step now', text: fill(steps[i]!, couple, actor) }),
      i > 0 ? h('p', { class: 'sb-step prev', text: fill(steps[i - 1]!, couple, actor) }) : null,
    );
  }

  function skipBtn(label: string, sub: string, onClick: () => void): HTMLButtonElement {
    return h(
      'button',
      { class: 'btn big ghost cu-skip sb-skip', attrs: { type: 'button' }, on: { click: () => onClick() } },
      h('span', { class: 'big-main', text: label }),
      h('span', { class: 'big-sub', text: sub }),
    );
  }

  /**
   * Skip. Online it is your own skip. On one phone it asks who is stopping, because the Partner's choice token goes to
   * the other partner (before, a one-phone Skip always counted as the teaser's, so a resister about to break could
   * skip instead and earn the token themself).
   */
  function skipControls(pub: SlowBurnPub): HTMLElement[] {
    const chosenBy = pub.card?.chosenBy;
    const reward = (skipper: 0 | 1) => {
      const o = other(skipper);
      return chosenBy === o ? `${nameOf(o)} gets the token back` : `${nameOf(o)} gets a token`;
    };
    const doSkip = (seat: 0 | 1) => {
      skipAsk = false;
      ctx.sound('click');
      actAs({ t: 'skip' }, seat);
    };
    if (!onePhone) {
      const me = anyLocalSeat() as 0 | 1;
      return [skipBtn('Skip', `No points · ${reward(me)}`, () => doSkip(me))];
    }
    if (!skipAsk) {
      return [
        skipBtn('Skip', 'No points · then say who is stopping', () => {
          skipAsk = true;
          ctx.sound('click');
          if (lastView) footer(lastView);
        }),
      ];
    }
    return [
      h(
        'div',
        { class: 'sb-skip-ask', attrs: { role: 'group', 'aria-label': 'Who is skipping?' } },
        h('p', { class: 'sb-skip-q', text: 'Who is stopping? No points either way.' }),
        h('div', { class: 'sb-skip-row' }, ...([0, 1] as const).map((s) => skipBtn(`${nameOf(s)} skips`, reward(s), () => doSkip(s)))),
        h('button', {
          class: 'btn small ghost sb-skip-cancel',
          text: 'Keep playing',
          attrs: { type: 'button' },
          on: {
            click: () => {
              skipAsk = false;
              if (lastView) footer(lastView);
            },
          },
        }),
      ),
    ];
  }

  function stage(withCandle: boolean, cardEl: HTMLElement, side: HTMLElement | null, extra = ''): HTMLElement {
    return h(
      'div',
      { class: `sb-stage${withCandle ? '' : ' no-candle'}${side ? '' : ' no-side'}${extra ? ` ${extra}` : ''}` },
      withCandle ? h('div', { class: 'sb-stage-candle' }, candle.el) : null,
      h('div', { class: 'sb-stage-card' }, cardEl),
      side ? h('div', { class: 'sb-stage-side' }, side) : null,
    );
  }

  // ---- scenes (rebuilt only when the phase, card or outcome changes) ------------------------------

  function buildScene(view: SlowBurnView): void {
    const { pub } = view;
    const resister = other(pub.actor);
    const A = nameOf(pub.actor);
    const R = nameOf(resister);
    patch = null;

    if (pub.phase === 'over') {
      candle.sync('spent', { label: 'The candle is out' });
      const tied = pub.scores[0] === pub.scores[1];
      const why =
        pub.endReason === 'ended'
          ? 'You ended the night early.'
          : pub.endReason === 'empty'
            ? 'No more cards fit your settings, so the deck burned out.'
            : pub.endReason === 'left'
              ? `${nameOf(pub.gone[0] ? 0 : 1)} left the game.`
              : `All ${pub.rounds} rounds played.`;
      const favours = ([0, 1] as const)
        .filter((s) => pub.forfeits[s] > 0)
        .map((s) => `${nameOf(s)} can claim ${pub.forfeits[s]} favour${pub.forfeits[s] === 1 ? '' : 's'} tonight.`)
        .join(' ');
      scr.setBody(
        stage(
          true,
          card({
            heat: pub.heat,
            label: 'Slow Burn · the end',
            text: tied ? `Even willpower: ${pub.scores[0]} drops each.` : `${nameOf(pub.scores[0] > pub.scores[1] ? 0 : 1)} held out best.`,
            sub: [why, favours].filter(Boolean).join(' '),
          }),
          null,
        ),
      );
      scr.setFooter();
      return;
    }

    if (pub.phase === 'reward') {
      const raw = pub.rewardCard ? CARD_BY_ID.get(pub.rewardCard.id) : undefined;
      const tied = pub.scores[0] === pub.scores[1];
      const W = nameOf(pub.rewardActor);
      candle.sync('glow', { label: 'A fresh candle' });
      scr.setBody(
        stage(
          true,
          raw && pub.rewardCard
            ? card({
                heat: pub.rewardCard.heat,
                label: tied ? 'Shared request' : `Winner's request · ${W}`,
                text: requestText(fill(raw.text, couple, pub.rewardActor)),
                sub: tied
                  ? `Willpower tied ${pub.scores[0]} to ${pub.scores[1]}: enjoy this one together.`
                  : `${W} held out best, ${pub.scores[pub.rewardActor]} drops to ${pub.scores[other(pub.rewardActor)]}.`,
                tone: 'reward',
              })
            : card({ heat: pub.heat, label: 'Slow Burn', text: 'Every round played.' }),
          null,
        ),
      );
      scr.setFooter(bigButton('Done · finish the night', () => actAs({ t: 'done' }, anyLocalSeat()), { variant: 'primary' }));
      return;
    }

    const active = pub.card!;
    const meta = ROUND_TYPES[active.deck];
    const raw = CARD_BY_ID.get(active.id);
    const text = raw ? fill(raw.text, couple, pub.actor) : '';
    const label = `${meta.label} · ${A} teases`;
    const token = active.chosenBy !== undefined ? `🎟 Picked by ${nameOf(active.chosenBy)}` : undefined;

    if (pub.phase === 'choosing') {
      const chooser = pub.chooser ?? resister;
      const options = pub.options ?? view.priv?.options ?? null;
      if (ctx.localSeats.includes(chooser) && options) {
        const list = h(
          'div',
          { class: 'sb-options' },
          ...options.map((id) => {
            const c = CARD_BY_ID.get(id);
            return h(
              'button',
              { class: 'sb-option', attrs: { type: 'button' }, on: { click: () => (sounds.card(), actAs({ t: 'pickFor', id }, chooser)) } },
              h('span', { class: 'sb-option-meta' }, c ? heatBadge(c.heat) : null, c ? h('span', { text: clock(c.secs) }) : null),
              h('span', { class: 'sb-option-text', text: c ? fill(c.text, couple, pub.actor) : id }),
            );
          }),
        );
        const head = h('p', { class: 'sb-lede', text: `🎟 ${nameOf(chooser)}, pick the ${meta.label} card ${A} will do to you.` });
        const heatSlot = h('div', { class: 'sb-heat-slot' }, heatBar(pub));
        scr.setBody(head, list, heatSlot);
        patch = (p) => heatSlot.replaceChildren(heatBar(p));
      } else {
        scr.setBody(
          stage(false, card({ heat: pub.heat, label: `${meta.label} · Partner's choice`, text: `${nameOf(chooser)} spent a token and is picking your card…` }), null),
        );
      }
      scr.setFooter();
      return;
    }

    if (pub.phase === 'ready') {
      candle.sync('unlit', { secs: active.secs, label: 'Ready' });
      const info =
        active.stepsCount > 0
          ? `${active.stepsCount} guided steps over ${clock(active.secs)}. ${breakRule(active.deck, R)}`
          : `${R} resists. ${breakRule(active.deck, R)}`;
      const heatSlot = h('div', { class: 'sb-heat-slot' }, heatBar(pub));
      scr.setBody(stage(true, card({ heat: active.heat, label, text, token, sub: info }), null, 'ready'), heatSlot);
      patch = (p) => heatSlot.replaceChildren(heatBar(p));
      return;
    }

    if (pub.phase === 'active') {
      candle.sync('burning', { key: pub.timer?.n ?? 0, limitMs: pub.timer?.limitMs ?? active.secs * 1000 });
      const steps = raw?.steps && raw.steps.length > 0 ? raw.steps : null;
      const side = h('div', { class: 'sb-side' });
      const fillSide = (p: SlowBurnPub) =>
        side.replaceChildren(steps ? stepsPanel(steps, p.stepIndex, p.actor) : h('p', { class: 'sb-rule', text: breakRule(active.deck, R) }));
      fillSide(pub);
      scr.setBody(stage(true, card({ heat: active.heat, label, text, token }), side));
      let shownStep = pub.stepIndex;
      patch = (p) => {
        if (p.stepIndex === shownStep) return;
        shownStep = p.stepIndex;
        fillSide(p);
      };
      return;
    }

    // resolved
    const held = pub.roundOutcome === 'held';
    const last = pub.log[pub.log.length - 1];
    const heldFor = last && last.o === (held ? 'held' : 'broke') ? last.s : null;
    if (held) candle.sync('spent', { label: 'Burned down' });
    else candle.sync('snuffed', { secs: heldFor ?? undefined, label: 'Snuffed', burn: heldFor !== null ? heldFor / Math.max(1, active.secs) : undefined });
    const followUp = raw?.followUp ? fill(raw.followUp, couple, pub.actor) : null;
    const outcome = card({
      heat: active.heat,
      label: held ? 'Held out' : 'Snuffed',
      text: held ? `${R} held out the whole candle.` : `${R} broke.`,
      sub: held
        ? `+1 wax drop of willpower for ${R} · ${clock(active.secs)}`
        : `+1 wax drop of willpower for ${A}${heldFor !== null ? ` · ${R} lasted ${clock(heldFor)}` : ''}`,
      tone: held ? 'held' : 'broke',
    });
    const side = followUp
      ? h('div', { class: 'sb-follow' }, h('span', { class: 'sb-follow-lbl', text: 'Now say it' }), h('p', { class: 'sb-follow-text', text: followUp }))
      : null;
    const heatSlot = h('div', { class: 'sb-heat-slot' }, heatBar(pub));
    scr.setBody(stage(true, outcome, side), heatSlot);
    patch = (p) => heatSlot.replaceChildren(heatBar(p));
  }

  /** The action buttons for ready, active and resolved (cheap, rebuilt every render). */
  function footer(view: SlowBurnView): void {
    const { pub } = view;
    const resister = other(pub.actor);
    const R = nameOf(resister);
    const A = nameOf(pub.actor);
    if (pub.phase === 'ready') {
      const spend =
        ctx.localSeats.includes(resister) && pub.forfeits[resister] > 0
          ? bigButton(`🎟 ${onePhone ? `${R}: pick` : 'Pick'} ${A}'s card`, () => (ctx.sound('shuffle'), actAs({ t: 'spend' }, resister)), {
              sub: `Spend a Partner's choice token (${pub.forfeits[resister]} left)`,
            })
          : null;
      scr.setFooter(
        bigButton('Light the candle', () => actAs({ t: 'start' }, anyLocalSeat()), { variant: 'primary', sub: `${clock(pub.card!.secs)} · ${R} holds out` }),
        spend,
        ...skipControls(pub),
      );
    } else if (pub.phase === 'active') {
      const canBreak = ctx.localSeats.includes(resister);
      scr.setFooter(
        canBreak
          ? bigButton(onePhone ? `${R}: I broke!` : 'I broke!', () => actAs({ t: 'broke' }, resister), {
              variant: 'danger',
              sub: `Snuffs the candle · ${A} gets the drop`,
            })
          : note(`Tease ${R}. The candle burns until ${R} breaks or it burns out.`),
        ...skipControls(pub),
      );
    } else if (pub.phase === 'resolved') {
      const last = pub.round >= pub.rounds;
      scr.setFooter(
        bigButton(last ? "Reveal the winner's request" : 'Next round', () => actAs({ t: 'next' }, anyLocalSeat()), {
          variant: 'primary',
          sub: last ? undefined : `${R} teases next, ${A} resists`,
        }),
      );
    }
  }

  // ---- render ----------------------------------------------------------------------------------

  function render(view: SlowBurnView): void {
    lastView = view;
    const { pub } = view;

    // Sounds on transitions (both phones hear them).
    if (pub.phase === 'ready' && pub.card?.id !== prevCardId) sounds.card();
    if (pub.phase === 'active' && prevPhase === 'ready') sounds.strike();
    if (pub.phase === 'resolved' && prevPhase === 'active') (pub.roundOutcome === 'held' ? sounds.held : sounds.snuff)();
    if (pub.phase === 'reward' && prevPhase !== null && prevPhase !== 'reward') sounds.finale();
    if (pub.phase === 'active' && prevPhase === 'active' && pub.stepIndex !== prevStep && (pub.card?.stepsCount ?? 0) > 1) sounds.step();

    const fresh: [boolean, boolean] = [false, false];
    if (prevScores) {
      for (const s of [0, 1] as const) fresh[s] = pub.scores[s] > prevScores[s];
      if (fresh[0] || fresh[1]) later(() => sounds.drop(), 420);
    }

    const lk = `${pub.scores}|${pub.forfeits}|${pub.actor}|${pub.phase === 'reward' || pub.phase === 'over'}`;
    if (lk !== ledgerKey) {
      ledgerKey = lk;
      scr.setPrompt(ledger(pub, fresh));
    }

    const options = pub.options ?? view.priv?.options ?? [];
    const sk = `${pub.phase}|${pub.card?.id ?? ''}|${pub.roundOutcome ?? ''}|${pub.chooser ?? ''}|${options.join(',')}|${pub.rewardCard?.id ?? ''}`;
    if (sk !== sceneKey) {
      sceneKey = sk;
      skipAsk = false;
      buildScene(view);
    } else {
      patch?.(pub);
    }
    footer(view);

    scr.setHeader(`Round ${pub.round} of ${pub.rounds}`, pub.card ? ROUND_TYPES[pub.card.deck].label : '');

    prevPhase = pub.phase;
    prevCardId = pub.card?.id ?? null;
    prevStep = pub.stepIndex;
    prevScores = [pub.scores[0], pub.scores[1]];
  }

  return {
    update(view) {
      render(view);
    },
    destroy() {
      for (const t of timers) clearTimeout(t);
      timers.clear();
      candle.destroy();
      scr.destroy();
    },
  };
}
