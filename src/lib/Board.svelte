<!-- The grid of cards. It passes `onflip` straight on to each card. -->
<script>
  import CardView from './Card.svelte';

  let { cards, onflip } = $props();
</script>

<div class="board">
  <ul aria-label="Cards">
    <!-- {#each} repeats the <li> once per card. `(card.id)` is the key: it tells Svelte
         which card is which, so it updates the right one instead of rebuilding them all. -->
    {#each cards as card, index (card.id)}
      <li>
        <CardView {card} {index} {onflip} />
      </li>
    {/each}
  </ul>
</div>

<style>
  /* Makes the board a "container", so the cards can size their emoji from its width. */
  .board {
    container-type: inline-size;
    width: 100%;
  }

  ul {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: clamp(4px, 1.6cqi, 10px);
    margin: 0;
    padding: 0;
    list-style: none;
  }
</style>
