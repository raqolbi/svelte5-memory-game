<!-- One card on the board. It only shows the card and reports clicks;
     the rules about what a click does live in game.svelte.js. -->
<script>
  import { getTexts } from './i18n.js';

  // `onflip` is a function from the parent. Calling it is how a child tells its parent
  // that something happened: <Card {card} {index} {onflip} />.
  let { card, index, onflip } = $props();

  const t = getTexts();

  // What a screen reader says for this card. It never gives away a face-down card.
  const label = $derived(
    card.matched
      ? t().cardMatched(index + 1, card.emoji)
      : card.flipped
        ? t().cardShown(index + 1, card.emoji)
        : t().cardHidden(index + 1),
  );
</script>

<!-- A real <button>, so it works with a mouse, a finger and the keyboard (Tab, Enter, Space). -->
<button
  class={['card', { flipped: card.flipped, matched: card.matched }]}
  aria-label={label}
  aria-disabled={card.matched}
  onclick={() => onflip(index)}
>
  <span class="inner">
    <span class="face back" aria-hidden="true"></span>
    <span class="face front" aria-hidden="true">{card.emoji}</span>
  </span>
</button>

<style>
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
    /* cqi = 1% of the board's width, so the emoji grows and shrinks with the board. */
    font-size: calc(42cqi / var(--cols, 4));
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

  .matched {
    cursor: default;
  }

  .matched .front {
    background: var(--matched);
    border-color: var(--matched-border);
  }

  /* People who turn off animations in their system settings get an instant flip. */
  @media (prefers-reduced-motion: reduce) {
    .inner {
      transition: none;
    }
  }
</style>
