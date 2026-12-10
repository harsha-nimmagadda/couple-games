import { describe, expect, it } from 'vitest';

/**
 * Card text never hedges on consent or safety ("if it is safe and wanted", "with clear consent", "check in"...).
 * Consent lives in the app itself: the safe word, Skip on every card, limits, give/receive, the body map.
 * Conversation cards may still talk about feeling safe or how you like to be asked; those are allow-listed below.
 */
const mods = import.meta.glob('../src/games/*/{cards,dice,wheel,desires,questions,forfeits,decks,reels,datenight}.ts', { eager: true, query: '?raw', import: 'default' });

const HEDGES = [
  /\bif (it'?s |it is )?(safe|wanted|welcome|comfortable)\b/i,
  /\bif (it is )?safe and wanted\b/i,
  /\bonly if (you|they|both|\{b\}|it)\b/i,
  /\bif you both want\b/i,
  /\bwith (clear |enthusiastic |explicit |gentle |lots of )?(consent|check-?ins?)\b/i,
  /\bcheck(ing)? in (with|before|after|each|every)\b/i,
  /\bconsensual(ly)?\b/i,
  /\bwhere \{b\} welcomes it\b/i,
  /\bask first\b/i,
];

describe('card tone', () => {
  it('no consent or safety hedges in card text', () => {
    const hits: string[] = [];
    for (const [file, raw] of Object.entries(mods)) {
      (raw as string).split('\n').forEach((line, i) => {
        for (const re of HEDGES) if (re.test(line)) hits.push(`${file.split('/games/')[1]}:${i + 1}: ${line.trim().slice(0, 120)}`);
      });
    }
    expect(hits).toEqual([]);
  });
});
