/**
 * Director's Cut play screen. A film set at night:
 *  - build: four film-strip reels (Setting, Cast, Mood, Twist) that spin vertically and lock with a clack; tap or flick
 *    a reel to respin it, then lock the script;
 *  - motives: each actor gets a typed script page in private (one phone: the shell's curtain, then "Locked in ✓" while
 *    lingering; online: only your own page is ever in your view);
 *  - slate: the clapperboard waits; its snap ("Action!") starts the scene timer;
 *  - scene: the rolling plate (clapper + timer), director's notes (escalation prompts), the call sheet, scene heat;
 *  - reveal: both script pages flip face-up together; each partner judges the other's;
 *  - date night: a printed ticket itinerary you tick through; the stub tears off when every step is done.
 * Layout: portrait stacks everything with the actions at the bottom; short landscape uses the shell's grid (content
 * left, scrolling; actions right).
 */
import { fill } from '../../couple/content';
import { HEATS, type Heat } from '../../couple/setup';
import { heatBadge, Timer } from '../../couple/ui';
import { bigButton, buttonRow, note, PartyScreen, SecretCard } from '../../party/kit';
import { h } from '../../ui/dom';
import type { GameUI, Seat, UICtx } from '../types';
import { DATE_BY_ID } from './datenight';
import { DATE_SLOT_KEYS, REEL_KEYS, type SceneAction, type ScenePriv, type ScenePub, type SceneSettings, type SceneView } from './engine';
import { ESCALATION_BY_ID, MOTIVE_BY_ID, REEL_BY_ID, type ReelKey } from './reels';
import { renderResults, setResultsCouple, SLOT_LABEL, verdictWord } from './results';
import { sounds } from './sounds';

const reducedMotion = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Play a one-shot CSS animation class on `el` and drop the class when `endOn`'s animation ends, so re-inserting the
 * element on a later update (the screen re-appends its pieces) does not replay it. Every animation rests at its end.
 */
function playOnce(el: HTMLElement, cls: string, endOn: Element = el): void {
  if (reducedMotion()) return;
  el.classList.add(cls);
  const done = (e: Event) => {
    if (e.target !== endOn) return;
    el.classList.remove(cls);
    endOn.removeEventListener('animationend', done);
  };
  endOn.addEventListener('animationend', done);
}

/** Set a stamp's words; it thumps down only when the words change to something new. */
function setStamp(stamp: Element | null, text: string): void {
  if (!(stamp instanceof HTMLElement) || stamp.textContent === text) return;
  stamp.textContent = text;
  if (text) playOnce(stamp, 'thump');
}

const REEL_NAME: Record<ReelKey, string> = { setting: 'Setting', characters: 'Cast', mood: 'Mood', twist: 'Twist' };
const REEL_LETTER: Record<ReelKey, string> = { setting: 'A', characters: 'B', mood: 'C', twist: 'D' };
/** Reels lock one after another, this far apart (keep in step with sounds.spin). */
const STAGGER_MS = 110;

export function createUI(ctx: UICtx<SceneAction, SceneSettings>): GameUI<ScenePub, ScenePriv> {
  const couple = ctx.settings.couple;
  setResultsCouple(couple);
  const scr = new PartyScreen(ctx.mount, { className: 'sm' });
  const timer = new Timer({ onDone: () => sounds.bell() });
  const name = (s: Seat): string => ctx.players[s]?.name ?? couple.partners[s === 1 ? 1 : 0].name;
  const other = (s: Seat): 0 | 1 => (s === 0 ? 1 : 0);
  const anyLocalSeat = (): Seat => ctx.localSeats[0] ?? 0;
  const act = (a: SceneAction, seat: Seat = anyLocalSeat()) => ctx.act(a, seat);
  const reelText = (pub: ScenePub, k: ReelKey): string => {
    const c = pub.reels ? REEL_BY_ID.get(pub.reels[k]) : undefined;
    return c ? fill(c.text, couple, 0) : '';
  };

  // ---- scene heat dial (persistent) ------------------------------------------------------------------------------
  const heatWord = h('b', { class: 'sm-heat-word' });
  const heatSegs = ([1, 2, 3, 4] as Heat[]).map(() => h('span', { class: 'sm-heat-seg' }));
  const heatTrack = h('span', { class: 'sm-heat-track', attrs: { role: 'img' } }, ...heatSegs);
  const cooler = h('button', { class: 'btn sm-heat-btn', text: 'Cooler', attrs: { type: 'button', 'aria-label': 'Turn the scene heat down' }, on: { click: () => act({ t: 'heat', delta: -1 }) } });
  const hotter = h('button', { class: 'btn sm-heat-btn', text: 'Hotter', attrs: { type: 'button', 'aria-label': 'Turn the scene heat up' }, on: { click: () => act({ t: 'heat', delta: 1 }) } });
  const heatDial = h('div', { class: 'sm-heat' }, cooler, h('span', { class: 'sm-heat-mid' }, h('span', { class: 'sm-heat-label' }, 'Scene heat ', heatWord), heatTrack), hotter);

  function syncHeat(pub: ScenePub): HTMLElement | null {
    if (pub.maxHeat <= 1) return null;
    heatWord.textContent = HEATS[pub.sceneHeat].label;
    heatSegs.forEach((seg, i) => {
      seg.classList.toggle('on', i + 1 <= pub.sceneHeat);
      seg.classList.toggle('locked', i + 1 > pub.maxHeat);
    });
    heatTrack.setAttribute('aria-label', `Scene heat ${HEATS[pub.sceneHeat].label}, ${pub.sceneHeat} of ${pub.maxHeat} allowed`);
    cooler.disabled = pub.sceneHeat <= 1;
    hotter.disabled = pub.sceneHeat >= pub.maxHeat;
    return heatDial;
  }

  // ---- the four reels (persistent: a reel only spins when its card changes) ---------------------------------------
  interface ReelView {
    el: HTMLButtonElement;
    gate: HTMLElement;
    heat: HTMLElement;
    id: string;
    busyUntil: number;
  }
  const reels = {} as Record<ReelKey, ReelView>;
  for (const k of REEL_KEYS) {
    const gate = h('span', { class: 'sm-reel-gate' });
    const heat = h('span', { class: 'sm-reel-heat' });
    const el = h(
      'button',
      { class: 'sm-reel', attrs: { type: 'button', 'data-reel': k } },
      h(
        'span',
        { class: 'sm-reel-tag' },
        h('span', { class: 'sm-reel-n', text: REEL_LETTER[k] }),
        h('span', { class: 'sm-reel-name', text: REEL_NAME[k] }),
        heat,
        h('span', { class: 'sm-reel-hint', text: '↻ respin', attrs: { 'aria-hidden': 'true' } }),
      ),
      gate,
    );
    const rv: ReelView = { el, gate, heat, id: '', busyUntil: 0 };
    reels[k] = rv;
    const respin = () => {
      const now = performance.now();
      if (now < rv.busyUntil) return;
      rv.busyUntil = now + 380;
      act({ t: 'rerollReel', reel: k });
    };
    // Tap respins; a flick (any direction, mouse or touch) respins too. The page still scrolls vertically on touch.
    let start: { x: number; y: number; t: number } | null = null;
    let flicked = false;
    el.addEventListener('pointerdown', (e) => {
      start = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      flicked = false;
    });
    el.addEventListener('pointerup', (e) => {
      if (!start) return;
      const dist = Math.hypot(e.clientX - start.x, e.clientY - start.y);
      if (dist > 28 && e.timeStamp - start.t < 700) {
        flicked = true;
        respin();
      }
      start = null;
    });
    el.addEventListener('pointercancel', () => (start = null));
    el.addEventListener('click', () => {
      if (flicked) {
        flicked = false;
        return;
      }
      respin();
    });
  }

  /** Update the reels; returns how many changed (they spin and lock, staggered). */
  function syncReels(pub: ScenePub): number {
    let changed = 0;
    for (const k of REEL_KEYS) {
      const rv = reels[k];
      const id = pub.reels?.[k] ?? '';
      const card = REEL_BY_ID.get(id);
      const text = reelText(pub, k);
      rv.el.setAttribute('aria-label', `${REEL_NAME[k]}: ${text}. Tap to respin.`);
      rv.heat.textContent = card ? HEATS[card.heat].label : '';
      if (id === rv.id) continue;
      const textEl = h('span', { class: 'sm-reel-text', text });
      const frame = h('span', { class: 'sm-reel-frame' }, h('span', { class: 'sm-reel-blur', attrs: { 'aria-hidden': 'true' } }), textEl);
      frame.style.setProperty('--d', `${changed * STAGGER_MS}ms`);
      playOnce(frame, 'spin', textEl);
      rv.gate.replaceChildren(frame);
      rv.id = id;
      changed++;
    }
    return changed;
  }

  // ---- call sheet: the locked scene, compact (persistent so its open/closed state survives updates) ---------------
  const sheetRows = h('dl', { class: 'sm-sheet-rows' });
  const callSheet = h('details', { class: 'sm-sheet', attrs: { open: '' } }, h('summary', { class: 'sm-sheet-title', text: 'Call sheet' }), sheetRows);
  let sheetKey = '';
  function syncSheet(pub: ScenePub): HTMLElement | null {
    if (!pub.reels) return null;
    const key = REEL_KEYS.map((k) => pub.reels![k]).join('|');
    if (key !== sheetKey) {
      sheetKey = key;
      sheetRows.replaceChildren(...REEL_KEYS.flatMap((k) => [h('dt', { text: REEL_NAME[k] }), h('dd', { text: reelText(pub, k) })]));
    }
    return callSheet;
  }

  // ---- script pages ----------------------------------------------------------------------------------------------
  function scriptPage(seat: 0 | 1, motiveId: string, opts: { cls?: string; slug?: string; note?: string } = {}): HTMLElement {
    const m = MOTIVE_BY_ID.get(motiveId);
    return h(
      'article',
      { class: `sm-page ${opts.cls ?? ''}`.trim() },
      h('span', { class: 'sm-page-head' }, h('span', { text: 'Sides · eyes only' }), h('span', { class: 'sm-page-for', text: name(seat) })),
      h('span', { class: 'sm-page-slug', text: opts.slug ?? 'Your secret motive' }),
      h('p', { class: 'sm-page-text', text: m ? fill(m.text, couple, seat) : '' }),
      opts.note ? h('p', { class: 'sm-page-note', text: opts.note }) : null,
      h('span', { class: 'sm-stamp', attrs: { 'aria-hidden': 'true' } }),
    );
  }

  /** The private page in the motives phase (persistent per seat + motive, so it is handed over once). */
  let myPageKey = '';
  let myPage: HTMLElement | null = null;
  function privatePage(seat: 0 | 1, motiveId: string): HTMLElement {
    const key = `${seat}|${motiveId}`;
    if (myPage && key === myPageKey) return myPage;
    myPageKey = key;
    myPage = scriptPage(seat, motiveId, { note: 'Keep it hidden. Pull it off before the scene wraps: both pages are turned face-up at the end.' });
    playOnce(myPage, 'handed');
    sounds.type();
    return myPage;
  }

  // Online: peek at your own page during the scene (starts hidden, so a glance at the phone gives nothing away).
  const peek = new SecretCard('Tap to peek at your script page');
  let peekKey = '';

  // ---- clapperboard ----------------------------------------------------------------------------------------------
  function clapper(pub: ScenePub, opts: { big: boolean; snapIn?: boolean }): HTMLElement {
    const board = h(
      'span',
      { class: 'sm-clap-board' },
      h('span', { class: 'k', text: 'Prod.' }),
      h('span', { class: 'v', text: 'Scene Maker' }),
      h('span', { class: 'k', text: 'Scene' }),
      h('span', { class: 'v', text: reelText(pub, 'setting') }),
      h('span', { class: 'k', text: 'Take' }),
      h('span', { class: 'v', text: '1' }),
      h('span', { class: 'k', text: 'Roll' }),
      h('span', { class: 'v', text: `${pub.sceneLength} min` }),
      h('span', { class: 'k', text: 'Cast' }),
      h('span', { class: 'v', text: `${name(0)} & ${name(1)}` }),
    );
    return h(
      'span',
      { class: `sm-clap${opts.big ? ' big' : ' mini'}${opts.snapIn && !reducedMotion() ? ' snap-in' : ''}` },
      h('span', { class: 'sm-clap-sticks', attrs: { 'aria-hidden': 'true' } }, h('span', { class: 'sm-clap-top' }), h('span', { class: 'sm-clap-base' })),
      opts.big ? board : null,
    );
  }

  let clappedHere = false;
  let slateEl: HTMLElement | null = null;
  function snapAndRoll(): void {
    if (clappedHere) return;
    clappedHere = true;
    sounds.clap();
    const go = () => act({ t: 'action' });
    if (reducedMotion() || !slateEl) return go();
    slateEl.classList.add('snap');
    setTimeout(go, 230);
  }

  // ---- director's note (escalation prompt) ------------------------------------------------------------------------
  let noteKey = '';
  let noteEl: HTMLElement | null = null;
  function directorsNote(pub: ScenePub): HTMLElement | null {
    if (!pub.escalationPrompt || pub.escalationDismissed) return null;
    const key = `${pub.escalationPrompt}|${pub.escalationStep}`;
    if (noteEl && key === noteKey) return noteEl;
    noteKey = key;
    const esc = ESCALATION_BY_ID.get(pub.escalationPrompt);
    noteEl = h(
      'aside',
      { class: 'sm-dnote', attrs: { 'aria-live': 'polite' } },
      h('span', { class: 'sm-dnote-head' }, h('span', { class: 'sm-dnote-label', text: `Director's note ${pub.escalationStep}` }), esc ? heatBadge(esc.heat) : null),
      h('p', { class: 'sm-dnote-text', text: esc ? fill(esc.text, couple, 0) : '' }),
      h(
        'span',
        { class: 'sm-dnote-foot' },
        h('span', { class: 'sm-dnote-sub', text: 'A nudge, not a rule: take it if it fits the moment.' }),
        h('button', { class: 'btn small ghost sm-dnote-hide', text: 'Hide note', attrs: { type: 'button' }, on: { click: () => act({ t: 'dismissPrompt' }) } }),
      ),
    );
    playOnce(noteEl, 'in');
    return noteEl;
  }

  // ---- reveal: both pages, flipped face-up together ----------------------------------------------------------------
  let revealKey = '';
  let revealPages: { page: HTMLElement; slot: HTMLElement }[] = [];
  function revealSet(pub: ScenePub): HTMLElement[] {
    const key = pub.motives ? pub.motives.join('|') : '';
    if (key !== revealKey || revealPages.length !== 2) {
      revealKey = key;
      revealPages = ([0, 1] as const).map((s) => {
        const page = scriptPage(s, pub.motives?.[s] ?? '', { cls: 'face-up', slug: `${name(s)}'s secret motive` });
        playOnce(page, 'flip');
        const slot = h('div', { class: 'sm-judge' });
        page.append(slot);
        return { page, slot };
      });
    }
    ([0, 1] as const).forEach((target) => {
      const { page, slot } = revealPages[target]!;
      const v = pub.achieved[target];
      page.classList.toggle('won', v === true);
      page.classList.toggle('lost', v === false);
      setStamp(page.querySelector('.sm-stamp'), v === null ? '' : v ? 'Pulled it off ✓' : 'Busted ✗');
      const judge = other(target);
      if (!ctx.localSeats.includes(judge)) {
        slot.replaceChildren(h('p', { class: 'sm-judge-wait', text: v === null ? `${name(judge)} decides whether you pulled it off…` : `${name(judge)} says: ${verdictWord(v)}` }));
        return;
      }
      const btn = (yes: boolean) =>
        h('button', {
          class: `btn sm-judge-btn ${yes ? 'yes' : 'no'}${v === yes ? ' on' : ''}`,
          text: yes ? (v === true ? '✓ Pulled it off' : 'Pulled it off') : v === false ? '✗ Busted' : 'Busted',
          attrs: { type: 'button', 'aria-pressed': String(v === yes) },
          on: { click: () => act({ t: 'judge', target, achieved: yes }, judge) },
        });
      slot.replaceChildren(
        h('p', { class: 'sm-judge-q', text: ctx.mode === 'pass' ? `${name(judge)}, did ${name(target)} pull it off?` : `Did ${name(target)} pull it off?` }),
        h('div', { class: 'sm-judge-row' }, btn(true), btn(false)),
      );
    });
    return revealPages.map((p) => p.page);
  }

  // ---- date night: the ticket itinerary ----------------------------------------------------------------------------
  const stubCount = h('b', { class: 'sm-stub-n' });
  const stubLine = h('span', { class: 'sm-stub-line' });
  const stub = h('div', { class: 'sm-stub' }, h('span', { class: 'sm-stub-k', text: 'Stub' }), stubCount, stubLine);
  const itinerary = h('ol', { class: 'sm-itin' });
  const ticket = h(
    'div',
    { class: 'sm-ticket' },
    h(
      'div',
      { class: 'sm-ticket-main' },
      h(
        'div',
        { class: 'sm-ticket-head' },
        h('span', { class: 'sm-ticket-admit', text: 'Admit two' }),
        h('span', { class: 'sm-ticket-title', text: couple.apart ? 'Date night, apart' : 'Date night' }),
        h('span', { class: 'sm-ticket-names', text: `${name(0)} & ${name(1)}` }),
      ),
      itinerary,
    ),
    stub,
  );
  let lastChecked: boolean[] | null = null;
  function syncTicket(pub: ScenePub): void {
    const done = pub.checked.filter(Boolean).length;
    const all = done === 5;
    stubCount.textContent = `${done} of 5`;
    stubLine.textContent = all ? 'Torn off: enjoy the rest of the night' : 'Tick every step to tear it off';
    ticket.classList.toggle('complete', all);
    const before = lastChecked;
    lastChecked = [...pub.checked];
    itinerary.replaceChildren(
      ...DATE_SLOT_KEYS.map((slot, i) => {
        const c = DATE_BY_ID.get(pub.plan![slot]);
        const ok = pub.checked[i]!;
        const fresh = ok && before !== null && !before[i] && !reducedMotion();
        const check = h(
          'button',
          {
            class: 'sm-itin-check',
            attrs: { type: 'button', role: 'checkbox', 'aria-checked': String(ok) },
            on: { click: () => act({ t: 'toggleStep', index: i as 0 | 1 | 2 | 3 | 4 }) },
          },
          h('span', { class: 'sm-itin-box', attrs: { 'aria-hidden': 'true' } }, h('span', { class: 'sm-itin-num', text: String(i + 1) }), h('span', { class: 'sm-itin-mark', text: '✓' })),
          h(
            'span',
            { class: 'sm-itin-body' },
            h(
              'span',
              { class: 'sm-itin-slot' },
              h('span', { text: SLOT_LABEL[slot] }),
              c ? h('span', { class: 'sm-itin-heat', text: HEATS[c.heat].label }) : null,
              ok ? h('span', { class: 'sm-itin-done', text: 'Done' }) : null,
            ),
            h('span', { class: 'sm-itin-text', text: c ? fill(c.text, couple, 0) : '' }),
          ),
        );
        const swap = h('button', {
          class: 'btn small ghost sm-itin-swap',
          text: '↻',
          attrs: { type: 'button', 'aria-label': `Swap the ${SLOT_LABEL[slot]} step` },
          on: { click: () => act({ t: 'rerollStep', step: slot }) },
        });
        swap.disabled = ok;
        return h('li', { class: `sm-itin-row${ok ? ' done' : ''}${fresh ? ' fresh' : ''}` }, check, swap);
      }),
    );
  }

  // ---- sounds from state changes (so both phones hear the same set) -----------------------------------------------
  let prev: ScenePub | null = null;
  function soundsFor(pub: ScenePub, spun: number): void {
    const p = prev;
    prev = pub;
    if (spun > 0 && pub.phase === 'build') sounds.spin(spun, STAGGER_MS / 1000);
    if (!p) return;
    if ((pub.motiveAck[0] && !p.motiveAck[0]) || (pub.motiveAck[1] && !p.motiveAck[1])) sounds.stamp();
    if (pub.phase === 'scene' && p.phase === 'slate' && !clappedHere) sounds.clap();
    if (pub.phase === 'scene' && pub.escalationPrompt && pub.escalationPrompt !== p.escalationPrompt) sounds.note();
    if (pub.sceneHeat !== p.sceneHeat) sounds.heat(pub.sceneHeat > p.sceneHeat);
    if (pub.phase === 'reveal' && p.phase !== 'reveal') sounds.flip();
    const done = pub.checked.filter(Boolean).length;
    const was = p.checked.filter(Boolean).length;
    if (done > was) {
      sounds.tick();
      if (done === 5) sounds.tear();
    }
    if (pub.phase === 'over' && p.phase !== 'over') sounds.credits();
  }

  // ---- render ----------------------------------------------------------------------------------------------------
  function render(view: SceneView, viewer: Seat | null): void {
    const { pub, priv } = view;
    const spun = pub.phase === 'build' ? syncReels(pub) : 0;
    soundsFor(pub, spun);
    scr.el.dataset.phase = pub.phase;
    if (pub.phase !== 'scene') timer.sync(null, 0);
    if (pub.phase !== 'slate' && pub.phase !== 'scene') clappedHere = false;
    if (pub.phase !== 'slate') slateEl = null;

    if (pub.phase === 'unavailable') {
      scr.setHeader('Scene Maker', 'Dark tonight');
      scr.setPrompt();
      scr.setBody(
        h(
          'div',
          { class: 'sm-dark' },
          h('p', { class: 'sm-dark-title', text: 'No scene tonight' }),
          h('p', {
            class: 'sm-dark-text',
            text:
              pub.unavailableReason === 'roleplay-limit'
                ? 'Role-play is one of your limits, so the scene reels stay dark.'
                : 'Your limits, props and distance leave no scene that fits every reel.',
          }),
          h('p', { class: 'sm-dark-text', text: 'Date night prints a five-step evening plan for your heat and setup instead, no role-play needed.' }),
        ),
      );
      scr.setFooter(bigButton('Print a date night', () => act({ t: 'switchMode', mode: 'datenight' }), { variant: 'primary' }), bigButton('End', () => act({ t: 'end' }), { variant: 'ghost' }));
      return;
    }

    if (pub.phase === 'build' && pub.reels) {
      scr.setHeader('Scene Maker', 'Casting the reels');
      scr.setPrompt(h('p', { class: 'sm-cue', text: 'Tap or flick a reel to respin it, then lock the script.' }));
      scr.setBody(h('div', { class: 'sm-reels' }, ...REEL_KEYS.map((k) => reels[k].el)), syncHeat(pub));
      scr.setFooter(
        buttonRow(
          bigButton('Respin all', () => act({ t: 'rerollAll' }), { variant: 'ghost' }),
          bigButton('Lock the script', () => act({ t: 'lock' }), { variant: 'primary', sub: 'Then secret motives' }),
        ),
      );
      return;
    }

    if (pub.phase === 'motives') {
      if (viewer === null || !priv) {
        scr.setHeader('Script pages', 'Handing out');
        scr.setPrompt();
        scr.setBody(note('Each of you gets a private script page. No peeking at the other one.', { pulse: true }), syncSheet(pub));
        scr.setFooter();
        return;
      }
      const seat = viewer as 0 | 1;
      const acked = pub.motiveAck[seat];
      const page = privatePage(seat, priv.motive);
      page.classList.toggle('acked', acked);
      setStamp(page.querySelector('.sm-stamp'), acked ? 'Locked in ✓' : '');
      scr.setHeader('Script pages', `For ${name(seat)}`);
      scr.setPrompt();
      const partner = other(seat);
      const status =
        ctx.mode === 'online'
          ? h(
              'p',
              { class: 'sm-readers' },
              h('span', { class: acked ? 'on' : '', text: `You: ${acked ? 'locked in ✓' : 'reading'}` }),
              h('span', { class: pub.motiveAck[partner] ? 'on' : '', text: `${name(partner)}: ${pub.motiveAck[partner] ? 'locked in ✓' : 'reading'}` }),
            )
          : null;
      scr.setBody(page, status, syncSheet(pub));
      if (!acked) {
        const sub = ctx.mode === 'pass' ? (seat === 0 ? `Then pass the phone to ${name(1)}` : 'Then on to the clapperboard') : 'Lock it in once you have read it';
        scr.setFooter(bigButton('Got it', () => act({ t: 'ackMotive' }, seat), { variant: 'primary', sub }));
      } else {
        const msg =
          ctx.mode === 'pass'
            ? `Locked in ✓ · pass the phone to ${name(partner)}`
            : pub.motiveAck[partner]
              ? 'Locked in ✓ · both ready'
              : `Locked in ✓ · waiting for ${name(partner)} to read theirs…`;
        scr.setFooter(h('p', { class: 'sm-locked', text: msg, attrs: { role: 'status' } }));
      }
      return;
    }

    if (pub.phase === 'slate') {
      scr.setHeader('Ready on set', 'Take 1');
      scr.setPrompt(h('p', { class: 'sm-cue', text: `Both script pages handed out ✓ Snap the clapperboard to start the ${pub.sceneLength}-minute scene.` }));
      const board = clapper(pub, { big: true });
      slateEl = board;
      const clapBtn = h(
        'button',
        { class: 'sm-clap-btn', attrs: { type: 'button', 'aria-label': `Snap the clapperboard: start the ${pub.sceneLength}-minute scene` }, on: { click: () => snapAndRoll() } },
        board,
      );
      scr.setBody(clapBtn, syncSheet(pub), syncHeat(pub));
      scr.setFooter(bigButton('Action!', () => snapAndRoll(), { variant: 'primary', sub: `Snap: the ${pub.sceneLength}-minute timer starts` }));
      return;
    }

    if (pub.phase === 'scene') {
      scr.setHeader('Rolling', `${pub.sceneLength} min`);
      timer.sync(pub.timer ? pub.timer.n : null, pub.timer?.limitMs ?? 0);
      const take = `take-${pub.timer?.n ?? 0}`;
      const fresh = scr.el.dataset.take !== take;
      scr.el.dataset.take = take;
      scr.setPrompt(
        h(
          'div',
          { class: 'sm-rolling' },
          clapper(pub, { big: false, snapIn: fresh }),
          h('span', { class: 'sm-rolling-text' }, h('b', { text: 'Rolling' }), h('span', { text: 'Take 1 · stay in character' })),
          timer.el,
        ),
      );

      let peekEl: HTMLElement | null = null;
      if (ctx.mode === 'online' && viewer !== null && priv?.motive) {
        const key = `${viewer}|${priv.motive}`;
        if (key !== peekKey) {
          peekKey = key;
          peek.set(scriptPage(viewer as 0 | 1, priv.motive));
          peek.toggle(false);
        }
        peekEl = peek.el;
      }
      const noteBtn = h('button', {
        class: 'btn sm-dnote-next',
        text: pub.escalationPrompt ? "Next director's note" : "Pull a director's note",
        attrs: { type: 'button' },
        on: { click: () => act({ t: 'nextPrompt' }) },
      });
      scr.setBody(directorsNote(pub), noteBtn, peekEl, syncSheet(pub), syncHeat(pub));
      scr.setFooter(bigButton('Cut!', () => act({ t: 'endScene' }), { variant: 'primary', sub: 'Both script pages flip face-up' }));
      return;
    }

    if (pub.phase === 'reveal') {
      scr.setHeader('Cut!', 'Motives revealed');
      scr.setPrompt(
        h('p', {
          class: 'sm-cue',
          text: pub.endReason === 'timer' ? "Time! That's a wrap. Both pages are face-up: did each of you pull it off?" : 'Both pages are face-up: did each of you pull it off?',
        }),
      );
      scr.setBody(h('div', { class: 'sm-pages' }, ...revealSet(pub)));
      scr.setFooter(bigButton('Roll credits', () => act({ t: 'finishReveal' }), { variant: 'good' }));
      return;
    }

    if (pub.phase === 'checklist' && pub.plan) {
      const done = pub.checked.filter(Boolean).length;
      scr.setHeader('Date night', `${done} of 5 done`);
      scr.setPrompt(h('p', { class: 'sm-cue', text: 'Tick each step as you go. Swap any step you do not fancy with ↻.' }));
      syncTicket(pub);
      scr.setBody(ticket);
      scr.setFooter(
        bigButton(done === 5 ? "That's the night" : 'Finish the night', () => act({ t: 'finishDate' }), {
          variant: done === 5 ? 'good' : 'primary',
          sub: done === 5 ? 'Every step done' : `${done} of 5 done so far`,
        }),
      );
      return;
    }

    // over
    timer.sync(null, 0);
    scr.setHeader("That's a wrap", pub.mode === 'datenight' ? 'Tonight' : 'Credits');
    scr.setPrompt();
    scr.setBody(h('div', { class: 'sm-over' }, renderResults({ pub, outcome: { winners: [0, 1] }, players: ctx.players, localSeats: ctx.localSeats })));
    scr.setFooter();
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
