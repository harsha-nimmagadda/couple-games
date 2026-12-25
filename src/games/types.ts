/**
 * GAME CONTRACT for Just Us. Every game lives in src/games/<id>/ and default-exports a GameDef from
 * src/games/<id>/index.ts. The registry (src/games/registry.ts) discovers games automatically: adding a game never
 * touches shared files. src/games/truth-or-dare/ is the reference implementation: copy it.
 *
 * Model: host-authoritative, 2 players (together on one phone or on two phones).
 *  - The ENGINE is pure and deterministic: (state, seat, action, now) -> new state. No DOM, no Math.random
 *    (use the seeded rng in src/games/rng.ts and keep its state in your game state), no Date.now() (use `now`).
 *    It runs on the host (online) or locally (pass & play). Guests never run it.
 *  - VIEWS ARE SPLIT in two:
 *      publicView(s)        -> P   what EVERYONE may see (scores, phase, prompt, who voted, timers...).
 *      privateView(s, seat) -> Q   small per-seat secrets (your secret answers before reveal...). null when the
 *                                  seat has no secret right now.
 *    A UI always receives `{ pub, priv }` (PartyView). Spectators and the end-of-match screen get `priv: null`,
 *    so once the match is over publicView must REVEAL everything relevant.
 *    Both parts travel as JSON and are validated with parseView on arrival.
 *  - The UI renders a view and turns taps into actions. It never mutates state.
 *
 * SIZE BUDGETS (JSON.stringify length):
 *  - publicView  <= 24 KB
 *  - privateView <= 4 KB
 *  - an action   <= 4 KB
 *
 * FREE TEXT from players (answers, clues, guesses, names) is untrusted: clean it in parseAction with cleanText()
 * from src/games/util.ts (strips control chars, caps length) and render it with textContent only (never innerHTML).
 * Compare guesses with normalizeWord()/sameWord().
 */
import type { BotLevel } from '../net/api';

export type { BotLevel };
export type Seat = number;

export interface PlayerInfo {
  seat: Seat;
  name: string;
  kind: 'human' | 'bot';
  botLevel?: BotLevel;
}

/** What a UI receives. `priv` is null for spectators, the end screen and the shared pass-and-play screen. */
export interface PartyView<P, Q> {
  pub: P;
  priv: Q | null;
}

export interface Outcome {
  /** Winning seats (several = shared win, e.g. a whole team). Empty = draw / nobody. */
  winners: Seat[];
  /** One line shown under the result title, e.g. "The spy was Mia: the town wins". */
  text?: string;
}

/** Cheap facts about the PUBLIC view that the shell needs (turn indicator, player strip, results, bots, curtain). */
export interface ViewSummary {
  /**
   * Seats that may act right now (public knowledge: never list only the werewolves at night, list everyone or nobody).
   * Used for the "active" ring in the player strip, the canAct hint and bots. Empty while nobody can act.
   */
  toAct: Seat[];
  /** Per-seat score shown in the player strip and on the results screen (index = seat). Omit if no score. */
  scores?: (number | string)[];
  /** Per-seat team index (0..5, see src/party/colors.ts) to tint the player strip. Omit if no teams. */
  teams?: number[];
  /** Short status line, e.g. "Round 2 of 5 · discuss!". */
  status?: string;
  /** Non-null once the match is over. */
  outcome: Outcome | null;
  /**
   * PASS & PLAY ONLY (ignored online): the seat that should privately hold the device right now (see a role, draw
   * the secret word, write an answer). The shell shows a "Pass the phone to X" curtain, then gives the UI that
   * seat's full view. null/undefined = SHARED SCREEN: everyone looks together, the UI gets `priv: null`,
   * viewer null, and must say who acts with `ctx.act(action, seat)`.
   */
  passTo?: Seat | null;
  /**
   * True when acting right now is housekeeping either partner may do (Next, Done, Answered...), so the shell skips its
   * "Your turn!" banner. The banner fires when the turn passes to exactly one seat on this device.
   */
  quiet?: boolean;
  /**
   * Hidden-info pass & play: when the phone must pass to the other partner, keep showing the current partner's own view
   * (input off) for this long first, so they see their "Locked in" result before the pass-the-phone curtain.
   */
  lingerMs?: number;
}

/** Deterministic random source (see src/games/rng.ts). */
export interface Rng {
  next(): number; // [0, 1)
  int(n: number): number; // 0..n-1
}

export interface GameEngine<S, A, P, Q, St> {
  /**
   * New match. `seed` is random per match; `now` is ms (wall clock on the host). `mode` says how it is played
   * (e.g. pass & play needs no "everyone ready" timeouts while the phone goes round); keep it in the state if needed.
   */
  init(players: PlayerInfo[], settings: St, seed: number, now: number, mode: PlayMode): S;
  /** Validate an untrusted action from the wire (or the UI). Clean free text here (cleanText). */
  parseAction(x: unknown): A | null;
  /** Apply `seat`'s action. Return null if it is illegal (wrong phase, already voted...). Must not mutate `s`. */
  apply(s: S, seat: Seat, a: A, now: number): S | null;
  /**
   * Optional: called ~5x per second by the host for timed games (round timers, reveal pauses). Return a new state
   * when something changed, or null (the common case: keep it cheap).
   */
  tick?(s: S, now: number): S | null;
  /** What everyone may see. Must be JSON-serialisable. After the match ends it must reveal all relevant secrets. */
  publicView(s: S): P;
  /** `seat`'s small secrets, or null if it has none right now. Must be JSON-serialisable. */
  privateView(s: S, seat: Seat): Q | null;
  /** Validate an untrusted `{ pub, priv }` from the wire (priv may be null). Return null if anything is off. */
  parseView(x: unknown): PartyView<P, Q> | null;
  /** Summary of the PUBLIC view (so guests, spectators and the host all agree). */
  summary(pub: P): ViewSummary;
  /**
   * Optional: `seat` left for good (online guest disconnected, big-room player went silent). Return a new state that
   * skips that seat (e.g. drop them from votes so the round does not wait for them), or null for no change.
   * If absent: a bot takes over when the game has bots, otherwise the seat simply stays (and may stall the round
   * until a timer runs out), so timed games should always have timers.
   */
  leave?(s: S, seat: Seat, now: number): S | null;
  /**
   * Optional (most party games have none): bot move for `seat` (only called when seat is in summary.toAct).
   * May use `rng` freely. Return null to wait. Without `bot` the shell hides "vs computer" and bot slots.
   */
  bot?(s: S, seat: Seat, level: BotLevel, rng: Rng, now: number): A | null;
  /** Thinking pause before a bot move, ms (default 600). */
  botDelayMs?: number;
}

/** How this match is being played. */
export type PlayMode = 'online' | 'pass';

export interface UICtx<A, St> {
  /** Element the game renders into. It fills the play area below the shell's top bar; it is cleared on destroy. */
  mount: HTMLElement;
  players: PlayerInfo[];
  settings: St;
  /** Seats controlled on this device (online: just mine, [] for big-room spectators; pass & play: all humans). */
  localSeats: Seat[];
  mode: PlayMode;
  /**
   * Submit an action. `seat` defaults to the current viewer. On the shared pass-and-play screen (viewer null) the UI
   * must name the seat (e.g. "who is voting?"); it must be one of localSeats. The engine has the final word.
   */
  act(a: A, seat?: Seat): void;
  /** Play a shared sound (see src/shell/sfx.ts). */
  sound(name: import('../shell/sfx').SfxName): void;
}

export interface GameUI<P, Q> {
  /**
   * Render a view. The shell calls this after every state change (and when the phone is passed on).
   * `viewer`: whose eyes are on the screen (null = spectator, end of match, or the shared pass-and-play screen).
   * `canAct`: hint that `viewer` is in summary.toAct and the match is running.
   */
  update(view: PartyView<P, Q>, viewer: Seat | null, canAct: boolean): void;
  /** Remove listeners, timers, wake locks, sensors. */
  destroy(): void;
}

export interface SettingsDef<St> {
  defaults: St;
  /** Validate/clamp untrusted settings (from prefs or the wire). Never throws. */
  parse(x: unknown): St;
  /** Form for the lobby / local setup. `set` receives the full new settings. `disabled` for guests. */
  form(get: () => St, set: (s: St) => void, disabled: boolean): HTMLElement;
  /** One line, e.g. "5 rounds · 8 min". */
  summary(s: St): string;
}

export interface GameDef<S = any, A = any, P = any, Q = any, St = any> {
  /** Folder name, lowercase-kebab. */
  id: string;
  name: string;
  /** One line for the home card. */
  blurb: string;
  /** How-to-play bullet points. */
  rules: string[];
  minPlayers: number;
  /** Max players in an online room or pass & play. */
  maxPlayers: number;
  /** Offer "Together on one phone" (pass & play). Use summary.passTo for private moments. */
  passAndPlay: boolean;
  /** True if seats have secrets (roles, words). Pass & play then shows the "pass the phone" curtain for passTo. */
  hiddenInfo: boolean;
  /** Order on the home screen (lower first). */
  order: number;
  /** Inline SVG markup (viewBox 0 0 100 100) for the home card: bright fills, dark (#1b1035) outlines. */
  icon: string;
  settings: SettingsDef<St>;
  engine: GameEngine<S, A, P, Q, St>;
  createUI(ctx: UICtx<A, St>): GameUI<P, Q>;
  /**
   * Optional start-screen art for the game page (replaces the small icon): a hero panel in the game's own style.
   * Theme: import the game's own stylesheet from its index.ts and scope every rule under html[data-game="<id>"]
   * (see src/shell/theme.ts); the shell sets that attribute on the game page, lobby and match screens.
   */
  renderHero?(): HTMLElement;
  /** Optional results panel for the end-of-game dialog (tonight's summary, matches, favours...), replacing the scoreboard. */
  renderResults?(ctx: ResultsCtx<P>): HTMLElement;
  /**
   * Optional title for the results dialog ("Alex wins 6–4", "A tie, 5–5"). Without it, a game with renderResults gets
   * a neutral "Tonight" (most Just Us games are co-op), and other games get the winners line.
   */
  resultsTitle?(ctx: ResultsCtx<P>): string;
  /** Calm ending for gentle co-op games: no win fanfare or confetti at game end, just a soft chime. */
  quietEnd?: boolean;
}

/** The always-loaded part of a game (src/games/<id>/meta.ts): enough for the home shelf and the lobby picker. */
export type GameMeta = Pick<GameDef, 'id' | 'name' | 'blurb' | 'rules' | 'minPlayers' | 'maxPlayers' | 'passAndPlay' | 'hiddenInfo' | 'order' | 'icon'>;

export interface ResultsCtx<P> {
  /** Final public view (it reveals everything relevant once the match is over). */
  pub: P;
  outcome: Outcome;
  players: PlayerInfo[];
  localSeats: Seat[];
}
