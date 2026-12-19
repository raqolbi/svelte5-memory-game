import { createDeck, LEVELS, type Card, type Level } from './deck';

/** How long two different cards stay face up before turning back, in ms. */
export const MISMATCH_DELAY = 800;

export type Status = 'ready' | 'playing' | 'won';

export class MemoryGame {
  readonly level: Level;
  cards = $state<Card[]>([]);
  moves = $state(0);
  seconds = $state(0);
  /** True while two different cards are face up, so a third click is ignored. */
  locked = $state(false);

  won = $derived(this.cards.length > 0 && this.cards.every((card) => card.matched));
  status: Status = $derived(
    this.won ? 'won' : this.cards.some((card) => card.flipped) ? 'playing' : 'ready',
  );

  #selected: Card[] = [];
  #timeout: ReturnType<typeof setTimeout> | undefined;

  constructor(level: Level, random: () => number = Math.random) {
    this.level = level;
    this.cards = createDeck(LEVELS[level].pairs, random);
  }

  flip(index: number) {
    const card = this.cards[index];
    if (!card || this.locked || card.flipped || card.matched) return;

    card.flipped = true;
    this.#selected.push(card);
    if (this.#selected.length < 2) return;

    const [first, second] = this.#selected;
    this.#selected = [];
    this.moves += 1;

    if (first.emoji === second.emoji) {
      first.matched = true;
      second.matched = true;
      return;
    }

    this.locked = true;
    this.#timeout = setTimeout(() => {
      first.flipped = false;
      second.flipped = false;
      this.locked = false;
    }, MISMATCH_DELAY);
  }

  /** Called once a second by the timer while the game is being played. */
  tick() {
    if (this.status === 'playing') this.seconds += 1;
  }

  /** Stops the pending flip-back so nothing runs after the game is thrown away. */
  destroy() {
    clearTimeout(this.#timeout);
  }
}
