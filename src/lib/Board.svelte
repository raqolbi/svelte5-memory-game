<script lang="ts">
  import { scale } from 'svelte/transition';
  import CardView from './Card.svelte';
  import type { Card } from './deck';
  import { getTexts } from './i18n';

  let { cards, cols, onflip }: { cards: Card[]; cols: number; onflip: (index: number) => void } =
    $props();

  const t = getTexts();
</script>

<div class="board" style:--cols={cols}>
  <ul aria-label={t().board}>
    {#each cards as card, index (card.id)}
      <li in:scale|global={{ start: 0.6, duration: 250, delay: index * 20 }}>
        <CardView {card} {index} {onflip} />
      </li>
    {/each}
  </ul>
</div>

<style>
  .board {
    container-type: inline-size;
    width: 100%;
  }

  ul {
    display: grid;
    grid-template-columns: repeat(var(--cols), 1fr);
    gap: clamp(4px, 1.6cqi, 10px);
    margin: 0;
    padding: 0;
    list-style: none;
  }
</style>
