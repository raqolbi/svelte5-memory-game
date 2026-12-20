<script>
  import Board from './lib/Board.svelte';
  import { createDeck } from './lib/deck.js';
  import { formatTime } from './lib/format.js';
  import Stats from './lib/Stats.svelte';

  // 8 pairs = 16 cards. $state also notices changes deep inside the array,
  // so `card.flipped = true` is enough to update that one card on the page.
  let cards = $state(createDeck(8));
  let moves = $state(0);
  let seconds = $state(0);

  // $derived is worked out from other state and kept up to date by Svelte.
  // Nobody sets `won` by hand, so it can never disagree with the cards.
  const won = $derived(cards.every((card) => card.matched));
  // The game is under way from the first card on, even while a wrong pair is face down again.
  const status = $derived(
    won ? 'won' : moves > 0 || cards.some((card) => card.flipped) ? 'playing' : 'ready',
  );

  // $effect runs after the page updates, and again whenever something it reads changes.
  // Here it starts a one-second timer while the game is being played. The function it
  // returns runs before the next run (or when the component goes away), stopping the timer.
  $effect(() => {
    if (status !== 'playing') return;
    const id = setInterval(() => (seconds += 1), 1000);
    return () => clearInterval(id);
  });

  /** How long two different cards stay face up before turning back, in ms. */
  const MISMATCH_DELAY = 800;

  // Plain variables: nothing on the page shows them, so they do not need $state.
  let selected = [];
  /** True while two different cards are face up, so a third click is ignored. */
  let locked = false;

  function flip(index) {
    const card = cards[index];
    // Clicks that should do nothing: waiting for a wrong pair to turn back,
    // a card that is already face up, or one that is already matched.
    if (locked || card.flipped || card.matched) return;

    card.flipped = true;
    selected.push(card);
    if (selected.length < 2) return;

    // Two cards are face up: that is one move.
    const [first, second] = selected;
    selected = [];
    moves += 1;

    if (first.emoji === second.emoji) {
      first.matched = true;
      second.matched = true;
      return;
    }

    // Not a pair: leave them visible for a moment so the player can remember them.
    locked = true;
    setTimeout(() => {
      first.flipped = false;
      second.flipped = false;
      locked = false;
    }, MISMATCH_DELAY);
  }
</script>

<section class="memory-game">
  <h1>Memory Match</h1>
  <p class="intro">Flip two cards at a time and find every pair.</p>
  <Stats {moves} {seconds} />

  <Board {cards} onflip={flip} />

  <!-- {#if} shows its content only while the condition is true. -->
  {#if won}
    <p class="won">You won! {moves} moves in {formatTime(seconds)}.</p>
  {/if}
</section>

<!-- Styles in a .svelte file only apply to this file: `h1` here does not
     change headings anywhere else on the page. -->
<style>
  .memory-game {
    --radius: 12px;
    --text: #1f2328;
    --muted: #59636e;
    --border: #d1d9e0;
    --focus: #0969da;
    --card-back: #ff3e00;
    --card-back-dot: rgb(255 255 255 / 0.18);
    --card-front: #ffffff;
    --matched: #dafbe1;
    --matched-border: #4ac26b;
    --success: #1a7f37;

    display: grid;
    gap: 1rem;
    width: 100%;
    max-width: 34rem;
    margin-inline: auto;
    color: var(--text);
    font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  }

  /* Dark colours for people whose device is set to dark mode. */
  @media (prefers-color-scheme: dark) {
    .memory-game {
      --text: #e6edf3;
      --muted: #9198a1;
      --border: #3d444d;
      --focus: #4493f8;
      --card-back: #d93900;
      --card-front: #212830;
      --matched: #12361f;
      --matched-border: #2f9e5b;
      --success: #4ac26b;
    }
  }

  h1 {
    margin: 0;
    font-size: 1.5rem;
  }

  .intro {
    margin: 0;
    color: var(--muted);
  }

  .won {
    margin: 0;
    color: var(--success);
    font-size: 1.25rem;
    font-weight: 600;
  }
</style>
