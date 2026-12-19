import type { Level } from './deck';

export type Score = { moves: number; seconds: number };
export type BestScores = Partial<Record<Level, Score>>;

const KEY = 'svelte5-memory-game:best';

function isScore(value: unknown): value is Score {
  if (typeof value !== 'object' || value === null) return false;
  const { moves, seconds } = value as Record<string, unknown>;
  return Number.isInteger(moves) && Number.isInteger(seconds);
}

/** Fewer moves wins; on a tie, the faster time wins. */
export function isBetter(score: Score, best: Score | undefined): boolean {
  if (!best) return true;
  if (score.moves !== best.moves) return score.moves < best.moves;
  return score.seconds < best.seconds;
}

export function loadBest(): BestScores {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    const result: BestScores = {};
    if (isScore(parsed.easy)) result.easy = parsed.easy;
    if (isScore(parsed.hard)) result.hard = parsed.hard;
    return result;
  } catch {
    // No localStorage (private mode, server render) or broken JSON: start fresh.
    return {};
  }
}

/** Saves `score` if it beats the stored one. Returns the updated table and whether it is a new record. */
export function saveBest(level: Level, score: Score): { best: BestScores; isNew: boolean } {
  const best = loadBest();
  if (!isBetter(score, best[level])) return { best, isNew: false };
  best[level] = score;
  try {
    localStorage.setItem(KEY, JSON.stringify(best));
  } catch {
    // Storage full or blocked: keep the record for this visit only.
  }
  return { best, isNew: true };
}
