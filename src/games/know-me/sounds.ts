/** Quiz Night synth sounds: lock-in buzzer, panel flips, the right-answer ding, a cheeky miss "bzzt", spotlight, stinger. */
import { sfx } from '../../shell/sfx';

const ok = () => !sfx.muted && sfx.synth.ready;

export const sounds = {
  /** Tapping a panel or pad: a small switch click. */
  pick(): void {
    if (!ok()) return;
    sfx.synth.tone({ freq: 1320, to: 1180, dur: 0.03, type: 'square', gain: 0.035, attack: 0.002 });
  },
  /** Lock in: the panel slams shut with a short two-tone buzzer. */
  lock(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.noise({ dur: 0.05, gain: 0.16, freq: 700, to: 300, q: 1 });
    s.tone({ freq: 120, to: 70, dur: 0.09, type: 'sine', gain: 0.16, attack: 0.002 });
    s.tone({ freq: 523, dur: 0.12, type: 'square', gain: 0.045, at: 0.06, attack: 0.004 });
    s.tone({ freq: 784, dur: 0.16, type: 'square', gain: 0.045, at: 0.15, attack: 0.004 });
  },
  /** Reveal: two answer panels flip over together (two quick clacks). */
  flip(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.noise({ dur: 0.04, gain: 0.13, freq: 3000, to: 1800, q: 1.2 });
    s.tone({ freq: 380, to: 260, dur: 0.05, type: 'triangle', gain: 0.08, attack: 0.002 });
    s.noise({ dur: 0.04, gain: 0.13, freq: 3300, to: 2000, q: 1.2, at: 0.09 });
    s.tone({ freq: 420, to: 280, dur: 0.05, type: 'triangle', gain: 0.08, at: 0.09, attack: 0.002 });
  },
  /** Right answer: a bright game-show ding-ding. */
  ding(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: 1047, dur: 0.35, type: 'sine', gain: 0.11, attack: 0.003 });
    s.tone({ freq: 2093, dur: 0.25, type: 'sine', gain: 0.03, attack: 0.003 });
    s.tone({ freq: 1319, dur: 0.5, type: 'sine', gain: 0.11, at: 0.13, attack: 0.003 });
    s.tone({ freq: 2637, dur: 0.3, type: 'sine', gain: 0.025, at: 0.13, attack: 0.003 });
  },
  /** Miss: a cheeky low "bzzt". */
  bzzt(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: 140, to: 120, dur: 0.32, type: 'sawtooth', gain: 0.07, attack: 0.005 });
    s.tone({ freq: 147, to: 125, dur: 0.32, type: 'square', gain: 0.04, attack: 0.005 });
  },
  /** A forfeit card lands in the spotlight: a soft thump and a shimmer. */
  spotlight(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: 90, to: 55, dur: 0.22, type: 'sine', gain: 0.16, attack: 0.004 });
    s.noise({ dur: 0.05, gain: 0.08, freq: 900, to: 400, q: 1 });
    [1568, 1976, 2349].forEach((f, i) => s.tone({ freq: f, dur: 0.22, type: 'sine', gain: 0.03, at: 0.12 + i * 0.05, attack: 0.01 }));
  },
  /** End of the show: a short rising stinger. */
  stinger(): void {
    if (!ok()) return;
    const s = sfx.synth;
    [523, 659, 784].forEach((f, i) => s.tone({ freq: f, dur: 0.14, type: 'square', gain: 0.045, at: i * 0.1, attack: 0.004 }));
    s.tone({ freq: 1047, dur: 0.5, type: 'square', gain: 0.05, at: 0.3, attack: 0.004 });
    s.tone({ freq: 1047, dur: 0.5, type: 'sine', gain: 0.07, at: 0.3, attack: 0.004 });
  },
};
