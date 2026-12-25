/** Director's Cut synth sounds: projector whirr and clack, clapperboard snap, typewriter, page flip, ticket tear. */
import { sfx } from '../../shell/sfx';

const ok = () => !sfx.muted && sfx.synth.ready;

export const sounds = {
  /**
   * Reels spinning: a fast run of projector-gate ticks, then one clack per reel as it locks (`n` reels, staggered like
   * the CSS spin).
   */
  spin(n = 1, staggerS = 0.11): void {
    if (!ok()) return;
    const s = sfx.synth;
    const spinS = 0.46;
    const end = spinS + staggerS * (n - 1);
    for (let t = 0, i = 0; t < end; t += 0.034, i++) s.noise({ dur: 0.018, gain: 0.05 + (i % 3 === 0 ? 0.02 : 0), freq: 3200, to: 2400, q: 3, at: t });
    for (let i = 0; i < n; i++) sounds.clack(spinS + i * staggerS);
  },
  /** A reel locking in the gate: a short wooden-metal clack. */
  clack(at = 0): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.noise({ dur: 0.05, gain: 0.26, freq: 1500, to: 700, q: 1.6, at });
    s.tone({ freq: 210, to: 120, dur: 0.06, type: 'triangle', gain: 0.12, at });
  },
  /** The clapperboard snapping shut: a sharp crack with a little body. */
  clap(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.noise({ dur: 0.07, gain: 0.42, freq: 2600, to: 900, q: 0.8 });
    s.noise({ dur: 0.12, gain: 0.12, freq: 600, to: 220, q: 1.2, at: 0.01 });
    s.tone({ freq: 170, to: 90, dur: 0.09, type: 'sine', gain: 0.16 });
  },
  /** A script page typed out: a few uneven keys and the carriage bell. */
  type(): void {
    if (!ok()) return;
    const s = sfx.synth;
    const gaps = [0, 0.07, 0.15, 0.2, 0.29, 0.35, 0.43];
    gaps.forEach((at, i) => s.noise({ dur: 0.03, gain: 0.13 + (i % 2) * 0.04, freq: 2100 + (i % 3) * 300, to: 1300, q: 2.4, at }));
    s.tone({ freq: 2093, dur: 0.35, type: 'sine', gain: 0.05, at: 0.52, attack: 0.002 });
  },
  /** Locked in: a stamp on paper. */
  stamp(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.noise({ dur: 0.08, gain: 0.22, freq: 500, to: 220, q: 0.9 });
    s.tone({ freq: 120, to: 70, dur: 0.1, type: 'sine', gain: 0.16 });
  },
  /** Both pages turned face-up together. */
  flip(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.noise({ dur: 0.18, gain: 0.08, freq: 1400, to: 3600, q: 0.7 });
    s.noise({ dur: 0.06, gain: 0.1, freq: 2600, to: 1500, q: 1.2, at: 0.16 });
  },
  /** A tick on the itinerary: a pen stroke. */
  tick(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.noise({ dur: 0.05, gain: 0.08, freq: 3800, to: 2200, q: 2.5 });
    s.noise({ dur: 0.08, gain: 0.07, freq: 2600, to: 4200, q: 2.5, at: 0.05 });
  },
  /** The stub torn along its perforation. */
  tear(): void {
    if (!ok()) return;
    const s = sfx.synth;
    for (let i = 0; i < 9; i++) s.noise({ dur: 0.026, gain: 0.08 + (i % 2) * 0.04, freq: 2400 + i * 200, to: 1700, q: 2.2, at: i * 0.026 });
  },
  /** Heat up: a warm rising hum. Down: falling. */
  heat(up: boolean): void {
    if (!ok()) return;
    sfx.synth.tone({ freq: up ? 196 : 349, to: up ? 349 : 175, dur: 0.26, type: 'sine', gain: 0.09, attack: 0.04 });
  },
  /** A director's note slipped onto set. */
  note(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.noise({ dur: 0.16, gain: 0.06, freq: 2000, to: 1000, q: 0.9 });
    s.tone({ freq: 659, dur: 0.22, type: 'sine', gain: 0.06, at: 0.1 });
  },
  /** Time is up on the scene: a low studio bell. */
  bell(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: 440, dur: 0.9, type: 'sine', gain: 0.12, attack: 0.004 });
    s.tone({ freq: 880, dur: 0.5, type: 'sine', gain: 0.04, attack: 0.004 });
  },
  /** Roll credits: a soft three-note swell. */
  credits(): void {
    if (!ok()) return;
    const s = sfx.synth;
    [392, 494, 587].forEach((f, i) => s.tone({ freq: f, dur: 1.1 - i * 0.15, type: 'triangle', gain: 0.06, at: i * 0.12, attack: 0.05 }));
  },
};
