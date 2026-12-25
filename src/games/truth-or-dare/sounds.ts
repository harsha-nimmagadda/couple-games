/** Velvet Booth synth sounds: card lift and slap, ticket tear, heat glow, a soft candle-bell chime. */
import { sfx } from '../../shell/sfx';

const ok = () => !sfx.muted && sfx.synth.ready;

export const sounds = {
  /** The top card lifts off the pile (airy swish), flips, and lands with a soft slap on the velvet. */
  draw(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.noise({ dur: 0.16, gain: 0.07, freq: 1800, to: 4200, q: 0.7 });
    s.noise({ dur: 0.03, gain: 0.1, freq: 4200, to: 3000, q: 1.4, at: 0.17 });
    s.noise({ dur: 0.07, gain: 0.2, freq: 900, to: 300, q: 0.9, at: 0.3 });
    s.tone({ freq: 150, to: 80, dur: 0.08, type: 'sine', gain: 0.14, at: 0.3 });
  },
  /** A ticket torn along its perforation: a quick ripple of paper ticks. */
  tear(): void {
    if (!ok()) return;
    const s = sfx.synth;
    for (let i = 0; i < 7; i++) s.noise({ dur: 0.025, gain: 0.08 + (i % 2) * 0.03, freq: 2600 + i * 220, to: 1900, q: 2.2, at: i * 0.028 });
  },
  /** A brass ticket slid across the table to the partner. */
  ticket(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.noise({ dur: 0.18, gain: 0.06, freq: 2400, to: 1200, q: 0.9 });
    s.tone({ freq: 1568, dur: 0.16, type: 'triangle', gain: 0.07, at: 0.12 });
  },
  /** Heat up: a warm rising glow. Heat down: the same, falling. */
  heat(up: boolean): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: up ? 220 : 392, to: up ? 392 : 196, dur: 0.28, type: 'sine', gain: 0.1, attack: 0.04 });
    s.noise({ dur: 0.22, gain: 0.04, freq: up ? 600 : 1400, to: up ? 1400 : 500, q: 0.6 });
  },
  /** Card done: a soft two-note bell. */
  chime(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: 784, dur: 0.5, type: 'sine', gain: 0.1, attack: 0.004 });
    s.tone({ freq: 1175, dur: 0.6, type: 'sine', gain: 0.07, at: 0.09, attack: 0.004 });
    s.tone({ freq: 2350, dur: 0.18, type: 'sine', gain: 0.02, at: 0.09 });
  },
  /** Skip: the card slid back under the pile. */
  slide(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.noise({ dur: 0.22, gain: 0.07, freq: 1600, to: 700, q: 0.8 });
  },
  /** Timer ran out: a low bell. */
  bell(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: 523, dur: 0.9, type: 'sine', gain: 0.12, attack: 0.004 });
    s.tone({ freq: 1046, dur: 0.5, type: 'sine', gain: 0.04, attack: 0.004 });
  },
};
