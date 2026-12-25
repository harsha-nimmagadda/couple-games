/**
 * Velvet Booth play screen. Two decks on a velvet table (silver Truth, ember Dare); the drawn card flips up and lands
 * in front; Partner's choice tokens are brass tickets with their own explainer; heat is a glowing strip on the table
 * edge. Layout: portrait stacks table, card and actions; short landscape uses the shell's grid (table left, actions
 * right).
 */
import { fill } from '../../couple/content';
import { HEATS, type Heat } from '../../couple/setup';
import { heatBadge, skipButton, Timer } from '../../couple/ui';
import { avatar, bigButton, note, PartyScreen } from '../../party/kit';
import { h } from '../../ui/dom';
import type { GameUI, Seat, UICtx } from '../types';
import { ticketSvg } from './art';
import { CARD_BY_ID } from './cards';
import type { ToDAction, ToDPriv, ToDPub, ToDSettings, ToDView } from './engine';
import { renderResults, setResultsCouple } from './results';
import { sounds } from './sounds';

const reducedMotion = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function withTicket(el: HTMLElement): HTMLElement {
  el.insertAdjacentHTML('afterbegin', ticketSvg());
  return el;
}

export function createUI(ctx: UICtx<ToDAction, ToDSettings>): GameUI<ToDPub, ToDPriv> {
  const couple = ctx.settings.couple;
  setResultsCouple(couple);
  const scr = new PartyScreen(ctx.mount, { className: 'tod' });
  const timer = new Timer({ onDone: () => sounds.bell() });
  const name = (s: Seat): string => ctx.players[s]?.name ?? couple.partners[s === 1 ? 1 : 0].name;
  const anyLocalSeat = (): Seat => ctx.localSeats[0] ?? 0;
  const act = (a: ToDAction, seat: Seat) => ctx.act(a, seat);

  // ---- heat strip (persistent: its glowing fill slides when the heat changes) ----------------------------------
  const heatFill = h('span', { class: 'tod-heat-fill' });
  const heatSegs = ([1, 2, 3, 4] as Heat[]).map((n) => h('span', { class: 'tod-heat-seg', attrs: { 'data-n': String(n) } }));
  const heatWord = h('b', { class: 'tod-heat-word' });
  const heatTrack = h('span', { class: 'tod-heat-track', attrs: { role: 'img' } }, heatFill, ...heatSegs);
  const cooler = h('button', { class: 'btn tod-heat-btn', text: 'Cooler', attrs: { type: 'button', 'aria-label': 'Cool down the heat' }, on: { click: () => act({ t: 'heat', delta: -1 }, anyLocalSeat()) } });
  const hotter = h('button', { class: 'btn tod-heat-btn hot', text: 'Hotter', attrs: { type: 'button', 'aria-label': 'Turn up the heat' }, on: { click: () => act({ t: 'heat', delta: 1 }, anyLocalSeat()) } });
  const heatStrip = h('div', { class: 'tod-heat' }, cooler, h('div', { class: 'tod-heat-mid' }, h('span', { class: 'tod-heat-label' }, 'Heat ', heatWord), heatTrack), hotter);

  function syncHeat(pub: ToDPub): void {
    heatWord.textContent = HEATS[pub.heat].label;
    heatFill.style.transform = `scaleX(${pub.heat / 4})`;
    heatStrip.dataset.heat = String(pub.heat);
    heatSegs.forEach((seg, i) => {
      seg.classList.toggle('on', i + 1 <= pub.heat);
      seg.classList.toggle('locked', i + 1 > pub.maxHeat);
    });
    heatTrack.setAttribute('aria-label', `Heat ${HEATS[pub.heat].label}, ${pub.heat} of ${pub.maxHeat} allowed`);
    cooler.disabled = pub.heat <= 1;
    hotter.disabled = pub.heat >= pub.maxHeat;
  }

  // ---- ticket rail + explainer (persistent so the explainer stays open across updates) --------------------------
  const holders = ([0, 1] as const).map(() => h('span', { class: 'tod-tk-holder' }));
  const explain = h(
    'div',
    { class: 'tod-tk-explain', attrs: { hidden: '', id: 'tod-tk-explain' } },
    h('p', { class: 'tod-tk-explain-title', text: "Partner's choice tickets" }),
    h(
      'ol',
      { class: 'tod-tk-steps' },
      h('li', {}, h('b', { text: 'Skip a card' }), h('span', { text: ' and your partner is handed a ticket.' })),
      h('li', {}, h('b', { text: 'Spend it on their turn,' }), h('span', { text: ' before they pick: you get 3 dares and choose the one they do.' })),
      h('li', {}, h('b', { text: 'They skip your pick?' }), h('span', { text: ' The ticket comes back to you.' })),
      h('li', {}, h('b', { text: 'Left over at the end?' }), h('span', { text: ' Each ticket is a favour to claim tonight.' })),
    ),
  );
  const helpBtn = h('button', {
    class: 'tod-tk-help',
    text: 'How tickets work',
    attrs: { type: 'button', 'aria-expanded': 'false', 'aria-controls': 'tod-tk-explain' },
    on: {
      click: () => {
        explain.hidden = !explain.hidden;
        helpBtn.setAttribute('aria-expanded', String(!explain.hidden));
        helpBtn.textContent = explain.hidden ? 'How tickets work' : 'Hide';
      },
    },
  });
  const ticketRail = h(
    'div',
    { class: 'tod-tickets' },
    h('div', { class: 'tod-tk-row' }, withTicket(h('span', { class: 'tod-tk-title', text: 'Tickets' })), ...holders, helpBtn),
    explain,
  );

  function syncTickets(pub: ToDPub): void {
    for (const s of [0, 1] as const) {
      const n = pub.forfeits[s];
      const el = holders[s]!;
      el.classList.toggle('has', n > 0);
      el.textContent = `${name(s)} ${n}`;
      el.setAttribute('aria-label', `${name(s)} holds ${n} ticket${n === 1 ? '' : 's'}`);
    }
  }

  // ---- the drawn card (persistent per card id, so the flip plays once) ----------------------------------------
  let cardKey = '';
  let cardEl: HTMLElement | null = null;

  function drawnCard(pub: ToDPub): HTMLElement {
    const active = pub.card!;
    const key = `${active.id}|${active.chosenBy ?? ''}|${pub.actor}`;
    if (cardEl && key === cardKey) return cardEl;
    cardKey = key;
    const raw = CARD_BY_ID.get(active.id);
    const isTruth = active.kind === 'truth';
    const partner: Seat = pub.actor === 0 ? 1 : 0;
    const sub = isTruth ? 'Answer out loud, then tap Answered.' : active.secs ? `${active.secs}-second dare: the clock is running.` : 'Tap Done when it is done.';
    cardEl = h(
      'article',
      { class: `tod-card ${active.kind}${reducedMotion() ? '' : ' drawn'}`, attrs: { 'aria-live': 'polite' } },
      h(
        'div',
        { class: 'tod-card-face' },
        h('div', { class: 'tod-card-top' }, h('span', { class: 'tod-card-kind', text: `${isTruth ? 'Truth' : 'Dare'} · ${name(pub.actor)}` }), heatBadge(active.heat)),
        h('p', { class: 'tod-card-text', text: raw ? fill(raw.text, couple, pub.actor) : active.id }),
        h('p', { class: 'tod-card-sub', text: sub }),
      ),
      active.chosenBy !== undefined ? withTicket(h('div', { class: 'tod-card-stub' }, h('span', { text: `${name(partner)}'s pick` }))) : null,
    );
    return cardEl;
  }

  // ---- decks -------------------------------------------------------------------------------------------------
  function deck(kind: 'truth' | 'dare', enabled: boolean, actor: Seat): HTMLElement {
    const label = kind === 'truth' ? 'Truth' : 'Dare';
    const btn = h(
      'button',
      {
        class: `tod-deck ${kind}`,
        attrs: { type: 'button', 'aria-label': `${label}: draw a ${kind} card` },
        on: {
          click: () => {
            btn.classList.add('lift');
            act({ t: 'choose', kind }, actor);
          },
        },
      },
      h('span', { class: 'tod-deck-card back b2' }),
      h('span', { class: 'tod-deck-card back b1' }),
      h('span', { class: 'tod-deck-card top' }, h('span', { class: 'tod-deck-word', text: label }), h('span', { class: 'tod-deck-hint', text: kind === 'truth' ? 'answer out loud' : 'act it out' })),
    );
    btn.disabled = !enabled;
    return btn;
  }

  function turnPlate(pub: ToDPub, sub: string): HTMLElement {
    return h(
      'div',
      { class: 'tod-turn' },
      avatar(name(pub.actor), pub.actor, 'md'),
      h('span', { class: 'tod-turn-text' }, h('span', { class: 'tod-turn-name', text: `${name(pub.actor)}'s turn` }), h('span', { class: 'tod-turn-sub', text: sub })),
    );
  }

  // ---- sounds from state changes (so both phones hear the same table) -----------------------------------------
  let prev: ToDPub | null = null;
  function soundsFor(pub: ToDPub): void {
    const p = prev;
    prev = pub;
    if (!p) return;
    if (pub.card && pub.card.id !== p.card?.id) sounds.draw();
    if (pub.phase === 'choosing' && p.phase !== 'choosing') sounds.tear();
    const done = pub.completed[0] + pub.completed[1];
    const was = p.completed[0] + p.completed[1];
    if (done > was) sounds.chime();
    else if (pub.skipped[0] + pub.skipped[1] > p.skipped[0] + p.skipped[1]) {
      sounds.slide();
      sounds.ticket();
    }
    if (pub.heat !== p.heat) sounds.heat(pub.heat > p.heat);
  }

  function render(view: ToDView, viewer: Seat | null): void {
    const { pub } = view;
    soundsFor(pub);
    syncHeat(pub);
    syncTickets(pub);
    const actor = pub.actor;
    const partner: Seat = actor === 0 ? 1 : 0;
    const roundText = pub.rounds === 'endless' ? `Round ${pub.round}` : `Round ${pub.round} of ${pub.rounds}`;
    scr.el.dataset.phase = pub.phase;

    if (pub.phase === 'over') {
      timer.sync(null, 0);
      scr.setHeader('Last call', pub.endReason === 'empty' ? 'Decks empty' : 'Finished');
      scr.setPrompt();
      scr.setBody(h('div', { class: 'tod-over' }, renderResults({ pub, outcome: { winners: [0, 1] }, players: ctx.players, localSeats: ctx.localSeats })));
      scr.setFooter();
      return;
    }

    const endBtn = pub.rounds === 'endless' ? bigButton('Call it a night', () => act({ t: 'end' }, anyLocalSeat()), { variant: 'ghost' }) : null;

    if (pub.phase === 'choosing') {
      cardEl = null;
      timer.sync(null, 0);
      const chooser = pub.chooser ?? partner;
      scr.setHeader(roundText, "Partner's choice");
      scr.setPrompt(turnPlate(pub, `${name(chooser)} is picking the dare`));
      const options = pub.options ?? view.priv?.options ?? null;
      const iChoose = ctx.localSeats.includes(chooser) && !!options;
      if (iChoose) {
        const list = h(
          'div',
          { class: 'tod-options' },
          ...options!.map((id, i) => {
            const c = CARD_BY_ID.get(id);
            const b = h(
              'button',
              { class: 'tod-option', attrs: { type: 'button' }, on: { click: () => act({ t: 'pickFor', id }, chooser) } },
              h('span', { class: 'tod-option-meta' }, h('span', { class: 'tod-option-n', text: `Dare ${i + 1}` }), c ? heatBadge(c.heat) : null, c?.secs ? h('span', { class: 'tod-option-secs', text: `${c.secs}s` }) : null),
              h('span', { class: 'tod-option-text', text: c ? fill(c.text, couple, actor) : id }),
            );
            b.style.setProperty('--i', String(i));
            return b;
          }),
        );
        scr.setBody(withTicket(h('p', { class: 'tod-choose-note', text: `${name(chooser)}, choose the dare ${name(actor)} does:` })), list, heatStrip, ticketRail);
      } else {
        const whose = ctx.mode === 'online' && ctx.localSeats.includes(actor) ? 'your' : `${name(actor)}'s`;
        scr.setBody(
          h('div', { class: 'tod-torn' }, withTicket(h('span', { class: 'tod-torn-stub' })), h('p', { text: `${name(chooser)} tore a Partner's choice ticket and is picking ${whose} dare…` })),
          heatStrip,
          ticketRail,
        );
      }
      scr.setFooter();
      return;
    }

    if (pub.phase === 'pick') {
      cardEl = null;
      cardKey = '';
      timer.sync(null, 0);
      const myTurn = ctx.localSeats.includes(actor);
      scr.setHeader(roundText, 'Choose a deck');
      scr.setPrompt(turnPlate(pub, myTurn ? 'Tap a deck: Truth or Dare?' : `${name(actor)} is choosing a deck`));
      const table = h('div', { class: 'tod-table' }, deck('truth', myTurn, actor), deck('dare', myTurn, actor));
      scr.setBody(table, myTurn ? null : note(`Waiting for ${name(actor)} to draw…`, { pulse: true }), heatStrip, ticketRail);

      const canSpend = ctx.localSeats.includes(partner) && pub.forfeits[partner] > 0;
      const spendBtn = canSpend
        ? bigButton(ctx.mode === 'pass' ? `${name(partner)}: spend a ticket` : 'Spend a ticket', () => act({ t: 'spend' }, partner), {
            variant: 'ghost',
            sub: `Choose ${name(actor)}'s dare from 3 · ${pub.forfeits[partner]} left`,
          })
        : null;
      if (spendBtn) {
        spendBtn.classList.add('tod-spend');
        spendBtn.querySelector('.big-main')?.insertAdjacentHTML('afterbegin', ticketSvg());
      }
      scr.setFooter(myTurn ? bigButton('Surprise me', () => act({ t: 'choose', kind: 'random' }, actor), { sub: 'Either deck, by chance' }) : null, spendBtn, endBtn);
      return;
    }

    // phase === 'card'
    const active = pub.card!;
    const isTruth = active.kind === 'truth';
    scr.setHeader(roundText, isTruth ? 'Truth' : 'Dare');
    // The clock rides on the nameplate so it is always in view, above the card, in portrait and landscape.
    const plate = turnPlate(pub, isTruth ? `Answer ${name(partner)} out loud` : active.chosenBy !== undefined ? `${name(partner)} picked this dare` : `${name(actor)}'s dare`);
    timer.sync(pub.timer ? pub.timer.n : null, pub.timer?.limitMs ?? 0);
    plate.append(timer.el);
    scr.setPrompt(plate);
    scr.setBody(h('div', { class: 'tod-table play' }, drawnCard(pub)), heatStrip, ticketRail);

    const canSkip = ctx.localSeats.includes(actor);
    // On one phone the partner confirms; online whoever taps (it is housekeeping either partner may do).
    const doneSeat = ctx.mode === 'pass' ? partner : (viewer ?? anyLocalSeat());
    scr.setFooter(
      bigButton(isTruth ? 'Answered' : 'Done', () => act({ t: 'done' }, doneSeat), { variant: 'good' }),
      canSkip
        ? skipButton(() => act({ t: 'skip' }, actor), {
            label: 'Skip',
            sub: active.chosenBy !== undefined ? `${name(partner)} gets the ticket back` : `${name(partner)} gets a Partner's choice ticket`,
          })
        : null,
    );
  }

  return {
    update(view, viewer) {
      render(view, viewer);
    },
    destroy() {
      timer.destroy();
      scr.destroy();
    },
  };
}
