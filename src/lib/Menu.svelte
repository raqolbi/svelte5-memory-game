<!-- The start screen: pick a board and press Play. -->
<script>
  // $bindable lets the parent write <Menu bind:level />: when the player picks a board here,
  // the parent's `level` changes too. Normal props only flow from parent to child.
  let { level = $bindable('easy'), onstart } = $props();

  const levels = [
    { value: 'easy', label: 'Easy · 4×4' },
    { value: 'hard', label: 'Hard · 6×6' },
  ];
</script>

<!-- A real <form>, so pressing Enter starts the game too.
     preventDefault stops the browser from reloading the page on submit. -->
<form
  class="menu"
  onsubmit={(event) => {
    event.preventDefault();
    onstart();
  }}
>
  <fieldset>
    <legend>Choose a board</legend>
    {#each levels as option (option.value)}
      <label class={{ selected: level === option.value }}>
        <!-- bind:group ties the radio buttons to `level`: picking one sets `level`,
             and changing `level` from code selects the matching button. -->
        <input type="radio" name="level" value={option.value} bind:group={level} />
        <span class="name">{option.label}</span>
      </label>
    {/each}
  </fieldset>
  <button type="submit" class="primary">Play</button>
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

  /* Show the keyboard focus on the whole option, not just the small radio circle. */
  label:has(input:focus-visible) {
    outline: 3px solid var(--focus);
    outline-offset: 2px;
  }

  input {
    accent-color: var(--accent);
  }
</style>
