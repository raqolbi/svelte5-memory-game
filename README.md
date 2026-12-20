# Memory Match · Svelte 5

**English** · [Bahasa Indonesia](README.id.md)

A small card game for learning [Svelte 5](https://svelte.dev). Flip two cards at a time and find every pair.

![The game on a phone: the start menu, two cards turned over, and the "You won!" message](docs/screenshot.png)

## What is this?

It is two things at once:

1. **A game you can play.** A board of face-down cards hides pairs of emoji. You turn over two cards per move. If they match, they stay open. If not, they turn back after a moment, and you try to remember where they were. Find every pair in as few moves as you can.
2. **A project to learn from.** It is the example app for the series [*Svelte 5 from Scratch*](https://raqolbi.my.id/notes/series/svelte5/) on raqolbi.my.id, where each part adds one feature and every article has the game running right in the page. The code is small, every file explains itself with comments written for beginners, and [docs/how-it-works.md](docs/how-it-works.md) walks through it from the first click to the final score.

### Why a memory game?

It is small enough to read in one sitting, yet it needs most of what a real app needs: data that changes (`$state`), values worked out from that data (`$derived`), a timer (`$effect`), components that pass data to each other, a form, animations, and saving to the browser. Emoji also look the same in every language, so the same game works for English and Indonesian readers.

### Who is it for?

Anyone who knows a little HTML, CSS and JavaScript and wants to see how a Svelte app is put together. You do not need to know Svelte yet. If you know Angular or React, the guide maps each idea to the one you already know.

## Features

- Two boards: Easy (4×4, 8 pairs) and Hard (6×6, 18 pairs)
- Move counter and timer
- Best score per board, saved in your browser
- Works with a mouse, a finger or the keyboard, and with screen readers
- Light and dark mode, following your device setting
- English and Indonesian text
- 18 automated tests for the game rules

## Run it on your computer

You need [Node.js](https://nodejs.org) version 22 or newer. Check with `node -v`.

```sh
git clone https://github.com/raqolbi/svelte5-memory-game.git
cd svelte5-memory-game
npm install      # download the tools the project uses (once)
npm run dev      # start the game
```

Open the address it prints (usually http://localhost:5173). Edit any file in `src/` and the page updates as you save.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the game on your computer and reloads it as you edit |
| `npm test` | Runs the tests that check the game rules |
| `npm run check` | Looks for type mistakes in the Svelte and TypeScript files |
| `npm run build` | Makes the final files in `dist/`, ready to put on any web host |

## Follow along, part by part

Every part of the series that changes the code has a git tag with the code as it is at the end of that part. Jump to any of them, run it, and compare it with the part before:

```sh
git checkout part-05          # the code at the end of part 5
npm install && npm run dev
git diff part-04 part-05      # exactly what part 5 changed
git checkout main             # back to the finished game
```

| Tag | What it adds |
| --- | --- |
| `part-01` | An empty project from the Vite template |
| `part-02` | One card, with its own styles |
| `part-03` | The card flips when clicked (`$state`) |
| `part-04` | A 4×4 board of shuffled cards (`{#each}`) |
| `part-05` | Pairs stay open, wrong pairs turn back (`{#if}`) |
| `part-06` | A move counter and a win check (`$derived`) |
| `part-07` | `Card` and `Stats` components (props) |
| `part-08` | Cards report clicks to the board (callback props) |
| `part-09` | A timer (`$effect`) |
| `part-10` | A menu with two boards (`bind:group`, `$bindable`) |
| `part-11` | Animations (transitions, `{#key}`) |
| `part-12` | The rules move into a class; text in two languages (context) |
| `part-13` | The "You won!" box (snippets) |
| `part-14` | Best scores that survive a reload (`localStorage`) |
| `part-15` | TypeScript |
| `part-16` | Tests (Vitest) |
| `part-17` | This README and the guide to the code; same as `main` |

Parts 1–14 use plain JavaScript, so you can learn Svelte without types first. Part 15 moves everything to TypeScript.

## What's inside

```
src/
├── main.ts               Starts the app on the page
├── App.svelte            The whole game: picks the screen, holds the shared state
├── app.css               Page background when the game runs on its own
└── lib/
    ├── deck.ts           The cards, the two boards and shuffling
    ├── game.svelte.ts    The game rules (flip, match, moves, time, win)
    ├── best-scores.ts    Saving and loading best scores
    ├── i18n.ts           All the text, in English and Indonesian
    ├── format.ts         Turns seconds into "1:15"
    ├── Menu.svelte       Start screen: choose a board, press Play
    ├── Board.svelte      The grid of cards
    ├── Card.svelte       One card that flips
    ├── Stats.svelte      Moves, time and best score
    ├── Modal.svelte      The "You won!" box
    └── *.test.ts         Tests
```

The rules (`game.svelte.ts`) know nothing about buttons or colours, and the components know nothing about the rules beyond calling `game.flip()`. That split is the main idea of the project. [docs/how-it-works.md](docs/how-it-works.md) explains every file and every Svelte feature used.

## Things to try

Small changes are the fastest way to learn. Run `npm run dev`, then:

- Change the emoji in `EMOJIS` in `src/lib/deck.ts`.
- Make wrong pairs stay open longer: change `MISMATCH_DELAY` in `src/lib/game.svelte.ts`.
- Change the colours at the top of the `<style>` block in `src/App.svelte`.
- Show the game in Indonesian: in `src/main.ts`, add `props: { lang: 'id' }` next to `target`.
- Add a third language in `src/lib/i18n.ts`.

## Built with

[Svelte 5](https://svelte.dev) · [TypeScript](https://www.typescriptlang.org) · [Vite](https://vite.dev) · [Vitest](https://vitest.dev). No other libraries.

## License

[MIT](LICENSE): you may use, copy, change and share this code, including in your own projects, as long as you keep the copyright notice.
