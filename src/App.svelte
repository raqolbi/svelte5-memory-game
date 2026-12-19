<script>
  const emoji = '🍎';

  // $state makes a value reactive: when it changes, the page updates by itself.
  let flipped = $state(false);
</script>

<section class="memory-game">
  <h1>Memory Match</h1>
  <p class="intro">Flip two cards at a time and find every pair.</p>

  <div class="board">
    <!-- The class list always has `card`, and adds `flipped` only when it is true.
         onclick runs when the button is clicked, tapped, or pressed with Enter or Space. -->
    <button
      class={['card', { flipped }]}
      aria-label={flipped ? emoji : 'Face-down card'}
      onclick={() => (flipped = !flipped)}
    >
      <span class="inner">
        <span class="face back" aria-hidden="true"></span>
        <span class="face front" aria-hidden="true">{emoji}</span>
      </span>
    </button>
  </div>
</section>

<!-- Styles in a .svelte file only apply to this file, so `.card` here
     cannot clash with a `.card` anywhere else on the page. -->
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

  .board {
    width: 6rem;
  }

  .card {
    display: block;
    width: 100%;
    aspect-ratio: 1;
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    cursor: pointer;
    perspective: 600px;
    -webkit-tap-highlight-color: transparent;
  }

  .card:focus-visible {
    outline: 3px solid var(--focus);
    outline-offset: 2px;
    border-radius: var(--radius);
  }

  /* The flip: both faces sit on top of each other, and .inner turns half a circle. */
  .inner {
    position: relative;
    display: block;
    width: 100%;
    height: 100%;
    transform-style: preserve-3d;
    transition: transform 0.3s ease;
  }

  .flipped .inner {
    transform: rotateY(180deg);
  }

  .face {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    border-radius: var(--radius);
    backface-visibility: hidden;
    font-size: 3rem;
    line-height: 1;
  }

  .back {
    background:
      radial-gradient(circle at 50% 50%, var(--card-back-dot) 18%, transparent 19%),
      var(--card-back);
    background-size: 50% 50%;
  }

  .card:not(.flipped):hover .back {
    filter: brightness(1.08);
  }

  /* The front starts turned away, so it faces the player once .inner turns. */
  .front {
    background: var(--card-front);
    border: 2px solid var(--border);
    transform: rotateY(180deg);
  }
</style>
