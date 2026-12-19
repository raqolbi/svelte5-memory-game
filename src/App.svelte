<script lang="ts">
  import { loadBest, saveBest, type BestScores } from './lib/best-scores';
  import Board from './lib/Board.svelte';
  import { LEVELS, type Level } from './lib/deck';
  import { MemoryGame } from './lib/game.svelte';
  import { setTexts, TEXTS, type Lang } from './lib/i18n';
  import Menu from './lib/Menu.svelte';
  import Modal from './lib/Modal.svelte';
  import Stats from './lib/Stats.svelte';

  let { lang = 'en' }: { lang?: Lang } = $props();

  const t = $derived(TEXTS[lang]);
  setTexts(() => t);

  let level = $state<Level>('easy');
  let game = $state.raw<MemoryGame | null>(null);
  let best = $state<BestScores>(loadBest());
  let newRecord = $state(false);

  function start() {
    game?.destroy();
    game = new MemoryGame(level);
    newRecord = false;
  }

  function backToMenu() {
    game?.destroy();
    game = null;
  }

  function flip(index: number) {
    if (!game) return;
    game.flip(index);
    if (game.won) {
      const result = saveBest(game.level, { moves: game.moves, seconds: game.seconds });
      best = result.best;
      newRecord = result.isNew;
    }
  }

  // The clock runs only while a game is being played.
  $effect(() => {
    const current = game;
    if (current?.status !== 'playing') return;
    const id = setInterval(() => current.tick(), 1000);
    return () => clearInterval(id);
  });

  // Clear a pending flip-back if the whole game is removed from the page.
  $effect(() => () => game?.destroy());
</script>

<svelte:window
  onkeydown={(event) => {
    if (event.key === 'Escape' && game) backToMenu();
  }}
/>

<section class="memory-game" lang={lang}>
  <h1>{t.title}</h1>

  {#if game}
    <div class="toolbar">
      <Stats moves={game.moves} seconds={game.seconds} best={best[game.level]} />
      <div class="buttons">
        <button onclick={start}>{t.restart}</button>
        <button onclick={backToMenu}>{t.menu}</button>
      </div>
    </div>

    <div class="play-area">
      {#key game}
        <Board cards={game.cards} cols={LEVELS[game.level].cols} onflip={flip} />
      {/key}

      {#if game.won}
        <Modal title={t.won}>
          <p>{t.wonSummary(game.moves, game.seconds)}</p>
          {#if newRecord}
            <p class="record">{t.newRecord}</p>
          {/if}

          {#snippet actions()}
            <button class="primary" onclick={start} {@attach (node) => node.focus()}>
              {t.playAgain}
            </button>
            <button onclick={backToMenu}>{t.menu}</button>
          {/snippet}
        </Modal>
      {/if}
    </div>
  {:else}
    <p class="intro">{t.intro}</p>
    <Menu bind:level {best} onstart={start} />
  {/if}
</section>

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
    --backdrop: rgb(255 255 255 / 0.6);

    display: grid;
    gap: 1rem;
    width: 100%;
    max-width: 34rem;
    margin-inline: auto;
    color: var(--text);
    font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  }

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
      --backdrop: rgb(0 0 0 / 0.5);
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

  .play-area {
    position: relative;
  }

  .record {
    color: var(--success);
    font-weight: 600;
  }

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
