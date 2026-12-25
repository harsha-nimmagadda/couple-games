# Just Us: plan and architecture

Intimacy, bonding and bedroom games for **two adults in a relationship**. Every game is exactly 2 players and can
be played:

- **Together on one phone** (`mode: 'pass'`): the shared screen, with the "pass the phone" curtain for secret
  answers (`summary.passTo`).
- **Two phones** (`mode: 'online'`): the PeerJS star room from the other collections (room code / invite link,
  text chat + voice). Works for long distance: the lobby has an **Apart** toggle that swaps "touch" cards for
  voice / video / text cards.

Adults only: an **18+ confirmation** on first visit. Content is consensual, affectionate and frank; it is filtered
by
the couple's **heat level**, **limits** and **props** (see the couple kit). No content involving minors, non-consent,
intoxication, real people, breath play / choking, or anything illegal. Ever.

Vite + TypeScript, DOM UI, no framework. Shell, net layer, chat/voice, dialogs, synth, service worker and the party
kit come from `../party games` (big rooms / gossip mesh removed). PeerJS prefix `justus-`, storage prefix `ju.`.

## Games

All names and content are original.

| id | Game | What | order |
|---|---|---|---|
| `truth-or-dare` | Truth or Dare (REFERENCE) | Take turns: truth or dare, heat-scaled, timer on dares, skip = forfeit | 10 |
| `heat-dice` | Heat Dice | Roll action / body-part / time dice (or spin the wheel) | 20 |
| `lovers-lane` | Lovers' Lane | Roll and move on a board of kiss / tease / strip / wild squares to the finish | 30 |
| `slow-burn` | Slow Burn | Timed tension rounds: no-touch, don't react, massage, tease countdowns | 40 |
| `secret-yes` | Secret Yes | Both secretly answer Yes / Maybe / No to desires; only overlaps are revealed | 50 |
| `know-me` | Know Me | One answers about themself in secret, the other guesses; forfeits for misses | 60 |
| `closer` | Closer | Bonding conversation decks that get deeper level by level | 70 |
| `scene-maker` | Scene Maker | Role-play scenario generator (characters, setting, twist) and a date-night plan | 80 |

## The couple kit (src/couple) — every game uses it

| module | what |
|---|---|
| `setup.ts` | `CoupleSetup` type, defaults, `parseCouple` (validates untrusted JSON), load/save (`ju.couple.v1`), `LIMITS`, `PROPS`, `HEATS` metadata. |
| `content.ts` | `Card` type, `eligible(cards, couple, actor, opts)` filter, `fill(text, couple, actor)` templating, `pickCard(rng, cards, ...)`. |
| `setupScreen.ts` | The "Us" screen: partner names, bodies, pronouns, heat, words, limits, props, safe word. |
| `gate.ts` | 18+ gate shown before anything on first visit. |
| `pause.ts` | Safe-word pause overlay (shell-level, works in both modes). |
| `ui.ts` | Shared card widgets: `heatBadge`, `CardView` (flip-in card with heat colour), `skipButton`, `Timer` (big circular countdown with vibrate at the end). |

```ts
type Body = 'penis' | 'vulva';
type Pronoun = 'he' | 'she' | 'they';
type Heat = 1 | 2 | 3 | 4;              // 1 Sweet, 2 Flirty, 3 Steamy, 4 Explicit
type Words = 'tasteful' | 'dirty';      // vocabulary for {genitals:b} etc.
type DirTag = 'oral' | 'anal' | 'toys' | 'restraint' | 'spanking' | 'dominance' | 'dirty-talk';
type Pref = 'both' | 'give' | 'receive' | 'none';   // per partner, per directional act (missing = 'both')
interface Partner { name: string; body: Body; pronoun: Pronoun; prefs?: Partial<Record<DirTag, Pref>> }
interface CoupleSetup {
  partners: [Partner, Partner];         // seat 0, seat 1
  heat: Heat;                           // the MAX heat; games may ramp up to it
  words: Words;
  limits: LimitTag[];                   // shared hard no's for NON-directional tags (photos, food, nudity...)
  props: PropTag[];                     // what you have tonight: cards needing other props never appear
  apart: boolean;                       // playing apart (online): 'together' cards are replaced by 'apart' cards
  safeword: string;                     // label of the pause button, default "Red"
}
LimitTag = 'oral' | 'anal' | 'toys' | 'restraint' | 'spanking' | 'dominance' | 'roleplay' | 'dirty-talk'
         | 'photos' | 'outside-bedroom' | 'food' | 'temperature' | 'nudity' | 'climax'
PropTag  = 'blindfold' | 'ice' | 'oil' | 'feather' | 'vibrator' | 'restraints' | 'lingerie' | 'food'
         | 'candle' | 'music' | 'dice' | 'mirror'

interface Card {
  id: string;                 // stable, unique per game (views carry ids, not text)
  heat: Heat;
  text: string;               // template, see fill()
  tags?: LimitTag[];
  props?: PropTag[];          // ALL needed
  where?: 'together' | 'apart';   // omitted = works both ways
  body?: { a?: Body; b?: Body };  // a = the actor (whose turn), b = the partner
  secs?: number;              // timed dare / round length
  dir?: Partial<Record<DirTag, Dir>>; // REQUIRED for every directional tag the card has (see below)
}
type Dir = 'ab' | 'ba' | 'mutual' | 'talk';
```

**Give / receive.** For each directional tag on a card, `dir` says who gives and who receives, relative to the actor
`a` (the seat passed to `eligible` / `fill`) and the partner `b`: `'ab'` = a does it to b (a gives, b receives),
`'ba'` = b does it to a, `'mutual'` = both at once (69, swapping), `'talk'` = only talking/asking about it (truths,
questions, describing a fantasy without doing it). A card shows only if `dirAllowed` passes for every directional tag:
ab needs a may give and b may receive; ba the reverse; mutual needs both 'both'; talk needs neither 'none'.
**Physical access.** Each partner may set access flags (`mobility`, `sensation`, `hands`, `stamina`,
`noPenetration`). Cards declare what each role physically needs in `needs: { a?: Need[]; b?: Need[] }` with
Need = kneel | stand | straddle | carry | move | roll | hands | long | feel-lower | penetration (see `accessAllowed`), and
access-specific cards set `forAccess: { a?: flag; b?: flag }` so they only show for that partner. Each partner also has a **body map** (`feel`: zone -> 'reduced' | 'none'). `touchedZones(card)` works out which
areas each role is touched on (explicit `touch`, 'feel-lower' = genitals, {x:genitals}/{x:clit}/{x:chest} tokens, body
words after "{x:their}" / "{x}'s"); a card centred on a 'none' area of the touched partner is hidden, 'reduced' areas
are drawn less. Engines draw with
`pickCard(rng, pool, avoid, { couple, actor })` (reduced-sensation weighting) and run timers through
`cardSecs(secs, couple)` (shorter for low stamina).

For dominance give = lead, receive = follow; for dirty-talk give = say it, receive = hear it; for toys give = use on
partner, receive = have used on me.

```ts
```

Templating (`fill`): `{a}` / `{b}` names; `{a:they}` `{a:them}` `{a:their}` `{a:theirs}` `{a:themself}` pronouns
(and `{b:...}`); `{b:genitals}` `{b:chest}` etc. pick words by the partner's body and `words`
(tasteful: penis / vulva / clit / breasts|chest; dirty: cock / pussy / clit / tits|chest). Write cards in the
second person to the actor ("Kiss {b}'s neck for 30 seconds") so they read well on the shared screen too.

**Settings plumbing**: the shell merges the couple into every match's settings: `settings.couple` is always a
valid `CoupleSetup` when `engine.init` runs (pass & play: this device's setup; online: the host's setup, with
the guest's own partner entry for seat 1, `limits` = union of both devices' limits, `heat` = the lower of the two
maxima, `apart` from the lobby toggle). Game settings parse it with `parseCouple` and keep it. Game-specific
settings (e.g. rounds, starting heat, ramp) live next to it. Engines filter content with `eligible` at init / per
turn using the seeded rng.

**No hedging in card text.** Cards never say "if it is safe and wanted", "with consent", "check in", "if you both
want" etc. Consent and safety live in the app (safe word, Skip, limits, give/receive, access, body map), so cards are
written as confident invitations. `tests/card-tone.test.ts` enforces it. (Conversation cards may still discuss feeling
safe, or how you like to be asked.)

**Consent features (all games)**: every card has **Skip** (no shame; games may give a light forfeit but never
force); the shell's **safe-word button** is always in the top bar and pauses both phones with a calm check-in
screen; heat never exceeds `couple.heat`; limits are absolute.

## Architecture (inherited from Party Games)

```
src/games/types.ts        THE GAME CONTRACT (read first). GameDef = engine + split views + settings + UI.
src/games/registry.ts     auto-discovers games: src/games/<id>/meta.ts (shelf data, bundled) + index.ts (full game,
                          its own chunk, loaded on demand with loadGame()). Never edit it to add a game.
src/games/rng.ts          seeded RNG + shuffle (keep rng state in your game state).
src/games/util.ts         validation helpers + cleanText / normalizeWord / sameWord for free text.
src/games/<id>/           one folder per game: index.ts (GameDef), engine.ts, ui.ts, cards.ts (content).
src/games/truth-or-dare/  REFERENCE GAME: copy it.
src/couple/               COUPLE KIT (above).
src/party/                party kit: PartyScreen, promptCard, VoteGrid, TextEntry, Countdown, avatar, confetti...
src/shell/                runner, match screen, online room, app (home, game page, local setup).
src/net/                  PeerJS star rooms, voice.
src/ui/                   h(), dialogs, toasts, chat, widgets.
tests/                    Vitest. tests/truth-or-dare.test.ts is the pattern.
```

Online model: host-authoritative; guests send actions, receive `{pub, priv}` (shared view + only their own
secrets). Pass & play: `summary(pub).passTo` drives the curtain; `passTo: null` = shared screen, the UI acts with
`ctx.act(action, seat)` (on one phone both partners are local seats).

Views carry no clock: timed phases put `{ limitMs, counter }` in the public view (Countdown / kit Timer).
Budgets: public view <= 24 KB, private view <= 4 KB, action <= 4 KB.

## Writing a game (checklist)

1. Copy `src/games/truth-or-dare/` to `src/games/<id>/`. Everything lives in that folder (+ `tests/<id>.test.ts`).
2. Engine pure and deterministic (seeded rng in state, `now` not `Date.now()`), `apply` returns null if illegal,
   never mutates, `leave` implemented (the game ends gracefully if a partner disconnects).
3. Views: secrets (secret answers before reveal) only in `privateView`; after the match `publicView` reveals.
   `parseView` validates everything.
4. Content in `cards.ts` as `Card[]` with **stable unique ids**, spread over all 4 heat levels, tagged honestly with
   limits / props / where / body so the filters work. Original writing, warm and playful at low heat, frank and
   explicit (but never degrading) at heat 4. Plenty of `where: 'apart'` alternatives for physical cards.
5. Settings: `defaults`, `parse` (clamp, never throw, keep `couple` via `parseCouple`), `form`, `summary`.
6. UI with the party kit + couple kit, 360 px wide portrait first, big touch targets, the couple palette
   (`var(--accent)` etc.). Show the heat badge on cards. Skip always available.
7. Flags: `minPlayers: 2, maxPlayers: 2, passAndPlay: true`, `hiddenInfo` if there are secret answers, `order`,
   original inline SVG icon (viewBox 0 0 100 100, tasteful: hearts, flames, dice, lips; nothing graphic).
8. Tests: rules, filters respected (limits / props / heat / apart / body never violated over many seeds), illegal
   actions, redaction, parseView/parseAction rejection, full simulated matches via `MatchRunner`, content sanity
   (unique ids, every heat level non-empty for both together and apart, templates only use known tokens).
9. `npx tsc --noEmit`, `npx vitest run`, `npx vite build` pass.

## Polish pass (status)

Goal: AA-studio polish so each game can later ship as its own app, to the level of `../notebook games` (reference,
read only: its PLAN.md "Performance rules" and "Polish pass", docs/art-direction.html, src/shell, battleship and
paper-racing).

- **Step 1 (done 2026-12-25):** review and proposal in `docs/art-direction.html`. It lists the shell fixes to bring over
  (short-landscape layout, "Your turn" banner, `quiet`/`lingerMs`, lobby focus patching, `data-game` theme scope plus
  `renderHero`/`renderResults`, per-game code splitting, game page order, reduced motion), the rule and usability
  problems per game, the families (Just Us core kit in every app; Dare-games kit for the four token games; the other
  four fully distinct), one art direction per game and the polishing order.
- **Step 2 approved 2026-12-25 ("approve all").** Open questions defaulted: the home screen keeps its wine-and-rose
  look as the hub (each game switches to its own look on entry); Secret Yes and Closer are light, the rest dark;
  sounds synthesised with the shared synth unless a game clearly needs a recording (CC0, listed in its CREDITS.md).
- **Shell fixes (done 2026-12-25):**
  - Short landscape (max-height 520px): title bar and player strip share a row; `.pk-screen` becomes a grid with the
    card on the left (scrolls) and the actions on the right.
  - "Your turn!" / "Alex's turn!" banner (1.5 s, cleared on acting) when the turn passes to exactly one seat on this
    device; skipped on `summary.quiet` and in hidden-info pass & play (the curtain says it). Sound, buzz after the
    first tap, tab-title alert when hidden.
  - `summary.lingerMs`: hidden-info pass & play keeps the partner who just locked in on their own view first
    (Know Me, Secret Yes, Scene Maker motives use 1400 ms).
  - Online lobby built once and patched per section (chat keeps focus and text, pickers stay open).
  - `<html data-game>` theme scope (`src/shell/theme.ts`), `renderHero()` on the game page, `renderResults(ctx)`
    in the results dialog. Game page: hero, Play, settings, then rules folded in a `<details>`.
  - Code splitting: each game is `meta.ts` (always loaded) + `index.ts` (own chunk). Startup JS 1,724 kB -> 201 kB.
  - Reduced motion: the global rule in style.css zeroes every CSS animation/transition (including games' injected
    CSS); per-game polish must also gate JS-driven motion with `matchMedia('(prefers-reduced-motion: reduce)')`.
- **Method (2026-12-25, parallel at the user's request):** each game polished by a Claude agent in its own worktree
  (`../cpl-worktrees/pol-<id>`, branch `polish-<id>`) from the brief `agy-logs/_polish.md`; the coordinator reviews
  each in the browser (360x640, 740x360, desktop, one phone to results, online two tabs), sends fixes back, merges.
- **Truth or Dare: done 2026-12-25** ("Velvet Booth"): theme, hero, deck UI, brass tickets with explainer, heat strip,
  "Tonight" results (engine keeps a capped `history`; final view carries `tonight`), synth sounds, `quiet` on card and
  choosing phases. Checked at 360x640, 740x360, desktop; one phone to results; online in two tabs (ticket options
  private). Note: the preview pane's animation clock can stall, so screenshots may catch banners at frame 0.
- **Slow Burn: done 2026-12-25** ("Candle"): candle timer beside the card (portrait: small candle by the card), wax-drop
  willpower, steps fade in, snuff on "I broke!", "Tonight by candlelight" results with `resultsTitle` (win/tie),
  one-phone Skip asks who is stopping (fixes the resister earning their own token). Checked 360x640, 740x360,
  desktop, one phone to results (tie), online two tabs (token options private).
- **Heat Dice: done 2026-12-25** ("Ember Dice"): glowing dice with icon+word faces, tumble then the sentence builds,
  brass wheel, explicit Start step (tokens only before Start; tests), timer ring on the turn plate, "Tonight's tray"
  results. Checked 360x640, 740x360, one phone, online two tabs (token options private).
- **Lovers' Lane: done 2026-12-25** ("Night Walk"): illustrated lantern-lit board (static SVG), hopping lantern pawns,
  board stays visible (portrait strip above the postcard, landscape/desktop column beside it), Start step for timed
  cards (tokens only before Start; tests), "Their pick" as a teal diamond, "Tonight's walk" results with both routes
  along the lane and a race `resultsTitle`. Checked 360x640, 740x360, one phone to results, online two tabs.
- **Dare family done.** The token code is still per game (four copies); a shared Dare-games kit is optional follow-up.
- **Closer: done 2026-12-25** ("Morning Light", light theme): journal pages, one arc-stage label, keepsake journal,
  breathing eye-contact finale, "Your journal tonight" results, `quietEnd` (no fanfare). Fixed saved-card pronouns
  (`savedBy`, tests). Checked 360x640, 740x360, one phone to results, online two tabs.
- **Know Me: done 2026-12-25** ("Quiz Night for Two"): podiums with bulb tallies, flip panels, 1–5 pads, full-width
  answer box, "Locked in ✓" hand-over, podium results + forfeits owed, resultsTitle. Fixed: deck running out skipped the
  end forfeit; answerer saw guess controls during the linger. Checked 360x640, 740x360, one phone to results, online.
- **Scene Maker: done 2026-12-25** ("Director's Cut"): film-strip reels, script-page motives with "Locked in ✓",
  clapperboard slate step starts the timer, director's notes, mid-scene heat dial (prompts re-filtered/redrawn, tests),
  date-night ticket with torn stub, "Credits" results. Checked 360x640, 740x360, one phone scene + date night, online privacy.
- **Secret Yes: done 2026-12-25** ("Sealed Notes", light theme): swipe Yes/Maybe/No with stamps, envelopes of 10 with
  breathers, wax-seal "Locked in ✓", reveal opens only matches ("Both yes" / "Worth talking about") + sealed count, star
  for tonight, stacked results. Fixed: "Your turn!" banner fired mid-answer online (quiet). Checked 360x640, 740x360,
  real drag swipes, one phone to results, online privacy (all-No partner reveals nothing).
- **Polish pass complete:** all 8 games done 2026-12-25.
- **Shell:** `GameDef.quietEnd?` for calm co-op endings.
- **Shell:** `GameDef.resultsTitle?` added; games with `renderResults` default to "Tonight".
- **Then:** Secret Yes, Know Me, Closer, Scene Maker.
- **Step 2 per game:** shell fixes first, then one game at a time in the order in the doc. Claude only
  (not agy). Each game: check start, play and results at 360x640, 740x360 and desktop; pass & play and two-tab online;
  console clean; `tsc`, all tests and build; commit, push, confirm the Pages deploy; then ask before the next game.
