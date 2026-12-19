<script lang="ts">
  import type { BestScores } from './best-scores';
  import type { Level } from './deck';
  import { formatTime } from './format';
  import { getTexts } from './i18n';

  let {
    level = $bindable('easy'),
    best,
    onstart,
  }: { level?: Level; best: BestScores; onstart: () => void } = $props();

  const t = getTexts();
  const levels: Level[] = ['easy', 'hard'];
</script>

<form
  class="menu"
  onsubmit={(event) => {
    event.preventDefault();
    onstart();
  }}
>
  <fieldset>
    <legend>{t().chooseLevel}</legend>
    {#each levels as option (option)}
      {const score = $derived(best[option])}
      <label class={{ selected: level === option }}>
        <input type="radio" name="level" value={option} bind:group={level} />
        <span class="name">{t()[option]}</span>
        <span class="best">
          {t().best}: {score ? `${score.moves} · ${formatTime(score.seconds)}` : t().noBest}
        </span>
      </label>
    {/each}
  </fieldset>
  <button type="submit" class="primary">{t().play}</button>
</form>

<style>
  .menu {
    display: grid;
    gap: 1rem;
  }

  fieldset {
    display: grid;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    border: 0;
  }

  legend {
    margin-bottom: 0.5rem;
    font-weight: 600;
  }

  label {
    display: grid;
    grid-template-columns: auto 1fr;
    column-gap: 0.75rem;
    align-items: center;
    padding: 0.75rem 1rem;
    border: 2px solid var(--border);
    border-radius: var(--radius);
    cursor: pointer;
  }

  label.selected {
    border-color: var(--accent);
  }

  label:has(input:focus-visible) {
    outline: 3px solid var(--focus);
    outline-offset: 2px;
  }

  input {
    grid-row: span 2;
    accent-color: var(--accent);
  }

  .best {
    font-size: 0.85rem;
    color: var(--muted);
  }
</style>
