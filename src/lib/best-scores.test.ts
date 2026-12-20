import { beforeEach, describe, expect, it, vi } from 'vitest';
import { isBetter, loadBest, saveBest } from './best-scores';

function fakeStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

describe('isBetter', () => {
  it('prefers fewer moves, then a faster time', () => {
    expect(isBetter({ moves: 10, seconds: 60 }, undefined)).toBe(true);
    expect(isBetter({ moves: 9, seconds: 90 }, { moves: 10, seconds: 30 })).toBe(true);
    expect(isBetter({ moves: 10, seconds: 29 }, { moves: 10, seconds: 30 })).toBe(true);
    expect(isBetter({ moves: 10, seconds: 30 }, { moves: 10, seconds: 30 })).toBe(false);
    expect(isBetter({ moves: 11, seconds: 5 }, { moves: 10, seconds: 30 })).toBe(false);
  });
});

describe('loadBest and saveBest', () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
    vi.stubGlobal('localStorage', fakeStorage());
  });

  it('saves a first score and keeps the better one per level', () => {
    expect(saveBest('easy', { moves: 12, seconds: 40 }).isNew).toBe(true);
    expect(saveBest('easy', { moves: 14, seconds: 20 }).isNew).toBe(false);
    expect(saveBest('hard', { moves: 30, seconds: 120 }).isNew).toBe(true);
    expect(loadBest()).toEqual({
      easy: { moves: 12, seconds: 40 },
      hard: { moves: 30, seconds: 120 },
    });
  });

  it('ignores broken or foreign data', () => {
    localStorage.setItem('svelte5-memory-game:best', '{"easy":{"moves":"lots"}');
    expect(loadBest()).toEqual({});
    localStorage.setItem('svelte5-memory-game:best', '{"easy":{"moves":"lots"}}');
    expect(loadBest()).toEqual({});
  });

  it('works without localStorage', () => {
    vi.stubGlobal('localStorage', undefined);
    expect(loadBest()).toEqual({});
    const first = saveBest('easy', { moves: 8, seconds: 10 });
    expect(first.isNew).toBe(true);
    // Nothing could be saved, but the table from the first call still holds this visit's record.
    expect(saveBest('easy', { moves: 11, seconds: 5 }, first.best).isNew).toBe(false);
  });
});
