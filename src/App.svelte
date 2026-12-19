<script>
  // A plain variable. In the markup below, {emoji} shows its value.
  const emoji = '🍎';
</script>

<section class="memory-game">
  <h1>Memory Match</h1>
  <p class="intro">Flip two cards at a time and find every pair.</p>

  <div class="board">
    <button class="card">
      <span class="face front">{emoji}</span>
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
  }

  .card:focus-visible {
    outline: 3px solid var(--focus);
    outline-offset: 2px;
    border-radius: var(--radius);
  }

  .face {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    border-radius: var(--radius);
    font-size: 3rem;
    line-height: 1;
  }

  .front {
    background: var(--card-front);
    border: 2px solid var(--border);
  }
</style>
