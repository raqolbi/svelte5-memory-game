<!-- How one card looks. For now it only shows the card; the button around it,
     and what a click does, still live in App.svelte. -->
<script>
  // $props() receives what the parent passes in: <Card {card} />.
  let { card } = $props();
</script>

<span class={['card', { flipped: card.flipped, matched: card.matched }]}>
  <span class="inner">
    <span class="face back" aria-hidden="true"></span>
    <span class="face front" aria-hidden="true">{card.emoji}</span>
  </span>
</span>

<style>
  .card {
    display: block;
    width: 100%;
    aspect-ratio: 1;
    perspective: 600px;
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
    /* cqi = 1% of the board's width, so the emoji grows and shrinks with the board. */
    font-size: calc(42cqi / 4);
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

  .matched .front {
    background: var(--matched);
    border-color: var(--matched-border);
  }
</style>
