import { describe, expect, it } from 'vitest';
import { createDeck, EMOJIS, LEVELS, shuffle } from './deck';

describe('shuffle', () => {
  it('keeps every item and does not change the input', () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffle(input);
    expect([...result].sort()).toEqual(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('createDeck', () => {
  it.each(Object.entries(LEVELS))('%s board: every emoji appears exactly twice', (_, { cols, pairs }) => {
    const deck = createDeck(pairs);
    expect(deck).toHaveLength(cols * cols);

    const counts = new Map<string, number>();
    for (const card of deck) counts.set(card.emoji, (counts.get(card.emoji) ?? 0) + 1);
    expect(counts.size).toBe(pairs);
    expect([...counts.values()].every((n) => n === 2)).toBe(true);
  });

  it('starts face down with unique ids', () => {
    const deck = createDeck(8);
    expect(deck.every((card) => !card.flipped && !card.matched)).toBe(true);
    expect(new Set(deck.map((card) => card.id)).size).toBe(deck.length);
  });

  it('has enough emoji for the biggest board', () => {
    const biggest = Math.max(...Object.values(LEVELS).map((level) => level.pairs));
    expect(new Set(EMOJIS).size).toBeGreaterThanOrEqual(biggest);
  });
});
