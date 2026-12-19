# Memory Match · Svelte 5

A small memory card game built with Svelte 5, TypeScript and Vite. It is the demo project for the series **Learning Svelte 5 from Scratch** on [raqolbi.my.id](https://raqolbi.my.id) (coming soon).

Each part of the series adds one feature to the game. The code for each part will be tagged (`part-00` … `part-19`), so you can jump to any point:

```sh
git clone https://github.com/raqolbi/svelte5-memory-game.git
cd svelte5-memory-game
git checkout part-03   # once the tags are published
npm install
npm run dev
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm test` | Run the unit tests (Vitest) |
| `npm run check` | Type-check the Svelte and TypeScript files |
| `npm run build` | Build the game into `dist/` |

## How the code is laid out

- `src/lib/deck.ts`: the cards, the boards and shuffling
- `src/lib/game.svelte.ts`: the game rules, as a reactive class
- `src/lib/best-scores.ts`: best scores in `localStorage`
- `src/lib/*.svelte`: the components (Card, Board, Stats, Menu, Modal)
- `src/App.svelte`: puts it all together; takes a `lang` prop (`en` or `id`)

---

## Bahasa Indonesia

Game tebak pasangan kartu kecil yang dibangun dengan Svelte 5, TypeScript, dan Vite. Ini proyek demo untuk seri **Belajar Svelte 5 dari Nol** di [raqolbi.my.id/id/](https://raqolbi.my.id/id/) (segera terbit).

Tiap bagian seri menambah satu fitur ke game ini. Kode tiap bagian akan diberi tag (`part-00` … `part-19`), jadi kamu bisa langsung lompat ke bagian mana pun dengan `git checkout part-NN`, lalu `npm install` dan `npm run dev`.
