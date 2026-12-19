// The cards and boards. Plain JavaScript: no Svelte here.

// A board is always square: `cols` × `cols` cards, which is `pairs` × 2.
export const LEVELS = {
  easy: { cols: 4, pairs: 8 },
  hard: { cols: 6, pairs: 18 },
};

// Emoji look the same in every language, so the game needs no word lists.
// There must be at least as many as the biggest board has pairs (18).
export const EMOJIS = [
  '🍎', '🍌', '🍇', '🍉', '🍓', '🍒', '🍑', '🍍', '🥝',
  '🥥', '🥕', '🌽', '🥑', '🍆', '🍄', '🥨', '🧀', '🍩',
];

/**
 * Fisher–Yates shuffle: walk from the end, swapping each item with a random earlier one.
 * Every order is equally likely. Returns a new array and leaves `items` alone.
 * `random` is a parameter so a test can pass a predictable one later.
 */
export function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Picks `pairs` emoji, puts each in twice, and shuffles them into face-down cards. */
export function createDeck(pairs, random = Math.random) {
  const chosen = shuffle(EMOJIS, random).slice(0, pairs);
  return shuffle([...chosen, ...chosen], random).map((emoji, id) => ({
    id,
    emoji,
    flipped: false,
    matched: false,
  }));
}
