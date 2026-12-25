/**
 * Answering in "envelopes": the notes come in bundles of 10 with a short breather between them, so 40 in a row never
 * feels like a form. Pure helpers (UI only; the engine just has one cursor per partner).
 */
export const ENVELOPE_SIZE = 10;

export interface EnvelopePos {
  /** 1-based envelope number. */
  n: number;
  /** How many envelopes in all. */
  count: number;
  /** 1-based position of the note inside its envelope. */
  pos: number;
  /** Notes in this envelope (the last one may be smaller). */
  size: number;
}

/** Where the note at 0-based `index` sits, out of `total` notes. */
export function envelopeAt(index: number, total: number): EnvelopePos {
  const count = Math.max(1, Math.ceil(total / ENVELOPE_SIZE));
  const i = Math.max(0, Math.min(index, Math.max(0, total - 1)));
  const n = Math.floor(i / ENVELOPE_SIZE) + 1;
  const size = n < count ? ENVELOPE_SIZE : total - (count - 1) * ENVELOPE_SIZE;
  return { n, count, pos: (i % ENVELOPE_SIZE) + 1, size: Math.max(1, size) };
}

/**
 * True when `index` (the next note to answer) starts a new envelope after a finished one, so the breather card shows.
 * Never before the first note, and never after the last (the lock-in screen is the last breather).
 */
export function isBreather(index: number, total: number): boolean {
  return index > 0 && index < total && index % ENVELOPE_SIZE === 0;
}
