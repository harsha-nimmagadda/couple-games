/** Slow Burn synth sounds: quiet, warm and short. Built on the shared synth, under the shared mute. */
import { sfx } from '../../shell/sfx';

const ok = () => !sfx.muted && sfx.synth.ready;

export const sounds = {
  /** Match strike: a rasp, then the soft whoomp of the flame catching. */
  strike(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.noise({ dur: 0.09, gain: 0.16, freq: 5200, to: 2600, q: 0.9 });
    s.noise({ dur: 0.32, gain: 0.1, freq: 900, to: 260, q: 0.6, at: 0.07 });
    s.tone({ freq: 140, to: 90, dur: 0.28, type: 'sine', gain: 0.08, at: 0.08, attack: 0.04 });
  },
  /** Snuffing the candle: a short breath and a low puff. */
  snuff(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.noise({ dur: 0.26, gain: 0.14, freq: 1400, to: 380, q: 0.5 });
    s.tone({ freq: 180, to: 70, dur: 0.18, type: 'sine', gain: 0.12, at: 0.04 });
  },
  /** Last ten seconds: a soft wooden tick. */
  tick(): void {
    if (!ok()) return;
    sfx.synth.tone({ freq: 1650, to: 1500, dur: 0.035, type: 'triangle', gain: 0.045, attack: 0.002 });
  },
  /** The candle burned all the way down: a warm two-note bell. */
  held(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: 659, dur: 0.7, type: 'sine', gain: 0.1, attack: 0.01 });
    s.tone({ freq: 988, dur: 0.9, type: 'sine', gain: 0.07, at: 0.16, attack: 0.01 });
    s.tone({ freq: 1318, dur: 0.6, type: 'sine', gain: 0.025, at: 0.16, attack: 0.01 });
  },
  /** A wax drop lands in someone's dish. */
  drop(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: 1180, to: 620, dur: 0.12, type: 'sine', gain: 0.09, attack: 0.003 });
    s.tone({ freq: 420, to: 300, dur: 0.08, type: 'triangle', gain: 0.05, at: 0.05 });
  },
  /** A card slides onto the table. */
  card(): void {
    if (!ok()) return;
    sfx.synth.noise({ dur: 0.14, gain: 0.07, freq: 2600, to: 1300, q: 0.8 });
  },
  /** Massage / countdown step changes: one low, soft note. */
  step(): void {
    if (!ok()) return;
    sfx.synth.tone({ freq: 392, dur: 0.4, type: 'sine', gain: 0.07, attack: 0.03 });
  },
  /** End of the match: three slow rising notes. */
  finale(): void {
    if (!ok()) return;
    const s = sfx.synth;
    [523, 659, 784].forEach((f, i) => s.tone({ freq: f, dur: 0.6, type: 'sine', gain: 0.09, at: i * 0.18, attack: 0.02 }));
  },
};
