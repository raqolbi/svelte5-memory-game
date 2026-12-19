<script lang="ts">
  import type { Snippet } from 'svelte';
  import { fade, scale } from 'svelte/transition';

  let { title, children, actions }: { title: string; children: Snippet; actions?: Snippet } =
    $props();

  const titleId = `modal-title-${Math.random().toString(36).slice(2)}`;
</script>

<div class="backdrop" transition:fade={{ duration: 150 }}>
  <div
    class="modal"
    role="dialog"
    aria-modal="true"
    aria-labelledby={titleId}
    transition:scale={{ start: 0.9, duration: 200 }}
  >
    <h2 id={titleId}>{title}</h2>
    {@render children()}
    {#if actions}
      <div class="actions">{@render actions()}</div>
    {/if}
  </div>
</div>

<style>
  .backdrop {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    padding: 1rem;
    background: var(--backdrop);
    border-radius: var(--radius);
  }

  .modal {
    width: min(100%, 20rem);
    padding: 1.5rem;
    background: var(--surface);
    border: 2px solid var(--border);
    border-radius: var(--radius);
    text-align: center;
    box-shadow: 0 10px 30px rgb(0 0 0 / 0.2);
  }

  h2 {
    margin: 0 0 0.5rem;
  }

  .actions {
    display: flex;
    gap: 0.5rem;
    justify-content: center;
    margin-top: 1rem;
  }
</style>
