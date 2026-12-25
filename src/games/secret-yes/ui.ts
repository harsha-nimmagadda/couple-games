/**
 * Secret Yes play screen, "Sealed Notes". Each desire is a note you sort: swipe right for Yes, up for Maybe, left for
 * No (the three buttons and the arrow keys do the same). Notes come in envelopes of 10 with a breather card between.
 * After both partners lock in, only the envelopes with two matching seals open, one by one; everything else stays
 * sealed.
 *
 * Privacy: this screen only ever shows the viewer's own note and choice (privateView), the public answered counts and,
 * after the reveal, the matches. No partner's individual answer is in any view.
 */
import { fill } from '../../couple/content';
import { HEATS } from '../../couple/setup';
import { PartyScreen } from '../../party/kit';
import { h } from '../../ui/dom';
import type { GameUI, Seat, UICtx } from '../types';
import { envelopeEl, sealEl } from './art';
import { CATEGORY_MAP, DESIRE_BY_ID } from './desires';
import type { Choice, RevealedMatch, SecretYesAction, SecretYesPriv, SecretYesPub, SecretYesSettings, SecretYesView } from './engine';
import { envelopeAt, ENVELOPE_SIZE, isBreather } from './envelopes';
import { clearSavedOverlaps, findNewMatches, loadSavedOverlaps, saveOverlaps, type SavedOverlaps } from './history';
import { matchText, rememberCouple, sealedLine, TIER_WORDS } from './results';
import { sounds } from './sounds';

const CHOICE_WORD: Record<Choice, string> = { yes: 'Yes', maybe: 'Maybe', no: 'No' };

/** Swipe distance (px) that commits a choice: 30% of the note's width, clamped; a fast flick commits from a third. */
const SWIPE_MIN = 70;
const SWIPE_MAX = 120;

const BREATHER_TIPS = [
  'Take a breath. Nothing is shared until you have both finished.',
  'Go with your first feeling. You can always step back a note.',
  'A No stays sealed forever. Only the yeses you share will open.',
  'Maybe is a real answer: it opens only beside a Yes.',
];

const reduceMotion = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const heatDots = (heat: number): string => '●'.repeat(heat) + '○'.repeat(4 - heat);

type Patch = (pub: SecretYesPub) => void;

export function createUI(ctx: UICtx<SecretYesAction, SecretYesSettings>): GameUI<SecretYesPub, SecretYesPriv> {
  rememberCouple(ctx.settings.couple);
  const scr = new PartyScreen(ctx.mount, { className: 'sy' });

  let latest: { view: SecretYesView; viewer: Seat | null; canAct: boolean } | null = null;
  /** What is on screen now; the same key means patch the live bits instead of rebuilding (keeps drags and scroll). */
  let screenKey = '';
  let patch: Patch | null = null;
  /** Breathers already passed, per seat (by note index). */
  const breatherAck: [Set<number>, Set<number>] = [new Set(), new Set()];
  /** The current note's commit function (arrow keys), or null when no note is up. */
  let commitNote: ((c: Choice) => void) | null = null;
  let busy = false;
  let busyTimer: ReturnType<typeof setTimeout> | null = null;
  let rustleTimers: ReturnType<typeof setTimeout>[] = [];

  // reveal-phase memory
  let enteredReveal = false;
  let baselineSaved: SavedOverlaps | null = null;
  let savedThisRound = false;
  const animated = new Set<string>();

  const partnerName = (seat: Seat): string =>
    ctx.players[seat]?.name ?? ctx.settings.couple.partners[seat as 0 | 1]?.name ?? `Partner ${seat + 1}`;
  const actSeat = (viewer: Seat | null): Seat => viewer ?? ctx.localSeats[0] ?? 0;

  /** Build a new screen; `build` may set `patch` for later updates of the same screen. */
  const show = (key: string, build: () => void) => {
    screenKey = key;
    commitNote = null;
    patch = null;
    build();
  };

  const rerender = () => {
    if (!latest) return;
    screenKey = '';
    render(latest.view, latest.viewer, latest.canAct);
  };

  // ---- shared pieces ----------------------------------------------------------------------------

  /** "Envelope 2 of 4 · 12 of 40" over a bar split into envelopes. */
  function progress(index: number, total: number, sorted: number): HTMLElement {
    const env = envelopeAt(index, total);
    const track = h('div', {
      class: 'sy-prog-track',
      attrs: {
        role: 'progressbar',
        'aria-label': 'Notes sorted',
        'aria-valuemin': '0',
        'aria-valuemax': String(total),
        'aria-valuenow': String(sorted),
      },
    });
    for (let e = 0; e < env.count; e++) {
      const start = e * ENVELOPE_SIZE;
      const size = Math.min(ENVELOPE_SIZE, total - start);
      const filled = Math.max(0, Math.min(size, sorted - start));
      const fillEl = h('i');
      fillEl.style.transform = `scaleX(${size ? filled / size : 0})`;
      const seg = h('span', { class: `sy-prog-seg${filled === size ? ' full' : ''}${e === env.n - 1 && filled < size ? ' cur' : ''}` }, fillEl);
      seg.style.flexGrow = String(size);
      track.append(seg);
    }
    const atEnd = index >= total;
    return h(
      'div',
      { class: 'sy-prog' },
      h(
        'div',
        { class: 'sy-prog-top' },
        h('span', { class: 'sy-prog-env', text: atEnd ? `${env.count} envelope${env.count === 1 ? '' : 's'}` : `Envelope ${env.n} of ${env.count}` }),
        h('span', { class: 'sy-prog-count', text: atEnd ? `${total} of ${total} sorted` : `${index + 1} of ${total}` }),
      ),
      track,
    );
  }

  /** Online only: how far the partner has got (a public count, never their answers). Returns the line and its patch. */
  function partnerLine(pub: SecretYesPub, other: Seat): [HTMLElement, Patch] {
    const el = h('p', { class: 'sy-partner', attrs: { 'aria-live': 'polite' } });
    const set: Patch = (p) => {
      const text = p.done[other] ? `${partnerName(other)} has locked in ✓` : `${partnerName(other)}: ${p.answered[other]} of ${p.total} sorted`;
      if (el.textContent !== text) el.textContent = text;
      el.classList.toggle('done', p.done[other]);
    };
    set(pub);
    return [el, set];
  }

  function backButton(seat: Seat, label = '← Previous note'): HTMLElement {
    return h('button', {
      class: 'btn small ghost sy-back',
      text: label,
      attrs: { type: 'button' },
      on: {
        click: () => {
          if (busy) return;
          sounds.back();
          ctx.act({ t: 'back' }, seat);
        },
      },
    });
  }

  const holdBusy = (key: string) => {
    if (busyTimer) clearTimeout(busyTimer);
    // If the move is refused (it should not be), give the screen back.
    busyTimer = setTimeout(() => {
      busy = false;
      if (screenKey === key) rerender();
    }, 2500);
  };

  // ---- answering --------------------------------------------------------------------------------

  function renderAnswering(pub: SecretYesPub, priv: SecretYesPriv | null, viewer: Seat | null, canAct: boolean): void {
    const seat = actSeat(viewer);
    if (!priv || pub.done[seat]) return renderLocked(pub, seat);
    if (priv.itemId === null) return renderAllSorted(pub, priv, seat, canAct);
    if (isBreather(priv.index, priv.total) && !breatherAck[seat === 1 ? 1 : 0].has(priv.index)) {
      return renderBreather(pub, priv, seat);
    }
    renderNote(pub, priv, seat, canAct);
  }

  function renderNote(pub: SecretYesPub, priv: SecretYesPriv, seat: Seat, canAct: boolean): void {
    const key = `note:${seat}:${priv.index}:${priv.itemId}:${priv.choice}:${canAct}`;
    if (key === screenKey) return patch?.(pub);
    const fresh = !screenKey.startsWith(`note:${seat}:${priv.index}:`);
    const other: Seat = seat === 0 ? 1 : 0;
    const itemId = priv.itemId!;
    const item = DESIRE_BY_ID.get(itemId);
    const cat = item ? CATEGORY_MAP.get(item.category) : undefined;
    const text = item ? fill(item.text, ctx.settings.couple, seat === 1 ? 1 : 0) : itemId;
    const heat = item?.heat ?? 1;
    const role =
      item?.role === 'give' ? `You, for ${partnerName(other)}` : item?.role === 'receive' ? `${partnerName(other)}, for you` : null;

    const card = h(
      'div',
      {
        class: `sy-note${fresh ? ' enter' : ''}${canAct ? '' : ' still'}`,
        attrs: { role: 'group', 'aria-label': `Note ${priv.index + 1} of ${priv.total}`, 'aria-describedby': 'sy-swipe-hint' },
      },
      h(
        'div',
        { class: 'sy-note-top' },
        h('span', { class: 'sy-note-cat', text: cat?.label ?? 'Desire' }),
        h(
          'span',
          { class: 'sy-note-heat' },
          h('span', { text: HEATS[heat].label }),
          h('span', { class: 'sy-dots', text: heatDots(heat), attrs: { 'aria-hidden': 'true' } }),
        ),
      ),
      h('p', { class: 'sy-note-text', text }),
      role || priv.choice
        ? h(
            'div',
            { class: 'sy-note-meta' },
            role ? h('span', { class: 'sy-tag role', text: role }) : null,
            priv.choice ? h('span', { class: 'sy-tag saved', text: `Your answer: ${CHOICE_WORD[priv.choice]}` }) : null,
          )
        : null,
      ...(['yes', 'maybe', 'no'] as const).map((c) => h('span', { class: `sy-stamp ${c}`, text: CHOICE_WORD[c], attrs: { 'aria-hidden': 'true' } })),
    );

    const commit = (choice: Choice, fromSwipe = false) => {
      if (busy || !canAct) return;
      busy = true;
      sounds.sort(choice);
      card.style.setProperty(`--${choice}`, '1');
      const go = () => ctx.act({ t: 'answer', itemId, choice }, seat);
      if (reduceMotion()) go();
      else {
        const w = Math.max(window.innerWidth, 400);
        const hgt = Math.max(window.innerHeight, 400);
        card.classList.remove('dragging');
        card.classList.add('flying');
        card.style.transform =
          choice === 'yes'
            ? `translate(${w}px, 0) rotate(16deg)`
            : choice === 'no'
              ? `translate(${-w}px, 0) rotate(-16deg)`
              : `translate(0, ${-hgt}px) rotate(-3deg)`;
        card.style.opacity = '0';
        setTimeout(go, fromSwipe ? 150 : 200);
      }
      holdBusy(key);
    };

    if (canAct) attachSwipe(card, (c) => commit(c, true));

    const sortBtn = (c: Choice, label: string, sub: string) => {
      const picked = priv.choice === c;
      const b = h(
        'button',
        {
          class: `btn sy-sort-btn ${c}${picked ? ' picked' : ''}`,
          attrs: { type: 'button', 'aria-pressed': String(picked) },
          on: { click: () => commit(c) },
        },
        h('span', { class: 'sy-sort-main', text: picked ? `✓ ${label}` : label }),
        h('span', { class: 'sy-sort-sub', text: sub }),
      );
      b.disabled = !canAct;
      return b;
    };

    show(key, () => {
      if (fresh) sounds.note();
      const [partner, setPartner] = ctx.mode === 'online' ? partnerLine(pub, other) : [null, null];
      patch = setPartner;
      scr.setPrompt();
      scr.setBody(
        progress(priv.index, priv.total, priv.index),
        h('div', { class: 'sy-note-stage' }, card),
        h('p', { class: 'sy-swipe-hint', attrs: { id: 'sy-swipe-hint' }, text: 'Swipe → Yes · ↑ Maybe · ← No' }),
        partner,
      );
      scr.setFooter(
        h(
          'div',
          { class: 'sy-sort', attrs: { role: 'group', 'aria-label': 'Sort this note' } },
          sortBtn('no', '← No', 'stays sealed'),
          sortBtn('maybe', '↑ Maybe', 'open to it'),
          sortBtn('yes', 'Yes →', 'I want this'),
        ),
        priv.index > 0 ? backButton(seat) : null,
      );
      commitNote = canAct ? (c) => commit(c) : null;
    });
  }

  /** Drag the note; past the threshold it is sorted that way. Direct manipulation, transform only, no layout per move. */
  function attachSwipe(card: HTMLElement, onCommit: (c: Choice) => void): void {
    let id: number | null = null;
    let x0 = 0;
    let y0 = 0;
    let t0 = 0;
    let dx = 0;
    let dy = 0;
    let thr = SWIPE_MAX;

    const intent = (t: number): Choice | null => {
      const ax = Math.abs(dx);
      if (-dy > t * 0.8 && -dy > ax) return 'maybe';
      if (ax > t && ax > Math.abs(dy)) return dx > 0 ? 'yes' : 'no';
      return null;
    };
    const paint = () => {
      const ax = Math.abs(dx);
      const up = Math.max(0, -dy);
      card.style.transform = `translate(${dx}px, ${Math.min(dy, 24)}px) rotate(${(dx * 0.04).toFixed(2)}deg)`;
      card.style.setProperty('--yes', dx > 0 && ax >= up ? (Math.min(1, ax / thr)).toFixed(2) : '0');
      card.style.setProperty('--no', dx < 0 && ax >= up ? (Math.min(1, ax / thr)).toFixed(2) : '0');
      card.style.setProperty('--maybe', up > ax ? (Math.min(1, up / (thr * 0.8))).toFixed(2) : '0');
    };
    const reset = () => {
      card.classList.remove('dragging');
      card.style.transform = '';
      for (const c of ['yes', 'maybe', 'no']) card.style.setProperty(`--${c}`, '0');
    };

    card.addEventListener('pointerdown', (e) => {
      if (busy || id !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
      id = e.pointerId;
      x0 = e.clientX;
      y0 = e.clientY;
      t0 = e.timeStamp;
      dx = dy = 0;
      thr = Math.max(SWIPE_MIN, Math.min(SWIPE_MAX, card.offsetWidth * 0.3)); // one layout read per drag
      try {
        card.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      card.classList.add('dragging');
    });
    card.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      dx = e.clientX - x0;
      dy = e.clientY - y0;
      paint();
    });
    const end = (e: PointerEvent, cancel: boolean) => {
      if (e.pointerId !== id) return;
      id = null;
      let c: Choice | null = null;
      if (!cancel) {
        c = intent(thr);
        const fast = Math.hypot(dx, dy) / Math.max(1, e.timeStamp - t0) > 0.6;
        if (!c && fast) c = intent(thr / 3);
      }
      if (c) onCommit(c);
      else reset();
    };
    card.addEventListener('pointerup', (e) => end(e, false));
    card.addEventListener('pointercancel', (e) => end(e, true));
  }

  function renderBreather(pub: SecretYesPub, priv: SecretYesPriv, seat: Seat): void {
    const key = `breather:${seat}:${priv.index}`;
    if (key === screenKey) return patch?.(pub);
    const other: Seat = seat === 0 ? 1 : 0;
    const done = envelopeAt(priv.index - 1, priv.total);
    const left = done.count - done.n;
    show(key, () => {
      sounds.seal();
      const [partner, setPartner] = ctx.mode === 'online' ? partnerLine(pub, other) : [null, null];
      patch = setPartner;
      scr.setPrompt();
      scr.setBody(
        progress(priv.index, priv.total, priv.index),
        h(
          'div',
          { class: 'sy-breather', attrs: { role: 'status' } },
          envelopeEl('sy-breather-env', 'heart', 'wax'),
          h('h3', { class: 'sy-breather-title', text: `Envelope ${done.n} sealed` }),
          h('p', { class: 'sy-breather-count', text: `${priv.index} of ${priv.total} sorted · ${left} envelope${left === 1 ? '' : 's'} to go` }),
          h('p', { class: 'sy-breather-tip', text: BREATHER_TIPS[(done.n - 1) % BREATHER_TIPS.length]! }),
        ),
        partner,
      );
      scr.setFooter(
        h('button', {
          class: 'btn big primary sy-open-next',
          text: `Open envelope ${done.n + 1}`,
          attrs: { type: 'button' },
          on: {
            click: () => {
              breatherAck[seat === 1 ? 1 : 0].add(priv.index);
              rerender();
            },
          },
        }),
        backButton(seat),
      );
    });
  }

  function renderAllSorted(pub: SecretYesPub, priv: SecretYesPriv, seat: Seat, canAct: boolean): void {
    const key = `sorted:${seat}:${canAct}`;
    if (key === screenKey) return patch?.(pub);
    const other: Seat = seat === 0 ? 1 : 0;
    const pass = ctx.mode === 'pass';
    show(key, () => {
      sounds.seal();
      const [partner, setPartner] = !pass ? partnerLine(pub, other) : [null, null];
      patch = setPartner;
      const lock = h('button', {
        class: 'btn big primary sy-lock',
        text: pass ? `Seal & pass to ${partnerName(other)}` : 'Seal & lock in',
        attrs: { type: 'button' },
        on: {
          click: () => {
            if (busy || !canAct) return;
            busy = true;
            sounds.seal();
            ctx.act({ t: 'lock' }, seat);
            holdBusy(key);
          },
        },
      });
      lock.disabled = !canAct;
      scr.setPrompt();
      scr.setBody(
        progress(priv.total, priv.total, priv.total),
        h(
          'div',
          { class: 'sy-breather' },
          envelopeEl('sy-breather-env', 'heart', 'wax'),
          h('h3', { class: 'sy-breather-title', text: `All ${priv.total} notes sorted` }),
          h('p', {
            class: 'sy-breather-tip',
            text: pass
              ? `Seal them to lock in, then hand the phone to ${partnerName(other)}. Nothing opens until you have both finished.`
              : 'Seal them to lock in. Nothing opens until you have both finished.',
          }),
        ),
        partner,
      );
      scr.setFooter(lock, backButton(seat, '← Review the last note'));
    });
  }

  /** "Locked in ✓": what the partner who just finished sees (on one phone, during the shell's linger). */
  function renderLocked(pub: SecretYesPub, seat: Seat): void {
    const key = `locked:${seat}`;
    if (key === screenKey) return patch?.(pub);
    const other: Seat = seat === 0 ? 1 : 0;
    const pass = ctx.mode === 'pass';
    show(key, () => {
      const [partner, setPartner] = !pass ? partnerLine(pub, other) : [null, null];
      patch = setPartner;
      scr.setPrompt();
      scr.setBody(
        h(
          'div',
          { class: 'sy-locked', attrs: { role: 'status' } },
          sealEl('check', 'wax', 'sy-locked-seal'),
          h('h3', { class: 'sy-locked-title', text: 'Locked in ✓' }),
          h('p', {
            class: 'sy-locked-sub',
            text: pass ? `Your notes are sealed. Pass the phone to ${partnerName(other)}.` : `Your notes are sealed. Waiting for ${partnerName(other)}…`,
          }),
          partner,
          h('p', { class: 'sy-locked-foot', text: 'Only the notes you both want will open. Every No stays sealed.' }),
        ),
      );
      scr.setFooter();
    });
  }

  // ---- reveal -----------------------------------------------------------------------------------

  function clearRustles(): void {
    for (const t of rustleTimers) clearTimeout(t);
    rustleTimers = [];
  }

  function renderReveal(pub: SecretYesPub, viewer: Seat | null): void {
    const seat = actSeat(viewer);
    if (!enteredReveal) {
      enteredReveal = true;
      baselineSaved = loadSavedOverlaps();
      if (pub.phase === 'reveal') sounds.chime();
    }

    if (pub.endReason === 'empty' || (pub.endReason === 'left' && (!pub.done[0] || !pub.done[1]))) {
      const empty = pub.endReason === 'empty';
      const key = `end:${pub.endReason}`;
      if (key === screenKey) return;
      show(key, () => {
        scr.setPrompt();
        scr.setBody(
          h(
            'div',
            { class: 'sy-breather' },
            envelopeEl('sy-breather-env', 'plain', 'ink'),
            h('h3', { class: 'sy-breather-title', text: empty ? 'No notes to sort' : 'Ended early' }),
            h('p', {
              class: 'sy-breather-tip',
              text: empty
                ? 'No desires fit your heat, limits and categories. Try more categories or a higher heat.'
                : 'A partner left before you both finished. Every answer stayed sealed.',
            }),
          ),
        );
        scr.setFooter();
      });
      return;
    }

    const key = `reveal:${pub.matches.map((m) => m.key).join(',')}:${savedThisRound}:${baselineSaved ? 1 : 0}`;
    if (key !== screenKey) buildReveal(pub, seat, key);
    patch?.(pub);
  }

  function buildReveal(pub: SecretYesPub, seat: Seat, key: string): void {
    clearRustles();
    const couple = ctx.settings.couple;
    const newKeys = baselineSaved ? findNewMatches(pub.matches, baselineSaved) : new Set<string>();
    const yes = pub.matches.filter((m) => m.tier === 'yes');
    const maybe = pub.matches.filter((m) => m.tier === 'maybe');
    const stars = new Map<string, HTMLButtonElement>();
    const animate = !reduceMotion();
    let order = 0;

    const envelope = (m: RevealedMatch): HTMLElement => {
      const item = DESIRE_BY_ID.get(m.itemId);
      const cat = item ? CATEGORY_MAP.get(item.category) : undefined;
      const first = !animated.has(m.key);
      animated.add(m.key);
      const i = order++;
      const glyph = m.tier === 'yes' ? 'heart' : 'talk';
      const tone = m.tier === 'yes' ? 'wax' : 'gold';
      const star = h(
        'button',
        {
          class: 'sy-star',
          attrs: { type: 'button', 'aria-pressed': 'false' },
          on: {
            click: () => {
              sounds.star(star.getAttribute('aria-pressed') !== 'true');
              ctx.act({ t: 'star', key: m.key }, seat);
            },
          },
        },
        h('span', { class: 'sy-star-ico', attrs: { 'aria-hidden': 'true' } }),
        h('span', { class: 'sy-star-lbl' }),
      );
      stars.set(m.key, star);
      const el = h(
        'article',
        { class: `sy-env ${m.tier}${first && animate ? ' anim' : ''}` },
        h(
          'div',
          { class: 'sy-env-note' },
          h(
            'div',
            { class: 'sy-env-top' },
            sealEl(glyph, tone, 'sy-env-seal'),
            h('span', { class: 'sy-env-tier', text: TIER_WORDS[m.tier] }),
            cat ? h('span', { class: 'sy-env-cat', text: cat.label }) : null,
            newKeys.has(m.key) ? h('span', { class: 'sy-tag new', text: 'New' }) : null,
          ),
          h('p', { class: 'sy-env-text', text: matchText(m, couple) }),
          h(
            'div',
            { class: 'sy-env-foot' },
            item?.role ? h('span', { class: 'sy-env-who', text: `${partnerName(m.giver)} → ${partnerName(m.giver === 0 ? 1 : 0)}` }) : h('span'),
            star,
          ),
        ),
        h('div', { class: 'sy-env-flap', attrs: { 'aria-hidden': 'true' } }),
        sealEl(glyph, tone, 'sy-env-closed-seal'),
      );
      // One by one: the first eight open slowly with a rustle each, the rest follow quickly.
      const delay = 250 + (i < 8 ? i * 520 : 8 * 520 + (i - 8) * 90);
      el.style.setProperty('--d', `${delay}ms`);
      if (first && animate && i < 8) rustleTimers.push(setTimeout(() => sounds.rustle(), delay));
      return el;
    };

    const section = (title: string, sub: string, tier: 'yes' | 'maybe', list: RevealedMatch[]) =>
      list.length
        ? h(
            'section',
            { class: `sy-rev-sec ${tier}` },
            h('h4', { class: 'sy-rev-h' }, h('span', { text: title }), h('small', { text: sub })),
            ...list.map(envelope),
          )
        : null;

    const minis = h('span', { class: 'sy-sealed-minis', attrs: { 'aria-hidden': 'true' } });
    for (let i = 0; i < Math.min(pub.privateCount, 5); i++) minis.append(envelopeEl('sy-sealed-mini', 'plain', 'ink'));
    const sealedRow = h(
      'div',
      { class: 'sy-sealed' },
      minis,
      h('span', { class: 'sy-sealed-text', text: sealedLine(pub.privateCount) }),
    );

    let saveBar: HTMLElement | null = null;
    if (pub.matches.length > 0) {
      const saveBtn = h('button', {
        class: 'btn small',
        text: savedThisRound ? '✓ Kept on this device' : 'Keep these matches on this device',
        attrs: { type: 'button' },
        on: {
          click: () => {
            saveOverlaps(pub.matches);
            savedThisRound = true;
            sounds.seal();
            rerender();
          },
        },
      });
      saveBtn.disabled = savedThisRound;
      saveBar = h(
        'div',
        { class: 'sy-save' },
        h(
          'div',
          { class: 'sy-save-row' },
          saveBtn,
          savedThisRound || baselineSaved
            ? h('button', {
                class: 'btn small ghost',
                text: 'Forget kept matches',
                attrs: { type: 'button' },
                on: {
                  click: () => {
                    clearSavedOverlaps();
                    baselineSaved = null;
                    savedThisRound = false;
                    sounds.back();
                    rerender();
                  },
                },
              })
            : null,
        ),
        h('p', { class: 'sy-save-hint', text: 'Optional. Only matches are kept, only in this browser, so next time new ones are marked New.' }),
      );
    }

    const n = pub.matches.length;
    const head = h(
      'header',
      { class: 'sy-rev-head' },
      h('h3', { class: 'sy-rev-title', text: n === 0 ? 'No envelopes opened' : `${n} envelope${n === 1 ? '' : 's'} opened` }),
      h('p', {
        class: 'sy-rev-sub',
        text:
          n === 0
            ? 'None of your notes matched this time. Different nights, different answers.'
            : `${yes.length} both yes · ${maybe.length} worth talking about · ${pub.privateCount} stayed sealed`,
      }),
    );
    const newCount = newKeys.size;

    show(key, () => {
      scr.setPrompt();
      scr.setBody(
        head,
        newCount > 0 ? h('p', { class: 'sy-new', text: `${newCount} new since last time` }) : null,
        section('Both yes', 'you both want this', 'yes', yes),
        section('Worth talking about', 'one yes, one maybe', 'maybe', maybe),
        sealedRow,
        saveBar,
      );
      patch = (p) => {
        const over = p.phase === 'over';
        for (const [k, b] of stars) {
          const on = p.tonight.includes(k);
          b.setAttribute('aria-pressed', String(on));
          b.setAttribute('aria-label', on ? 'Starred for tonight. Tap to unstar' : 'Star for tonight');
          b.classList.toggle('on', on);
          b.closest('.sy-env')?.classList.toggle('starred', on);
          b.firstElementChild!.textContent = on ? '★' : '☆';
          b.lastElementChild!.textContent = on ? 'Tonight' : 'Star';
          b.disabled = over;
        }
        if (over) {
          scr.setFooter();
          return;
        }
        const t = p.tonight.length;
        scr.setFooter(
          n > 0 ? h('p', { class: 'sy-star-hint', text: 'Star the notes you want for tonight.' }) : null,
          h(
            'button',
            {
              class: 'btn big primary sy-finish',
              attrs: { type: 'button' },
              on: {
                click: () => {
                  sounds.chime();
                  ctx.act({ t: 'finish' }, seat);
                },
              },
            },
            h('span', { class: 'big-main', text: 'Finish' }),
            h('span', { class: 'big-sub', text: n === 0 ? 'Close the envelopes' : t ? `${t} starred for tonight` : 'Nothing starred yet' }),
          ),
        );
      };
    });
  }

  // ---- dispatch ---------------------------------------------------------------------------------

  function render(view: SecretYesView, viewer: Seat | null, canAct: boolean): void {
    latest = { view, viewer, canAct };
    const { pub, priv } = view;
    scr.el.dataset.phase = pub.phase;
    if (pub.phase === 'answer') {
      if (enteredReveal) {
        // Rematch: start fresh.
        enteredReveal = false;
        savedThisRound = false;
        animated.clear();
        breatherAck[0].clear();
        breatherAck[1].clear();
        clearRustles();
      }
      const before = screenKey;
      renderAnswering(pub, priv, viewer, canAct);
      if (screenKey !== before) {
        busy = false;
        if (busyTimer) clearTimeout(busyTimer);
        busyTimer = null;
      }
      return;
    }
    busy = false;
    renderReveal(pub, viewer);
  }

  const onKey = (e: KeyboardEvent) => {
    if (!commitNote || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target as HTMLElement | null;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    if (document.documentElement.classList.contains('modal-open') || !scr.el.isConnected || scr.el.closest('[hidden]')) return;
    const c: Choice | null = e.key === 'ArrowRight' ? 'yes' : e.key === 'ArrowLeft' ? 'no' : e.key === 'ArrowUp' ? 'maybe' : null;
    if (!c) return;
    e.preventDefault();
    commitNote(c);
  };
  document.addEventListener('keydown', onKey);

  return {
    update(view, viewer, canAct) {
      render(view, viewer, canAct);
    },
    destroy() {
      document.removeEventListener('keydown', onKey);
      clearRustles();
      if (busyTimer) clearTimeout(busyTimer);
      scr.destroy();
    },
  };
}
