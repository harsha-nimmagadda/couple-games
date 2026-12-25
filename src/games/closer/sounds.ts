/** Closer synth sounds: soft paper and quiet bells. Built on the shared synth, under the shared mute. */
import { sfx } from '../../shell/sfx';

const ok = () => !sfx.muted && sfx.synth.ready;

export const sounds = {
  /** A page turns: a soft papery sweep with a faint settle at the end. */
  page(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.noise({ dur: 0.26, gain: 0.07, freq: 2400, to: 900, q: 0.6 });
    s.noise({ dur: 0.08, gain: 0.05, freq: 1300, to: 800, q: 0.9, at: 0.2 });
  },
  /** Keeping a page: two warm notes as the ribbon drops in. */
  keep(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: 587, dur: 0.45, type: 'sine', gain: 0.08, attack: 0.01 });
    s.tone({ freq: 880, dur: 0.6, type: 'sine', gain: 0.06, at: 0.12, attack: 0.01 });
  },
  /** Un-keeping: one low, soft note. */
  unkeep(): void {
    if (!ok()) return;
    sfx.synth.tone({ freq: 440, to: 392, dur: 0.3, type: 'sine', gain: 0.06, attack: 0.01 });
  },
  /** Skipping: a breathy whisper of paper, shorter than a turn. */
  skip(): void {
    if (!ok()) return;
    sfx.synth.noise({ dur: 0.16, gain: 0.05, freq: 3000, to: 1600, q: 0.5 });
  },
  /** The light dims for the finale: a slow low swell. */
  dim(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: 196, dur: 1.6, type: 'sine', gain: 0.07, attack: 0.5 });
    s.tone({ freq: 294, dur: 1.4, type: 'sine', gain: 0.035, at: 0.3, attack: 0.5 });
  },
  /** A timed moment or the finale is over: a small, clear bell. */
  bell(): void {
    if (!ok()) return;
    const s = sfx.synth;
    s.tone({ freq: 784, dur: 1.1, type: 'sine', gain: 0.08, attack: 0.005 });
    s.tone({ freq: 1568, dur: 0.7, type: 'sine', gain: 0.02, attack: 0.005 });
  },
};
