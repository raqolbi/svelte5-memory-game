# How the game works

**English** · [Bahasa Indonesia](cara-kerja.md)

This guide walks through the code from the outside in: first what Svelte is, then how the files fit together, then what happens when you click a card, and finally each file on its own. Keep the code open beside it; every file also has short comments.

## Svelte in one minute

- **A component is one `.svelte` file.** It has up to three parts: a `<script>` with the logic, the markup (HTML with a few extras like `{#if}` and `{#each}`), and a `<style>` that only applies to that file.
- **Svelte is a compiler.** When you run `npm run dev` or `npm run build`, Svelte turns each component into plain JavaScript. In the browser there is no big framework doing extra work: when a value changes, only the part of the page that shows it is updated.
- **Runes tell Svelte what can change.** They are words that start with `$`:

| Rune | What it means | Example in this game |
| --- | --- | --- |
| `$state` | A value that can change; the page updates when it does | `moves`, `cards` |
| `$derived` | A value worked out from other values, kept up to date for you | `won`: are all cards matched? |
| `$effect` | Code that runs after the page updates, to keep something outside Svelte in sync | The one-second timer |
| `$props` | The values a component receives from its parent | A `Card` receives its `card` |
| `$bindable` | A prop the child may also change, so the parent sees the new value | The board picked in `Menu` |

## The big picture

```mermaid
flowchart TD
    main["main.ts<br/>starts the app"] --> App["App.svelte<br/>screens + shared state"]
    App -->|"no game yet"| Menu["Menu.svelte<br/>choose a board"]
    App -->|"playing"| Stats["Stats.svelte<br/>moves, time, best"]
    App -->|"playing"| Board["Board.svelte<br/>grid of cards"]
    Board --> Card["Card.svelte<br/>one card"]
    App -->|"won"| Modal["Modal.svelte<br/>You won!"]
    App -. "creates and calls" .-> Game["game.svelte.ts<br/>the rules"]
    Game -. "builds the deck with" .-> Deck["deck.ts<br/>cards + shuffle"]
    App -. "saves records with" .-> Scores["best-scores.ts<br/>localStorage"]
    App -. "shares text through context" .-> I18n["i18n.ts<br/>English + Indonesian"]
```

Solid arrows are components placed inside other components. Dotted arrows are plain TypeScript files they use.

The most important split: **`game.svelte.ts` holds the rules and nothing else**. It does not know about buttons, colours or the page. The components only show the game and pass clicks to it. That makes the rules easy to test (see [Tests](#tests)) and the components easy to read.

## What happens when you click a card

```mermaid
sequenceDiagram
    actor Player
    participant Card as Card.svelte
    participant App as App.svelte
    participant Game as MemoryGame
    participant Page as The page
    Player->>Card: clicks a card
    Card->>App: onflip(index)
    App->>Game: game.flip(index)
    Game->>Game: card.flipped = true, maybe moves += 1
    Game-->>Page: Svelte updates the card and the move counter
    App->>Game: game.won?
    alt every pair found
        App->>App: saveBest(...) and show the modal
    end
```

1. `Card.svelte` does not decide anything. It calls the `onflip` function it received from its parent, with its own position on the board.
2. `App.svelte` passes the click to the game: `game.flip(index)`.
3. `MemoryGame.flip()` applies the rules: ignore the click if it does not count, turn the card over, and when two cards are open, count a move and check for a pair.
4. Because `cards` and `moves` are `$state`, Svelte updates exactly the card that turned and the move counter. Nobody had to tell the page to redraw.
5. Back in `App.svelte`, if `game.won` is now true, the best score is saved and the "You won!" box appears.

## File by file

### `src/lib/deck.ts`: the cards

Plain TypeScript, no Svelte. It defines:

- `LEVELS`: the two boards. Easy is 4 columns and 8 pairs (16 cards); Hard is 6 columns and 18 pairs (36 cards).
- `EMOJIS`: the 18 pictures the cards can show.
- `Card`: the shape of one card: `id`, `emoji`, `flipped` (face up now) and `matched` (its pair was found).
- `shuffle()`: the Fisher–Yates shuffle, which makes every order equally likely. Sorting with a random compare function, a common shortcut, does not.
- `createDeck(pairs)`: picks the emoji, puts each in twice, shuffles, and gives each card an `id`.

The `random` parameter lets a test pass a predictable random function. The game always uses `Math.random`.

### `src/lib/game.svelte.ts`: the rules

The file name ends in `.svelte.ts`. That tells Svelte to allow runes in a normal TypeScript file, so the class below can hold reactive state that any component can read.

```ts
cards = $state<Card[]>([]);
moves = $state(0);
won = $derived(this.cards.length > 0 && this.cards.every((card) => card.matched));
```

- `cards`, `moves`, `seconds` and `locked` are `$state`. Svelte also tracks changes deep inside `cards`, so `card.flipped = true` is enough to update that card on screen.
- `won` and `status` are `$derived`. They are never set by hand; Svelte recalculates them when the cards or the move count change, so they can never be out of date. `status` stays `playing` from the first card until the last pair, even while a wrong pair has turned face down again.
- `#selected` and `#timeout` start with `#`, which makes them private. They are not `$state`, because nothing on screen shows them.

`flip(index)` holds every rule of the game:

1. Do nothing if the board is locked, or the card is already face up or matched.
2. Turn the card over and remember it.
3. If it is the first card of a move, stop and wait for the second.
4. With two cards open, count one move. If the emoji match, mark both as matched.
5. If they do not match, lock the board, wait `MISMATCH_DELAY` (800 ms), then turn both back and unlock.

The lock is what stops a fast player from opening a third card while two wrong ones are still showing.

`tick()` adds a second only while the status is `playing`. `destroy()` cancels a waiting flip-back when a game is thrown away, so old timers never touch a new game.

### `src/lib/best-scores.ts`: saving records

The browser's `localStorage` keeps small pieces of text for a website, even after a reload. Scores are stored as JSON under one key, one record per board.

- `isBetter()` decides which score wins: fewer moves first, then the faster time.
- `loadBest()` reads and checks the stored data. Anyone can edit `localStorage` from the browser's developer tools, so anything that does not look like a score is ignored.
- Every use of `localStorage` sits inside `try`/`catch`. In some private-browsing modes, or when the page is rendered on a server, it is missing or throws; the game keeps working, and remembers the record until the page is closed, because `App` passes its own table to `saveBest()`.

### `src/lib/i18n.ts`: text in two languages

All words shown by the game live here, in an `en` block and an `id` block with the same keys. Some entries are functions, like `wonSummary(moves, seconds)`, because the sentence needs numbers in it.

The texts reach the components through **context**. `App.svelte` calls `setTexts()`; any component inside it can call `getTexts()`, without passing the texts down as a prop through every layer. Context holds a function (`() => t`) rather than the texts themselves, so a component that calls `t()` always gets the current language.

### `src/lib/format.ts`

One small function: `formatTime(75)` gives `"1:15"`.

### `src/App.svelte`: the whole game

App owns the state that several components share and decides which screen to show.

- **Screens with `{#if}`.** `game` is `null` until you press Play, so `{#if game} … {:else} <Menu/> {/if}` shows either the game or the menu.
- **`$state.raw` for `game`.** Svelte only needs to notice when a *new* game replaces the old one. The game object already tracks its own changes inside, so there is no need to watch it deeply.
- **Saving the score without an effect.** The best score is saved inside `flip()`, right after the click that wins. A common mistake is to use `$effect` to react to `won` becoming true; doing the work where it happens is simpler and easier to follow.
- **The timer with `$effect`.** A timer lives outside Svelte (it is a browser `setInterval`), so this is a real job for an effect. The effect starts the timer when the status is `playing`, and the function it returns stops it. Svelte runs that cleanup before the effect runs again, so there is never more than one timer.
- **`{#key game}`** rebuilds the board for every new game, so the deal-in animation plays again.
- **`inert`** on the board while the game is won keeps clicks and the Tab key away from the cards behind the win dialog.
- **Snippets.** The content between `<Modal>` and `</Modal>` and the `{#snippet actions()}` block are passed to the modal as pieces of markup.
- **`{@attach}`** runs a function on a real element once it is on the page; here it moves keyboard focus to "Play again".
- **`<svelte:window onkeydown>`** listens for Escape anywhere in the window and returns to the menu.
- **CSS variables.** All colours are defined once on `.memory-game`, with a dark version for dark mode. The other components use `var(--name)`, so the whole look changes from one place.

### `src/lib/Menu.svelte`: choosing a board

- `level = $bindable('easy')` lets App write `<Menu bind:level />`. Picking a board here changes App's `level` too.
- `bind:group={level}` ties the two radio buttons to `level`.
- `{const score = $derived(best[option])}` is a *declaration tag*: a small value worked out for each item of the `{#each}` list.
- A real `<form>` with a submit button means pressing Enter also starts the game. `event.preventDefault()` stops the browser from reloading the page, which is what a form does by default.

### `src/lib/Board.svelte`: the grid

- `{#each cards as card, index (card.id)}` repeats one `<li>` per card. The part in brackets is the **key**: it tells Svelte which card is which, so it updates the right one instead of rebuilding them all.
- `in:scale|global={{ delay: index * 20 }}` makes each card grow in slightly after the one before it. `|global` lets it play when the whole board first appears.
- `style:--cols={cols}` hands the number of columns to the CSS grid.
- `container-type: inline-size` turns the board into a *container*, so each card can size its emoji with `cqi` units (1% of the board's width). The emoji stay in proportion on a phone and on a big screen.

### `src/lib/Card.svelte`: one card

- It receives `card`, `index` and `onflip` through `$props()`, and calls `onflip(index)` when clicked. A function passed as a prop is how a child tells its parent that something happened.
- `class={['card', { flipped: card.flipped, matched: card.matched }]}` always adds `card`, and adds `flipped` and `matched` only when they are true.
- The flip is plain CSS: both faces are stacked, and `.inner` turns 180 degrees when the card has the `flipped` class. `backface-visibility: hidden` hides whichever face is turned away.
- It is a real `<button>`, so it works with a keyboard out of the box. Because the faces show no words, `aria-label` tells screen readers what the card is, without giving away a face-down card.

### `src/lib/Stats.svelte` and `src/lib/Modal.svelte`

`Stats` only displays the numbers it is given; it has no state of its own. `font-variant-numeric: tabular-nums` gives every digit the same width, so the timer does not wobble.

`Modal` does not know what it shows. It receives a `title`, a `children` snippet (everything written between its tags) and an optional `actions` snippet, and draws them with `{@render}`. `transition:fade` and `transition:scale` play both when it appears and when it goes away.

## Tests

The tests live next to the code they check (`*.test.ts`) and run with `npm test`. They cover the rules, not the looks:

| File | What it checks |
| --- | --- |
| `deck.test.ts` | Every emoji appears exactly twice; cards start face down; there are enough emoji |
| `game.test.ts` | Matching pairs stay open; wrong pairs turn back after the delay; the board locks meanwhile; a game is won after every pair; time only counts while playing, and keeps counting after a wrong pair |
| `best-scores.test.ts` | Which score is better; saving keeps the best per board; broken or missing storage does not crash |
| `format.test.ts` | Seconds become `m:ss` |

`game.test.ts` uses Vitest's fake timers (`vi.useFakeTimers()`), so the 800 ms wait takes no real time. Because the rules live in a plain class, the tests can play a whole game without opening a browser.

## Accessibility

- Every card and control is a real `<button>`, `<input>` or `<form>`, so Tab, Enter and Space work without extra code.
- Cards have an `aria-label`, since their faces are pictures.
- Keyboard focus is always visible (`:focus-visible`), and moves to "Play again" when you win.
- Text colours meet the WCAG contrast ratio of at least 4.5:1.
- People who turn off animations in their system settings (`prefers-reduced-motion`) get none: the cards flip instantly, and the dealt cards and the modal appear without movement. The flip is switched off in CSS; Svelte's transitions do not follow that setting by themselves, so `prefersReducedMotion` from `svelte/motion` sets their duration to 0.

## Glossary

| Word | Meaning |
| --- | --- |
| Component | A reusable piece of the page, written as one `.svelte` file |
| Props | Values a parent component gives to a child, like attributes on an HTML tag |
| State | Data that can change while the app runs |
| Reactive | Updates by itself when the data it depends on changes |
| Rune | A Svelte keyword starting with `$` (`$state`, `$derived` …) |
| Snippet | A piece of markup that can be passed around and drawn with `{@render}` |
| Context | A way to share a value with every component inside a parent, without props |
| Transition | An animation that plays when an element appears or disappears |
| `localStorage` | Small storage in the browser that keeps text for a website between visits |
| Compiler | A tool that turns your code into other code before it runs; Svelte turns components into plain JavaScript |

## If you know Angular

| Angular | Svelte 5, in this project |
| --- | --- |
| `signal()` | `$state` (`moves`, `cards`) |
| `computed()` | `$derived` (`won`, `status`) |
| `effect()` | `$effect` (the timer) |
| `input()` | `$props()` |
| `output()` | A function passed as a prop (`onflip`, `onstart`) |
| `model()` | `$bindable` (`level` in `Menu`) |
| `@if` / `@for` | `{#if}` / `{#each}` |
| `(click)` | `onclick` |
| `<ng-content>` | Snippets and `{@render}` (`Modal`) |
| A service with DI | A class in a `.svelte.ts` file (`MemoryGame`) and context (`i18n.ts`) |

The biggest difference: state is changed directly (`card.flipped = true`), with no `.set()` or `.update()`, and there are no modules, decorators or dependency injection to set up.
