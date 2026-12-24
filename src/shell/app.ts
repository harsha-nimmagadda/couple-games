/** Screen flow: home (game shelf), game page, local setup, local matches, and entry points to online rooms. */
import { coupleSummary, loadCouple, parseCouple, renderSetupScreen, saveCouple } from '../couple';
import { GAMES, getMeta, loadGame } from '../games/registry';
import type { GameMeta, GameDef, PlayerInfo, PlayMode } from '../games/types';
import { hostGame, joinGame, NetError, normalizeCode } from '../net';
import { seatColor } from '../party/colors';
import { closeAllModals, confirmDialog, openModal, type ModalHandle } from '../ui/dialog';
import { h } from '../ui/dom';
import { Installer } from '../ui/install';
import { clearToasts } from '../ui/toast';
import { setActiveGame } from './theme';
import { MatchScreen, runnerSource } from './matchScreen';
import { OnlineRoom } from './online';
import { loadPrefs, savePrefs, type LocalSeatPref, type Prefs } from './prefs';
import { MatchRunner } from './runner';
import { sfx } from './sfx';

/** Anything that owns network resources and must be torn down when leaving (online room). */
export interface Disposable {
  dispose(): void;
}

export class App {
  prefs: Prefs = loadPrefs();
  private match: MatchScreen | null = null;
  private runner: MatchRunner | null = null;
  private room: Disposable | null = null;
  private installer = new Installer();

  constructor(readonly root: HTMLElement) {}

  save(): void {
    savePrefs(this.prefs);
  }

  settingsFor(game: GameDef): Record<string, unknown> {
    const raw = this.prefs.settings[game.id] ?? game.settings.defaults;
    const parsed = game.settings.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? { ...(parsed as Record<string, unknown>) } : {};
  }

  myName(): string {
    return loadCouple().partners[0].name || this.prefs.name.trim() || 'Partner 1';
  }

  private stopAll(): void {
    closeAllModals();
    clearToasts();
    this.match?.destroy();
    this.match = null;
    this.runner?.stop();
    this.runner = null;
    this.room?.dispose();
    this.room = null;
  }

  /** Tear down whatever is running and show the home screen. */
  home(): void {
    setActiveGame(null);
    this.stopAll();
    this.renderHome();
  }

  /** Open the "Us" couple setup screen. */
  openSetup(): void {
    this.stopAll();
    renderSetupScreen(this.root, { onDone: () => this.home() });
  }

  /** Replace whatever is running by an online room. */
  setRoom(room: Disposable): void {
    this.stopAll();
    this.room = room;
  }

  nameField(): HTMLElement {
    const name = h('input', {
      class: 'name-input',
      attrs: { type: 'text', maxlength: '20', placeholder: 'Your name', autocomplete: 'nickname', 'aria-label': 'Your name', enterkeyhint: 'done' },
    });
    name.value = this.prefs.name;
    name.addEventListener('input', () => {
      this.prefs.name = name.value.slice(0, 20);
      this.save();
    });
    return h('label', { class: 'field name-field' }, h('span', { class: 'field-label', text: 'Your name' }), name);
  }

  private renderHome(): void {
    const install = h('button', { class: 'btn small', text: '⤓ Install app', attrs: { type: 'button', hidden: '' }, on: { click: () => void this.installer.prompt() } });
    const syncInstall = () => (install.hidden = !this.installer.canInstall);
    this.installer.onChange = syncInstall;
    syncInstall();
    const mute = h('button', { class: 'btn small', attrs: { type: 'button' } });
    const syncMute = () => (mute.textContent = sfx.muted ? '🔇 Sound off' : '🔊 Sound on');
    syncMute();
    mute.addEventListener('click', () => {
      sfx.setMuted(!sfx.muted);
      syncMute();
    });
    const couple = loadCouple();
    const cards = GAMES.map((g, i) => {
      const card = h(
        'button',
        { class: 'card', attrs: { type: 'button' }, on: { click: () => void this.openGame(g.id) } },
        iconEl(g),
        h('span', { class: 'card-name', text: g.name }),
        h('span', { class: 'card-blurb', text: g.blurb }),
        h(
          'span',
          { class: 'card-badges' },
          h('span', { class: 'badge players', text: `💑 ${playersText(g)}` }),
          g.passAndPlay ? h('span', { class: 'badge one', text: 'One phone' }) : null,
        ),
      );
      card.style.setProperty('--tilt', `${((i * 37) % 5) - 2}deg`);
      card.style.setProperty('--ink', seatColor(i));
      return card;
    });
    const screen = h(
      'div',
      { class: 'screen home' },
      h(
        'header',
        { class: 'home-head' },
        h('h1', { class: 'logo' }, h('span', { class: 'logo-a', text: 'Just' }), ' ', h('span', { class: 'logo-b', text: 'Us' })),
        h('p', { class: 'tagline', text: 'Games for two: closeness, tension and play' }),
      ),
      h(
        'div',
        { class: 'home-us' },
        h('button', { class: 'btn us-btn', text: '💞 Us', attrs: { type: 'button' }, on: { click: () => this.openSetup() } }),
        h('button', { class: 'btn primary', text: 'Join with a code', attrs: { type: 'button' }, on: { click: () => this.joinDialog() } }),
      ),
      h('p', { class: 'home-us-summary', text: `${couple.partners[0].name} & ${couple.partners[1].name} · ${coupleSummary(couple)}` }),
      GAMES.length ? h('div', { class: 'shelf' }, ...cards) : h('p', { class: 'hint', text: 'No games installed yet.' }),
      h('div', { class: 'home-row' }, mute, install),
    );
    this.root.replaceChildren(screen);
  }

  // ---- game page ----------------------------------------------------------------------------

  /** Load a game's code and cards on demand, then show its page. */
  async openGame(id: string): Promise<void> {
    const wait = setTimeout(() => this.root.classList.add('loading'), 150);
    try {
      const game = await loadGame(id);
      if (game) this.gamePage(game);
      else await this.alert('Could not open the game', 'Refresh the page and try again.');
    } catch {
      await this.alert('Could not open the game', 'Check your connection, then try again.');
    } finally {
      clearTimeout(wait);
      this.root.classList.remove('loading');
    }
  }

  gamePage(game: GameDef): void {
    this.stopAll();
    setActiveGame(game.id);
    const settingsBox = h('div', { class: 'game-settings' });
    const renderSettings = () =>
      settingsBox.replaceChildren(
        game.settings.form(
          () => this.settingsFor(game),
          (s) => {
            this.prefs.settings[game.id] = s;
            this.save();
            renderSettings();
          },
          false,
        ),
      );
    renderSettings();
    const big = (text: string, sub: string, onClick: () => void, cls = '') =>
      h('button', { class: `btn big ${cls}`, attrs: { type: 'button' }, on: { click: onClick } }, h('span', { class: 'big-main', text }), h('span', { class: 'big-sub', text: sub }));
    const modes: HTMLElement[] = [big('Two phones', 'Same room or long distance, with chat + voice', () => void this.hostOnline(game), 'primary')];
    if (game.passAndPlay) modes.push(big('Together on one phone', 'Pass & play on this device', () => this.localSetup(game)));
    const screen = h(
      'div',
      { class: 'screen gamepage' },
      h('header', { class: 'mbar' }, h('button', { class: 'icon-btn', text: '←', attrs: { type: 'button', 'aria-label': 'Back' }, on: { click: () => this.home() } }), h('div', { class: 'mbar-title' }, h('h2', { text: game.name }))),
      h(
        'div',
        { class: 'gamepage-body' },
        // Phones first: the game's hero, then Play, then settings; the rules fold away underneath.
        h('div', { class: 'gamepage-hero' }, game.renderHero ? game.renderHero() : iconEl(game), h('p', { class: 'gamepage-blurb', text: game.blurb })),
        h('div', { class: 'menu' }, ...modes),
        h('section', { class: 'panel' }, h('h3', { class: 'sub', text: 'Settings' }), settingsBox),
        h('details', { class: 'panel gamepage-rules' }, h('summary', { class: 'sub', text: 'How to play' }), h('ul', { class: 'rules' }, ...game.rules.map((r) => h('li', { text: r })))),
      ),
    );
    this.root.replaceChildren(screen);
  }

  private localSetup(game: GameDef): void {
    const couple = loadCouple();
    const seats: LocalSeatPref[] = [
      { name: couple.partners[0].name, kind: 'human' },
      { name: couple.partners[1].name, kind: 'human' },
    ];
    const list = h(
      'div',
      { class: 'seat-list' },
      ...seats.map((s, i) => {
        const name = h('input', {
          class: 'seat-name',
          attrs: { type: 'text', maxlength: '20', placeholder: `Partner ${i + 1}`, 'aria-label': `Partner ${i + 1} name` },
        });
        name.value = s.name;
        name.addEventListener('input', () => (s.name = name.value));
        const dot = h('i', { class: 'ink-dot' });
        dot.style.background = seatColor(i);
        return h('div', { class: 'seat no-kind' }, dot, name);
      }),
    );
    const m: ModalHandle = openModal({
      title: 'Together on one phone',
      variant: 'small',
      body: [
        h('p', { class: 'dim', text: game.settings.summary(this.settingsFor(game)) }),
        h('p', { class: 'dim', text: coupleSummary({ ...couple, apart: false }) }),
        list,
      ],
      footer: [
        h('button', {
          class: 'btn primary',
          text: 'Start',
          attrs: { type: 'button' },
          on: {
            click: () => {
              const updated = parseCouple({
                ...couple,
                apart: false,
                partners: [
                  { ...couple.partners[0], name: seats[0]!.name.trim() || couple.partners[0].name },
                  { ...couple.partners[1], name: seats[1]!.name.trim() || couple.partners[1].name },
                ],
              });
              saveCouple(updated);
              m.close();
              this.startLocal(game, seats, 'pass');
            },
          },
        }),
      ],
    });
  }

  startLocal(game: GameDef, seats: LocalSeatPref[], mode: PlayMode): void {
    this.stopAll();
    const couple = { ...loadCouple(), apart: false };
    const used = new Set<string>();
    const players: PlayerInfo[] = seats.slice(0, 2).map((s, i) => {
      let name = s.name.trim().slice(0, 20) || couple.partners[i]?.name || `Partner ${i + 1}`;
      while (used.has(name)) name = `${name.slice(0, 18)} ${i + 1}`;
      used.add(name);
      return { seat: i, name, kind: 'human' };
    });
    const settings = { ...this.settingsFor(game), couple };
    const runner = new MatchRunner(game, players, settings, { mode });
    this.runner = runner;
    const localSeats = players.map((p) => p.seat);
    this.match = new MatchScreen({
      root: this.root,
      game,
      players,
      settings,
      localSeats,
      mode,
      source: runnerSource(runner),
      onPause: (on) => this.match?.setPaused(on),
      onEndMatch: () => this.gamePage(game),
      onBack: () => {
        if (runner.over) return this.gamePage(game);
        void confirmDialog({ title: 'Quit this match?', ok: 'Quit', cancel: 'Keep playing', danger: true }).then((yes) => {
          if (yes) this.gamePage(game);
        });
      },
      resultButtons: () => [
        { label: 'Menu', onClick: () => this.gamePage(game) },
        { label: 'Play again', primary: true, onClick: () => runner.restart() },
      ],
    });
  }

  // ---- online -------------------------------------------------------------------------------

  joinDialog(prefill = ''): void {
    const couple = loadCouple();
    const name = h('input', { class: 'name-input', attrs: { type: 'text', maxlength: '20', placeholder: 'Your name', autocomplete: 'nickname' } });
    name.value = couple.partners[0].name;
    const code = h('input', { class: 'code-input', attrs: { type: 'text', maxlength: '9', placeholder: 'ABC123', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', 'aria-label': 'Room code' } });
    code.value = prefill;
    const err = h('p', { class: 'error', attrs: { hidden: '', role: 'alert' } });
    const go = () => {
      const c = normalizeCode(code.value);
      if (!c) {
        err.textContent = 'Room codes are 6 letters/numbers.';
        err.hidden = false;
        code.focus();
        return;
      }
      const n = name.value.trim().slice(0, 20);
      if (n && n !== couple.partners[0].name) {
        saveCouple({ ...couple, partners: [{ ...couple.partners[0], name: n }, couple.partners[1]] });
      }
      m.close();
      void this.joinOnline(c);
    };
    const form = h(
      'form',
      { class: 'join-form', on: { submit: (e) => (e.preventDefault(), go()) } },
      h('label', { class: 'field' }, h('span', { class: 'field-label', text: 'Name' }), name),
      h('label', { class: 'field' }, h('span', { class: 'field-label', text: 'Room code' }), code),
      err,
      h('button', { attrs: { type: 'submit', hidden: '' } }),
    );
    const m = openModal({
      title: 'Join a room',
      variant: 'small',
      body: [form],
      footer: [h('button', { class: 'btn primary', text: 'Join', attrs: { type: 'button' }, on: { click: go } })],
      initialFocus: () => (name.value ? code : name),
    });
    code.addEventListener('input', () => {
      const pos = code.selectionStart;
      code.value = code.value.toUpperCase();
      code.setSelectionRange(pos, pos);
    });
  }

  private busy(title: string): ModalHandle {
    return openModal({ title, variant: 'small', dismissible: false, body: [h('div', { class: 'spinner', attrs: { 'aria-hidden': 'true' } })] });
  }

  async alert(title: string, text: string): Promise<void> {
    await confirmDialog({ title, text, ok: 'OK' });
  }

  async hostOnline(game: GameDef): Promise<void> {
    const wait = this.busy('Opening a room…');
    try {
      const couple = { ...loadCouple(), apart: false };
      const settings = { ...this.settingsFor(game), couple };
      const session = await hostGame(couple.partners[0].name, game.id, settings);
      wait.close();
      this.enterRoom(new OnlineRoom(this, session, null));
    } catch (e) {
      wait.close();
      await this.alert('Could not host', e instanceof Error ? e.message : String(e));
    }
  }

  async joinOnline(code: string): Promise<void> {
    const wait = this.busy(`Joining ${code}…`);
    try {
      const couple = loadCouple();
      const session = await joinGame(code, couple.partners[0].name, { couple: couple as unknown as Record<string, unknown> });
      wait.close();
      if (!getMeta(session.lobby.game) || !(await loadGame(session.lobby.game).catch(() => undefined))) {
        session.leave();
        await this.alert('Could not join', 'The host is playing a game this version does not have. Refresh the page to update, then try again.');
        return;
      }
      this.enterRoom(new OnlineRoom(this, null, session));
    } catch (e) {
      wait.close();
      const msg = e instanceof NetError || e instanceof Error ? e.message : String(e);
      await this.alert('Could not join', msg);
    }
  }

  private enterRoom(room: OnlineRoom): void {
    this.setRoom(room);
    room.showLobby();
  }
}

export function playersText(g: GameMeta): string {
  return g.minPlayers === g.maxPlayers ? `${g.minPlayers}` : `${g.minPlayers}–${g.maxPlayers}`;
}

export function iconEl(g: GameMeta): HTMLElement {
  const wrap = h('span', { class: 'card-icon', attrs: { 'aria-hidden': 'true' } });
  wrap.innerHTML = `<svg viewBox="0 0 100 100" fill="none" stroke-linecap="round" stroke-linejoin="round">${g.icon}</svg>`;
  return wrap;
}
