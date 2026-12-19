<section class="memory-game">
  <h1>Memory Match</h1>
  <p class="intro">Flip two cards at a time and find every pair.</p>
</section>

<style>
  .memory-game {
    --text: #1f2328;
    --muted: #59636e;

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
</style>
