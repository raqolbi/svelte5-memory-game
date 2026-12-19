export type Level = 'easy' | 'hard';

export const LEVELS: Record<Level, { cols: number; pairs: number }> = {
  easy: { cols: 4, pairs: 8 },
  hard: { cols: 6, pairs: 18 },
};

export const EMOJIS = [
  '🍎', '🍌', '🍇', '🍉', '🍓', '🍒', '🍑', '🍍', '🥝',
  '🥥', '🥕', '🌽', '🥑', '🍆', '🍄', '🥨', '🧀', '🍩',
];

export type Card = {
  id: number;
  emoji: string;
  flipped: boolean;
  matched: boolean;
};

/** Fisher–Yates shuffle. Returns a new array; `random` can be swapped in tests. */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Picks `pairs` emoji, puts each in twice, and shuffles them into face-down cards. */
export function createDeck(pairs: number, random: () => number = Math.random): Card[] {
  const chosen = shuffle(EMOJIS, random).slice(0, pairs);
  return shuffle([...chosen, ...chosen], random).map((emoji, id) => ({
    id,
    emoji,
    flipped: false,
    matched: false,
  }));
}
