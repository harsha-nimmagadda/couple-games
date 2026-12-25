/** Lovers' Lane "Night Walk" sounds: soft footsteps, lantern chimes, a door, a paper ticket. Synthesised, no files. */
import { sfx } from '../../shell/sfx';

const ok = () => !sfx.muted && sfx.synth.ready;

export const sounds = {
  /** One soft footstep on cobbles (each hop). Alternates pitch a little so a walk does not drone. */
  step(i = 0): void {
    if (!ok()) return;
    const s = sfx.synth;
    const f = i % 2 === 0 ? 1 : 0.86;
    s.noise({ dur: 0.06, gain: 0.11, freq: 520 * f, to: 260 * f, q: 1.1 });
    s.tone({ freq: 150 * f, to: 90 * f, dur: 0.06, type: 'sine', gain: 0.09 });
  },
  /** Shaking the die in a cupped hand. */
  rattle(): void {
    if (!ok()) return;
    const s = sfx.synth;
    for (let i = 0; i < 5; i++) s.noise({ dur: 0.03, gain: 0.08, freq: 2400 + (i % 3) * 400, to: 1600, q: 2.2, at: i * 0.045 });
  },
  /** A postcard slides onto the table, then a small lantern chime. */
  postcard(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.noise({ dur: 0.12, gain: 0.08, freq: 3000, to: 1400, q: 0.7 });
    s.tone({ freq: 1568, dur: 0.5, type: 'sine', gain: 0.06, at: 0.08 });
    s.tone({ freq: 2093, dur: 0.4, type: 'sine', gain: 0.035, at: 0.12 });
  },
  /** Glowing alley: a rising shimmer. */
  alley(): void {
    if (!ok()) return;
    const s = sfx.synth;
    [784, 988, 1175, 1568].forEach((f, i) => s.tone({ freq: f, dur: 0.16, type: 'sine', gain: 0.07, at: i * 0.055 }));
  },
  /** Steps down: three falling taps. */
  stepsDown(): void {
    if (!ok()) return;
    const s = sfx.synth;
    [440, 370, 294].forEach((f, i) => {
      s.tone({ freq: f, to: f * 0.8, dur: 0.09, type: 'triangle', gain: 0.1, at: i * 0.11 });
      s.noise({ dur: 0.04, gain: 0.05, freq: 600, to: 300, q: 1, at: i * 0.11 });
    });
  },
  /** Swap: two notes crossing over. */
  swap(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: 523, to: 784, dur: 0.22, type: 'sine', gain: 0.08 });
    s.tone({ freq: 784, to: 523, dur: 0.22, type: 'sine', gain: 0.08 });
  },
  /** Bumping into each other on the same square. */
  bump(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: 660, dur: 0.12, type: 'triangle', gain: 0.09 });
    s.tone({ freq: 880, dur: 0.18, type: 'triangle', gain: 0.08, at: 0.08 });
  },
  /** Tearing a Partner's choice ticket stub. */
  ticket(): void {
    if (!ok()) return;
    const s = sfx.synth;
    for (let i = 0; i < 6; i++) s.noise({ dur: 0.025, gain: 0.09, freq: 4200 - i * 300, to: 2400, q: 1.6, at: i * 0.022 });
  },
  /** Striking a match: the timer starts. */
  strike(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.noise({ dur: 0.09, gain: 0.16, freq: 3600, to: 1800, q: 0.9 });
    s.noise({ dur: 0.3, gain: 0.05, freq: 900, to: 500, q: 0.6, at: 0.07 });
  },
  /** Timer done: a soft bell. */
  bell(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: 1047, dur: 0.9, type: 'sine', gain: 0.09 });
    s.tone({ freq: 2093, dur: 0.6, type: 'sine', gain: 0.03 });
  },
  /** Reaching Bed: a door knock, then the window lights with a warm chord. */
  door(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: 190, to: 110, dur: 0.08, type: 'triangle', gain: 0.18 });
    s.tone({ freq: 190, to: 110, dur: 0.08, type: 'triangle', gain: 0.16, at: 0.16 });
    [523, 659, 784, 1047].forEach((f, i) => s.tone({ freq: f, dur: 0.7, type: 'sine', gain: 0.06, at: 0.42 + i * 0.07 }));
  },
};
