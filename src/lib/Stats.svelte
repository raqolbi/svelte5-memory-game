<!-- The numbers above the board. It only displays what it is given. -->
<script>
  let { moves } = $props();
</script>

<!-- <dl> is a list of names (dt) and values (dd), which is what these numbers are. -->
<dl class="stats">
  <div>
    <dt>Moves</dt>
    <dd>{moves}</dd>
  </div>
</dl>

<style>
  .stats {
    display: flex;
    gap: 1.25rem;
    margin: 0;
  }

  dt {
    font-size: 0.75rem;
    color: var(--muted);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  dd {
    margin: 0;
    font-size: 1.15rem;
    font-weight: 600;
    /* Every digit gets the same width, so the numbers do not wobble as they change. */
    font-variant-numeric: tabular-nums;
  }
</style>
