/** Secret Yes synth sounds: paper, wax and a soft bell. Quiet and short. Built on the shared synth, under the shared mute. */
import { sfx } from '../../shell/sfx';
import type { Choice } from './engine';

const ok = () => !sfx.muted && sfx.synth.ready;

export const sounds = {
  /** A new note slides out of the envelope: a short paper hiss. */
  note(): void {
    if (!ok()) return;
    sfx.synth.noise({ dur: 0.12, gain: 0.06, freq: 3000, to: 1700, q: 0.7 });
  },
  /** A note is sorted onto a pile: a paper swish, then a small tone (up for Yes, level for Maybe, down for No). */
  sort(choice: Choice): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.noise({ dur: 0.16, gain: 0.08, freq: choice === 'no' ? 1500 : 2400, to: choice === 'no' ? 700 : 1200, q: 0.6 });
    if (choice === 'yes') {
      s.tone({ freq: 587, to: 784, dur: 0.16, type: 'sine', gain: 0.09, at: 0.05, attack: 0.01 });
    } else if (choice === 'maybe') {
      s.tone({ freq: 523, dur: 0.14, type: 'sine', gain: 0.07, at: 0.05, attack: 0.01 });
    } else {
      s.tone({ freq: 392, to: 330, dur: 0.14, type: 'sine', gain: 0.06, at: 0.05, attack: 0.01 });
    }
  },
  /** Wax press: a soft low thump and a tiny tack as the seal sets. */
  seal(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: 160, to: 80, dur: 0.16, type: 'sine', gain: 0.16, attack: 0.004 });
    s.noise({ dur: 0.05, gain: 0.07, freq: 900, to: 500, q: 1.2 });
    s.tone({ freq: 1250, to: 1100, dur: 0.035, type: 'triangle', gain: 0.04, at: 0.12, attack: 0.002 });
  },
  /** An envelope opens: a crack of the seal and a rustle of paper. */
  rustle(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.noise({ dur: 0.03, gain: 0.07, freq: 2200, to: 1600, q: 2 });
    for (let i = 0; i < 4; i++) s.noise({ dur: 0.06, gain: 0.05 + (i % 2) * 0.015, freq: 2800 - i * 250, to: 1500, q: 0.8, at: 0.05 + i * 0.05 });
  },
  /** The reveal begins: a soft two-note bell. */
  chime(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: 784, dur: 0.7, type: 'sine', gain: 0.08, attack: 0.01 });
    s.tone({ freq: 1175, dur: 0.8, type: 'sine', gain: 0.05, at: 0.14, attack: 0.01 });
  },
  /** Starring a note for tonight (or taking the star away). */
  star(on: boolean): void {
    if (!ok()) return;
    const s = sfx.synth;
    if (on) {
      s.tone({ freq: 1320, dur: 0.09, type: 'triangle', gain: 0.06, attack: 0.003 });
      s.tone({ freq: 1760, dur: 0.12, type: 'sine', gain: 0.05, at: 0.06, attack: 0.003 });
    } else {
      s.tone({ freq: 990, to: 880, dur: 0.08, type: 'triangle', gain: 0.045, attack: 0.003 });
    }
  },
  /** Back to the previous note. */
  back(): void {
    if (!ok()) return;
    sfx.synth.noise({ dur: 0.08, gain: 0.05, freq: 1800, to: 2600, q: 0.8 });
  },
};
