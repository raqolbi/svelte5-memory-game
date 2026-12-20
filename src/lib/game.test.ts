import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryGame, MISMATCH_DELAY } from './game.svelte';

/** Index pairs on the board: matching pairs and one non-matching pair. */
function pairsOf(game: MemoryGame) {
  const byEmoji = new Map<string, number[]>();
  game.cards.forEach((card, index) => {
    byEmoji.set(card.emoji, [...(byEmoji.get(card.emoji) ?? []), index]);
  });
  const matching = [...byEmoji.values()];
  const mismatch = [matching[0][0], matching[1][0]];
  return { matching, mismatch };
}

describe('MemoryGame', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('starts ready, with no moves', () => {
    const game = new MemoryGame('easy');
    expect(game.cards).toHaveLength(16);
    expect(game.status).toBe('ready');
    expect(game.moves).toBe(0);
  });

  it('keeps a matching pair face up and counts one move', () => {
    const game = new MemoryGame('easy');
    const [[a, b]] = pairsOf(game).matching;

    game.flip(a);
    expect(game.status).toBe('playing');
    expect(game.moves).toBe(0);

    game.flip(b);
    expect(game.moves).toBe(1);
    expect(game.cards[a].matched).toBe(true);
    expect(game.cards[b].matched).toBe(true);
    expect(game.locked).toBe(false);
  });

  it('turns a different pair back over after the delay, and blocks clicks meanwhile', () => {
    const game = new MemoryGame('easy');
    const { mismatch, matching } = pairsOf(game);
    const [a, b] = mismatch;

    game.flip(a);
    game.flip(b);
    expect(game.moves).toBe(1);
    expect(game.locked).toBe(true);

    const other = matching[2][0];
    game.flip(other);
    expect(game.cards[other].flipped).toBe(false);

    vi.advanceTimersByTime(MISMATCH_DELAY);
    expect(game.cards[a].flipped).toBe(false);
    expect(game.cards[b].flipped).toBe(false);
    expect(game.locked).toBe(false);
  });

  it('ignores a second click on the same card', () => {
    const game = new MemoryGame('easy');
    const [[a]] = pairsOf(game).matching;
    game.flip(a);
    game.flip(a);
    expect(game.moves).toBe(0);
    expect(game.cards[a].flipped).toBe(true);
  });

  it('is won when every pair is found, with one move per pair', () => {
    const game = new MemoryGame('easy');
    for (const [a, b] of pairsOf(game).matching) {
      expect(game.won).toBe(false);
      game.flip(a);
      game.flip(b);
    }
    expect(game.won).toBe(true);
    expect(game.status).toBe('won');
    expect(game.moves).toBe(8);
  });

  it('only counts time while playing', () => {
    const game = new MemoryGame('easy');
    game.tick();
    expect(game.seconds).toBe(0);

    const { matching } = pairsOf(game);
    game.flip(matching[0][0]);
    game.tick();
    game.tick();
    expect(game.seconds).toBe(2);

    game.flip(matching[0][1]);
    for (const [a, b] of matching.slice(1)) {
      game.flip(a);
      game.flip(b);
    }
    game.tick();
    expect(game.seconds).toBe(2);
  });

  it('keeps the clock running after a wrong pair turns back', () => {
    const game = new MemoryGame('easy');
    const [a, b] = pairsOf(game).mismatch;
    game.flip(a);
    game.flip(b);
    vi.advanceTimersByTime(MISMATCH_DELAY);
    expect(game.cards.some((card) => card.flipped)).toBe(false);
    expect(game.status).toBe('playing');
    game.tick();
    expect(game.seconds).toBe(1);
  });

  it('cancels a pending flip-back when destroyed', () => {
    const game = new MemoryGame('easy');
    const [a, b] = pairsOf(game).mismatch;
    game.flip(a);
    game.flip(b);
    game.destroy();
    vi.advanceTimersByTime(MISMATCH_DELAY);
    expect(game.cards[a].flipped).toBe(true);
  });
});
