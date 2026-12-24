/**
 * An online room, host or guest: lobby (game picker, seats, settings, chat + voice) and the match itself.
 * Host-authoritative: the host runs the MatchRunner, guests send actions and receive their own redacted view.
 */
import { setActiveGame } from './theme';
import { coupleSummary, loadCouple, mergeOnline, parseCouple, type CoupleSetup } from '../couple/setup';
import { GAMES, getGame, loadGame } from '../games/registry';
import type { GameDef, PartyView, PlayerInfo, Seat } from '../games/types';
import { createVoice, shareLink, type GuestSession, type HostSession, type Lobby, type LobbySlot, type MatchStart, type SlotId, type Voice } from '../net';
import { seatColor } from '../party/colors';
import { ChatPanel } from '../ui/chat';
import { closeAllModals, confirmDialog } from '../ui/dialog';
import { h } from '../ui/dom';
import { clearToasts, toast } from '../ui/toast';
import { toggle } from '../ui/widgets';
import type { App } from './app';
import { MatchScreen, type MatchSource } from './matchScreen';
import { MatchRunner } from './runner';
import { sfx } from './sfx';

/** Filled slots in slot order = seats 0..n-1. */
export function seatPlan(l: Lobby): LobbySlot[] {
  return l.slots.filter((s) => s.kind !== 'empty');
}

export function canStart(l: Lobby, game: GameDef | undefined): { ok: boolean; why: string } {
  if (!game) return { ok: false, why: 'Unknown game' };
  const filled = seatPlan(l);
  if (filled.length < game.minPlayers) return { ok: false, why: `Waiting for your partner — share the invite link` };
  if (filled.some((s) => s.kind === 'bot')) return { ok: false, why: `${game.name} is for two partners: remove any bots` };
  if (filled.length > game.maxPlayers) return { ok: false, why: `${game.name} is for ${game.maxPlayers} players` };
  if (filled.some((s) => s.kind === 'guest' && !s.ready)) return { ok: false, why: 'Waiting for your partner to tap Ready…' };
  return { ok: true, why: '' };
}

export class OnlineRoom {
  private readonly session: HostSession | GuestSession;
  private voice: Voice | null = null;
  readonly chat: ChatPanel;
  private match: MatchScreen | null = null;
  private runner: MatchRunner | null = null;
  /** Host: slot -> seat for the running match. */
  private seatOfSlot = new Map<SlotId, Seat>();
  /** Guest: latest view + source for the running match. */
  private guestSource: (MatchSource & { latest: PartyView<unknown, unknown> }) | null = null;
  private lobbyEl: HTMLElement | null = null;
  private disposed = false;
  private apart = false;
  private playerNames: string[] = [];

  constructor(
    private app: App,
    private host: HostSession | null,
    private guest: GuestSession | null,
  ) {
    this.session = (host ?? guest)!;
    try {
      this.voice = createVoice(this.session);
    } catch {
      this.voice = null;
    }
    this.chat = new ChatPanel(() => this.myId, (t) => this.session.sendChat(t), this.voice);
    this.session.onChat = (line) => this.chat.addLine(line);
    this.session.onLobby = () => {
      if (this.host) this.syncCoupleSettings();
      this.renderLobby();
    };
    if (host) {
      host.onAction = (slot, a) => {
        const seat = this.seatOfSlot.get(slot);
        if (seat !== undefined) this.runner?.submit(seat, a);
      };
      host.onPause = (on, by) => {
        const name = by !== undefined ? this.playerNames[this.seatOfSlot.get(by) ?? by] : undefined;
        this.match?.setPaused(on, name);
      };
      host.onGuestLeft = (slot) => {
        const seat = this.seatOfSlot.get(slot);
        if (seat === undefined || !this.runner || this.runner.over) return;
        const name = this.runner.players[seat]?.name ?? 'Your partner';
        const how = this.runner.leave(seat);
        toast(how === 'bot' ? `${name} disconnected: a bot takes over` : `${name} disconnected`, { color: seatColor(seat) });
      };
    }
    if (guest) {
      guest.onMatchStart = (start) => void this.guestStart(start);
      guest.onPause = (on, by) => {
        const name = by !== undefined ? this.playerNames[by] : undefined;
        this.match?.setPaused(on, name);
      };
      guest.onView = (v) => {
        const src = this.guestSource;
        const game = getGame(this.lobby.game);
        if (!src || !game) return;
        const view = game.engine.parseView(v);
        if (view === null) return;
        src.latest = view;
        src.onChange?.();
      };
      guest.onReturnToLobby = () => this.showLobby();
      guest.onClosed = (reason) => {
        if (this.disposed) return;
        this.app.home();
        void this.app.alert('Disconnected', reason);
      };
    }
  }

  get myId(): SlotId {
    return this.guest ? this.guest.myId : 0;
  }

  get lobby(): Lobby {
    return this.session.lobby;
  }

  private get game(): GameDef | undefined {
    return getGame(this.lobby.game);
  }

  private mergedCouple(): CoupleSetup {
    const hostCouple = loadCouple();
    const guestSlot = this.lobby.slots.find((s) => s.kind === 'guest');
    if (guestSlot?.couple) {
      return mergeOnline(hostCouple, parseCouple(guestSlot.couple), this.apart);
    }
    return { ...hostCouple, apart: this.apart };
  }

  private syncCoupleSettings(): void {
    if (!this.host) return;
    const merged = this.mergedCouple();
    if (JSON.stringify(this.lobby.settings.couple) !== JSON.stringify(merged)) {
      this.host.setSettings({ ...this.lobby.settings, couple: merged });
    }
  }

  // ---- lobby ------------------------------------------------------------------------------

  showLobby(): void {
    closeAllModals();
    clearToasts();
    this.endMatch();
    this.chat.setMode('lobby');
    this.lobbyEl = h('div', { class: 'screen lobby' });
    this.app.root.replaceChildren(this.lobbyEl);
    this.renderLobby();
  }

  private endMatch(): void {
    this.match?.destroy();
    this.match = null;
    this.runner?.stop();
    this.runner = null;
    this.guestSource = null;
    this.seatOfSlot.clear();
  }

  /**
   * The lobby is built once (buildLobbySkeleton) and then patched per section. Lobby updates arrive often (every ping
   * time change), and rebuilding everything would move the chat box (closing the phone keyboard) and close an open
   * <select> (the host's game picker).
   */
  private parts: {
    root: HTMLElement;
    game: HTMLElement;
    couple: HTMLElement;
    settings: HTMLElement;
    slots: HTMLElement;
    actions: HTMLElement;
    keys: Record<'game' | 'couple' | 'settings' | 'slots' | 'actions', string>;
  } | null = null;

  private buildLobbySkeleton(el: HTMLElement): NonNullable<typeof this.parts> {
    const code = this.lobby.code;
    const link = shareLink(code, location);
    const copyBtn = h('button', { class: 'btn small', text: '📋 Copy invite link', attrs: { type: 'button' } });
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(link);
        copyBtn.textContent = '✓ Copied';
      } catch {
        window.prompt('Copy this invite link:', link);
      }
      setTimeout(() => (copyBtn.textContent = '📋 Copy invite link'), 1800);
    });
    const leave = h('button', { class: 'btn small', text: 'Leave', attrs: { type: 'button' }, on: { click: () => void this.leave() } });
    const parts = {
      root: el,
      game: h('div', { class: 'lobby-game' }),
      couple: h('div', { class: 'lobby-couple' }),
      settings: h('div', { class: 'lobby-settings' }),
      slots: h('div', { class: 'slots' }),
      actions: h('div', { class: 'lobby-actions' }),
      keys: { game: '', couple: '', settings: '', slots: '', actions: '' },
    };
    el.replaceChildren(
      h(
        'header',
        { class: 'lobby-head' },
        h('div', { class: 'room' }, h('span', { class: 'field-label', text: 'Room code' }), h('div', { class: 'room-code', text: code, attrs: { 'aria-label': `Room code ${code.split('').join(' ')}` } })),
        h('div', { class: 'room-btns' }, copyBtn, leave),
      ),
      h('div', { class: 'lobby-grid' }, h('section', { class: 'panel' }, parts.game, parts.couple, h('h3', { class: 'sub', text: 'Settings' }), parts.settings, h('h3', { class: 'sub', text: 'Couple' }), parts.slots), this.chat.el),
      parts.actions,
    );
    return parts;
  }

  private renderLobby(): void {
    const el = this.lobbyEl;
    if (!el || this.match) return;
    if (!this.parts || this.parts.root !== el) this.parts = this.buildLobbySkeleton(el);
    const parts = this.parts;
    const l = this.lobby;
    const game = this.game;
    setActiveGame(l.game);
    // The full game (settings form, rules) loads on demand: render again once it arrives.
    if (!game) void loadGame(l.game).then((g) => g && this.renderLobby());
    /** Rebuild one section only when the data it shows changed. */
    const patch = (k: keyof typeof parts.keys, key: string, build: () => (HTMLElement | null)[]) => {
      if (parts.keys[k] === key) return;
      parts.keys[k] = key;
      parts[k].replaceChildren(...build().filter((x): x is HTMLElement => x !== null));
    };
    const { couple: _c, ...plainSettings } = l.settings;

    // Game picker (host) / game name (guest).
    patch('game', `${!!this.host}|${l.game}|${!!game}`, () => {
      if (this.host) {
        const host = this.host;
        const sel = h('select', { class: 'game-select', attrs: { 'aria-label': 'Game' } }, ...GAMES.filter((g) => g.maxPlayers >= 2).map((g) => h('option', { text: g.name, attrs: { value: g.id } })));
        sel.value = l.game;
        sel.addEventListener('change', () => {
          void loadGame(sel.value).then((g) => {
            if (g) host.setGame(g.id, { ...this.app.settingsFor(g), couple: this.mergedCouple() });
          });
        });
        return [h('label', { class: 'field' }, h('span', { class: 'field-label', text: 'Game' }), sel)];
      }
      return [h('div', { class: 'field' }, h('span', { class: 'field-label', text: 'Game (host picks)' }), h('div', { class: 'game-name', text: game?.name ?? l.game }))];
    });

    // Couple summary (and the host's Apart toggle).
    const lobbyCouple = parseCouple(l.settings.couple);
    patch('couple', `${!!this.host}|${this.apart}|${JSON.stringify(l.settings.couple ?? null)}`, () => [
      this.host
        ? toggle(
            'Apart (long distance)',
            () => this.apart,
            (v) => {
              this.apart = v;
              this.syncCoupleSettings();
            },
            { hint: 'Swaps touch cards for voice / video / text cards' },
          )
        : null,
      h('div', { class: 'lobby-couple-sum', text: coupleSummary(lobbyCouple) }),
    ]);

    // Settings (the couple blob changes often and is not part of the form).
    patch('settings', `${!!this.host}|${l.game}|${!!game}|${JSON.stringify(plainSettings)}`, () =>
      game
        ? [
            game.settings.form(
              () => game.settings.parse(this.lobby.settings),
              (st) => {
                if (!this.host) return;
                const obj = typeof st === 'object' && st !== null ? (st as Record<string, unknown>) : {};
                const next = { ...obj, couple: this.mergedCouple() };
                this.host.setSettings(next);
                this.app.prefs.settings[game.id] = obj;
                this.app.save();
              },
              !this.host,
            ),
          ]
        : [],
    );

    // Seats: show up to the game's max, plus any filled slots beyond it.
    const max = game?.maxPlayers ?? l.slots.length;
    const seats = seatPlan(l);
    const shown = l.slots.filter((s, i) => s.kind !== 'empty' || i < max);
    patch('slots', `${this.myId}|${JSON.stringify(shown)}`, () => shown.map((s) => this.slotCard(s, seats.indexOf(s))));

    const ok = canStart(l, game);
    const me = l.slots[this.myId];
    const ready = !!me?.ready;
    patch('actions', `${!!this.host}|${ok.ok}|${ok.why ?? ''}|${ready}`, () => {
      if (this.host) {
        const start = h('button', { class: 'btn big primary', text: 'Start match', attrs: { type: 'button' }, on: { click: () => this.hostStart() } });
        start.disabled = !ok.ok;
        return [ok.why ? h('p', { class: 'hint', text: ok.why }) : null, start];
      }
      const btn = h('button', {
        class: `btn big ${ready ? '' : 'primary'}`,
        text: ready ? 'Not ready' : "I'm ready",
        attrs: { type: 'button', 'aria-pressed': String(ready) },
        on: { click: () => this.guest!.setReady(!ready) },
      });
      return [h('p', { class: 'hint', text: ready ? 'Waiting for the host to start…' : 'Press ready when you are set.' }), btn];
    });
  }

  private slotCard(s: LobbySlot, seat: number): HTMLElement {
    const card = h('div', { class: `slot ${s.kind}${s.id === this.myId ? ' me' : ''}` });
    card.style.setProperty('--ink', seat >= 0 ? seatColor(seat) : '#999');
    const badges: (HTMLElement | null)[] = [];
    if (s.kind === 'host') badges.push(h('span', { class: 'tag', text: 'Host' }));
    if (s.kind === 'guest') badges.push(h('span', { class: `tag ${s.ready ? 'ok' : 'wait'}`, text: s.ready ? 'Ready' : 'Not ready' }));
    if (s.rtt !== undefined) badges.push(h('span', { class: 'tag dim', text: `${s.rtt} ms` }));
    if (s.voiceId) badges.push(h('span', { class: 'tag voice', text: '🎤', attrs: { title: 'In voice chat' } }));
    const title = s.kind === 'empty' ? 'Waiting for partner' : s.name + (s.id === this.myId ? ' (you)' : '');
    card.append(h('i', { class: 'ink-dot' }), h('div', { class: 'slot-body' }, h('div', { class: 'slot-name', text: title }), h('div', { class: 'slot-tags' }, ...badges)));

    const host = this.host;
    if (host && s.id !== 0) {
      const ctl = h('div', { class: 'slot-ctl' });
      if (s.kind === 'guest') {
        ctl.append(
          h('button', {
            class: 'btn tiny danger',
            text: 'Remove',
            attrs: { type: 'button' },
            on: {
              click: () =>
                void confirmDialog({ title: `Remove ${s.name}?`, ok: 'Remove', cancel: 'Cancel', danger: true }).then((y) => {
                  if (y) host.kick(s.id);
                }),
            },
          }),
        );
      } else if (s.kind === 'empty') {
        ctl.append(h('span', { class: 'dim', text: 'Share code or invite link' }));
      }
      card.append(ctl);
    } else if (s.kind === 'empty') {
      card.append(h('div', { class: 'slot-ctl dim', text: 'Waiting…' }));
    }
    return card;
  }

  // ---- match: host --------------------------------------------------------------------------

  /** Rematch with whoever is still here; if that no longer makes a valid match (a guest left), say so and go to the lobby. */
  private rematch(): void {
    const host = this.host!;
    const ok = canStart(host.lobby, this.game);
    if (!ok.ok) {
      host.returnToLobby();
      this.showLobby();
      toast(`Rematch not possible: ${ok.why}`);
      return;
    }
    this.hostStart();
  }

  private hostStart(): void {
    const host = this.host!;
    const game = this.game;
    if (!game || !canStart(host.lobby, game).ok) return;
    this.endMatch();
    const slots = seatPlan(host.lobby);
    const merged = this.mergedCouple();
    const players: PlayerInfo[] = slots.map((s, i) => ({
      seat: i,
      name: merged.partners[i]?.name || s.name || `Partner ${i + 1}`,
      kind: 'human',
    }));
    this.playerNames = players.map((p) => p.name);
    slots.forEach((s, i) => this.seatOfSlot.set(s.id, i));
    const parsedGameSettings = game.settings.parse(host.lobby.settings);
    const settingsObj = typeof parsedGameSettings === 'object' && parsedGameSettings !== null ? (parsedGameSettings as Record<string, unknown>) : {};
    const settings = { ...settingsObj, couple: merged };
    const runner = new MatchRunner(game, players, settings);
    this.runner = runner;
    // Each guest gets the shared public part plus only its own private part.
    const broadcast = () => host.sendViews((slot) => {
      const seat = this.seatOfSlot.get(slot);
      return seat === undefined ? undefined : runner.view(seat);
    });
    host.startMatch((slot): MatchStart | null => {
      const seat = this.seatOfSlot.get(slot);
      if (seat === undefined) return null;
      return {
        game: game.id,
        settings: settings as Record<string, unknown>,
        seat,
        players: players.map((p) => ({ seat: p.seat, name: p.name, kind: p.kind })),
        view: runner.view(seat),
        match: 0,
      };
    });
    const source: MatchSource = {
      view: (seat) => runner.view(seat),
      submit: (seat, a) => {
        if (!runner.submit(seat, a)) sfx.play('error');
      },
      onChange: null,
      gone: () => runner.gone,
    };
    runner.onChange = () => {
      broadcast();
      source.onChange?.();
    };
    this.lobbyEl = null;
    this.match = new MatchScreen({
      root: this.app.root,
      game,
      players,
      settings,
      localSeats: [0],
      mode: 'online',
      source,
      chat: this.chat,
      onPause: (on) => host.setPaused(on),
      onEndMatch: () => {
        host.returnToLobby();
        this.showLobby();
      },
      onBack: () => void this.leaveMatch(),
      resultButtons: () => [
        { label: 'Back to lobby', onClick: () => (host.returnToLobby(), this.showLobby()) },
        { label: 'Rematch', primary: true, onClick: () => this.rematch() },
      ],
    });
  }

  // ---- match: guest -------------------------------------------------------------------------

  private async guestStart(start: MatchStart): Promise<void> {
    const game = getGame(start.game) ?? (await loadGame(start.game).catch(() => undefined));
    if (!game || this.disposed) return;
    const view = game.engine.parseView(start.view);
    if (view === null) return;
    this.endMatch();
    closeAllModals();
    const players: PlayerInfo[] = start.players.map((p) => ({ ...p }));
    this.playerNames = players.map((p) => p.name);
    const src: MatchSource & { latest: PartyView<unknown, unknown> } = {
      latest: view,
      // Guests only hold their own view: public-only requests get it without the private part.
      view: (seat) => (seat === null ? { pub: src.latest.pub, priv: null } : src.latest),
      submit: (_seat, a) => this.guest!.sendAction(a),
      onChange: null,
    };
    this.guestSource = src;
    this.lobbyEl = null;
    this.match = new MatchScreen({
      root: this.app.root,
      game,
      players,
      settings: start.settings,
      localSeats: [start.seat],
      mode: 'online',
      source: src,
      chat: this.chat,
      onPause: (on) => this.guest!.setPaused(on),
      onEndMatch: () => void this.leave(),
      onBack: () => void this.leaveMatch(),
      resultButtons: () => [{ label: 'Leave room', onClick: () => void this.leave() }],
      resultNote: 'Waiting for the host: rematch or back to the lobby…',
    });
  }

  private async leaveMatch(): Promise<void> {
    if (this.host) {
      // Couples often switch games: going back from a match returns both phones to the lobby (still connected).
      const ok =
        this.runner?.over ||
        (await confirmDialog({ title: 'Back to the lobby?', text: 'This ends the current game. You both stay connected and can pick another one.', ok: 'Back to lobby', cancel: 'Keep playing' }));
      if (!ok) return;
      this.host.returnToLobby();
      this.showLobby();
      return;
    }
    await this.leave();
  }

  async leave(): Promise<void> {
    const yes = await confirmDialog({
      title: this.host ? 'Close the room?' : 'Leave the room?',
      text: this.host ? 'Everyone in the room will be disconnected.' : undefined,
      ok: this.host ? 'Close room' : 'Leave',
      cancel: 'Stay',
      danger: true,
    });
    if (yes) this.app.home();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.endMatch();
    this.voice?.dispose();
    this.chat.dispose();
    const s = this.session;
    s.onChat = null;
    s.onLobby = null;
    if (this.host) {
      this.host.onAction = this.host.onGuestLeft = this.host.onPause = null;
      this.host.close();
    }
    if (this.guest) {
      const g = this.guest;
      g.onMatchStart = g.onView = g.onReturnToLobby = g.onPause = g.onClosed = null;
      g.leave();
    }
  }
}
