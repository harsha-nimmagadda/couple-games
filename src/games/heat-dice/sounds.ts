/** Ember Dice synth sounds: resin dice clacks, the brass wheel's pegs and clunk, the timer's ignition. */
import { sfx } from '../../shell/sfx';

const ok = () => !sfx.muted && sfx.synth.ready;

/** One resin die hitting the table. */
function clackAt(at: number, gain: number, pitch: number): void {
  const s = sfx.synth;
  s.tone({ freq: 1900 * pitch, to: 1500 * pitch, dur: 0.04, type: 'triangle', gain: 0.13 * gain, at, attack: 0.002 });
  s.tone({ freq: 620 * pitch, to: 380 * pitch, dur: 0.06, type: 'triangle', gain: 0.1 * gain, at, attack: 0.002 });
  s.noise({ dur: 0.03, gain: 0.08 * gain, freq: 3200 * pitch, to: 2000, q: 1.6, at });
}

export const sounds = {
  /** Three dice tumbling: a rattle, bounces that settle. */
  tumble(): void {
    if (!ok()) return;
    const hits: [number, number, number][] = [
      [0, 0.7, 1.08],
      [0.07, 0.6, 0.94],
      [0.16, 0.9, 1.02],
      [0.31, 1, 0.9],
      [0.38, 0.8, 1.12],
      [0.5, 0.75, 0.98],
      [0.63, 0.55, 1.05],
      [0.74, 0.4, 0.92],
      [0.82, 0.28, 1.1],
    ];
    for (const [at, g, p] of hits) clackAt(at, g, p);
  },
  /** A short clack (dice swapped by a Partner's choice token). */
  clack(): void {
    if (!ok()) return;
    clackAt(0, 0.9, 1);
    clackAt(0.09, 0.5, 1.1);
  },
  /** The sentence lights up: a warm two-note glow. */
  glow(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: 392, dur: 0.38, type: 'sine', gain: 0.09, attack: 0.03 });
    s.tone({ freq: 587, dur: 0.42, type: 'sine', gain: 0.07, at: 0.08, attack: 0.03 });
    s.noise({ dur: 0.3, gain: 0.03, freq: 900, to: 2400, q: 0.7 });
  },
  /** Wheel peg passing the brass flapper. */
  peg(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: 2600, to: 2100, dur: 0.018, type: 'square', gain: 0.035, attack: 0.001 });
    s.noise({ dur: 0.015, gain: 0.04, freq: 4200, q: 3 });
  },
  /** The wheel stops: a heavy brass clunk. */
  clunk(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: 180, to: 90, dur: 0.16, type: 'triangle', gain: 0.24, attack: 0.002 });
    s.tone({ freq: 760, to: 520, dur: 0.09, type: 'triangle', gain: 0.08, attack: 0.002 });
    s.noise({ dur: 0.06, gain: 0.1, freq: 1400, to: 600, q: 1.4 });
  },
  /** Start: the coals catch (a breathy whoosh with a low swell). */
  ignite(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.noise({ dur: 0.45, gain: 0.14, freq: 500, to: 2600, q: 0.6 });
    s.tone({ freq: 110, to: 165, dur: 0.4, type: 'sine', gain: 0.14, attack: 0.04 });
  },
  /** Time is up: a soft brass bell. */
  bell(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: 880, dur: 0.9, type: 'sine', gain: 0.12, attack: 0.004 });
    s.tone({ freq: 1320, dur: 0.6, type: 'sine', gain: 0.05, attack: 0.004 });
    s.tone({ freq: 2210, dur: 0.3, type: 'sine', gain: 0.03, attack: 0.004 });
  },
  /** Done: a warm rising chord. */
  done(): void {
    if (!ok()) return;
    const s = sfx.synth;
    [330, 415, 494].forEach((f, i) => s.tone({ freq: f, dur: 0.32, type: 'triangle', gain: 0.1, at: i * 0.06 }));
  },
  /** Spending a token: a paper ticket torn. */
  ticket(): void {
    if (!ok()) return;
    const s = sfx.synth;
    for (let i = 0; i < 5; i++) s.noise({ dur: 0.03, gain: 0.08, freq: 2400 + i * 280, to: 1700, q: 1.2, at: i * 0.028 });
  },
  /** Skip: a soft cooling hiss. */
  hiss(): void {
    if (!ok()) return;
    sfx.synth.noise({ dur: 0.35, gain: 0.07, freq: 4200, to: 1800, q: 0.5 });
  },
};
