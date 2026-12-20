<script>
  import { prefersReducedMotion } from 'svelte/motion';
  import { scale } from 'svelte/transition';
  import Board from './lib/Board.svelte';
  import { createDeck, LEVELS } from './lib/deck.js';
  import { formatTime } from './lib/format.js';
  import Menu from './lib/Menu.svelte';
  import Stats from './lib/Stats.svelte';

  /** How long two different cards stay face up before turning back, in ms. */
  const MISMATCH_DELAY = 800;

  let level = $state('easy');
  // false shows the menu, true shows the board.
  let playing = $state(false);
  let cards = $state([]);
  let moves = $state(0);
  let seconds = $state(0);

  // $derived is worked out from other state and kept up to date by Svelte.
  const won = $derived(cards.length > 0 && cards.every((card) => card.matched));
  // The game is under way from the first card on, even while a wrong pair is face down again.
  const status = $derived(
    won ? 'won' : moves > 0 || cards.some((card) => card.flipped) ? 'playing' : 'ready',
  );

  // Plain variables: nothing on the page shows them, so they do not need $state.
  let selected = [];
  /** True while two different cards are face up, so a third click is ignored. */
  let locked = false;
  let timeout;

  function start() {
    clearTimeout(timeout);
    cards = createDeck(LEVELS[level].pairs);
    moves = 0;
    seconds = 0;
    selected = [];
    locked = false;
    playing = true;
  }

  function backToMenu() {
    clearTimeout(timeout);
    playing = false;
  }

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
    timeout = setTimeout(() => {
      first.flipped = false;
      second.flipped = false;
      locked = false;
    }, MISMATCH_DELAY);
  }

  // $effect runs after the page updates, and again whenever something it reads changes.
  // Here it starts a one-second timer while a game is being played. The function it
  // returns runs before the next run (or when the component goes away), stopping the timer.
  $effect(() => {
    if (!playing || status !== 'playing') return;
    const id = setInterval(() => (seconds += 1), 1000);
    return () => clearInterval(id);
  });
</script>

<section class="memory-game">
  <h1>Memory Match</h1>

  <!-- {#if} … {:else} shows one of two screens: the game, or the menu. -->
  {#if playing}
    <div class="toolbar">
      <Stats {moves} {seconds} />
      <div class="buttons">
        <button onclick={start}>New game</button>
        <button onclick={backToMenu}>Menu</button>
      </div>
    </div>

    <!-- {#key} rebuilds the board whenever `cards` is a new deck, so the cards
         deal in again instead of quietly changing in place. -->
    {#key cards}
      <Board {cards} cols={LEVELS[level].cols} onflip={flip} />
    {/key}

    {#if won}
      <!-- transition: plays when the element appears and again when it goes away. -->
      <p
        class="won"
        transition:scale={{ start: 0.9, duration: prefersReducedMotion.current ? 0 : 200 }}
      >
        You won! {moves} moves in {formatTime(seconds)}.
      </p>
    {/if}
  {:else}
    <p class="intro">Flip two cards at a time and find every pair.</p>
    <Menu bind:level onstart={start} />
  {/if}
</section>

<!-- Styles in a .svelte file only apply to this file: `h1` here does not
     change headings anywhere else on the page. -->
<style>
  .memory-game {
    --radius: 12px;
    --text: #1f2328;
    --muted: #59636e;
    --surface: #ffffff;
    --border: #d1d9e0;
    --accent: #d93900;
    --accent-text: #ffffff;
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
      --surface: #151b23;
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

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: end;
    justify-content: space-between;
  }

  .buttons {
    display: flex;
    gap: 0.5rem;
  }

  .won {
    margin: 0;
    color: var(--success);
    font-size: 1.25rem;
    font-weight: 600;
  }

  /* :global reaches past this component, so every button inside the game, in any
     component, shares one look. */
  .memory-game :global(button) {
    min-height: 2.75rem;
    padding: 0.5rem 1rem;
    border: 2px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface);
    color: var(--text);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }

  .memory-game :global(button.primary) {
    border-color: var(--accent);
    background: var(--accent);
    color: var(--accent-text);
  }

  .memory-game :global(button:focus-visible) {
    outline: 3px solid var(--focus);
    outline-offset: 2px;
  }

  /* The cards draw their own look; undo the shared button style for them. */
  .memory-game :global(button.card) {
    min-height: 0;
    padding: 0;
    border: 0;
    background: none;
  }
</style>
