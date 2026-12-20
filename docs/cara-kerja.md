# Cara kerja game ini

[English](how-it-works.md) · **Bahasa Indonesia**

Panduan ini membahas kode dari luar ke dalam: pertama apa itu Svelte, lalu bagaimana file-filenya saling terhubung, lalu apa yang terjadi saat kamu mengklik kartu, dan terakhir tiap file satu per satu. Buka kodenya di sebelah panduan ini; tiap file juga punya komentar singkat (dalam bahasa Inggris).

## Svelte dalam satu menit

- **Satu komponen adalah satu file `.svelte`.** Isinya paling banyak tiga bagian: `<script>` untuk logika, markup (HTML dengan beberapa tambahan seperti `{#if}` dan `{#each}`), dan `<style>` yang hanya berlaku untuk file itu.
- **Svelte adalah compiler.** Saat kamu menjalankan `npm run dev` atau `npm run build`, Svelte mengubah tiap komponen menjadi JavaScript biasa. Di browser tidak ada framework besar yang bekerja tambahan: saat sebuah nilai berubah, hanya bagian halaman yang menampilkannya yang diperbarui.
- **Rune memberi tahu Svelte apa saja yang bisa berubah.** Rune adalah kata yang diawali `$`:

| Rune | Artinya | Contoh di game ini |
| --- | --- | --- |
| `$state` | Nilai yang bisa berubah; halaman ikut berubah saat nilainya berubah | `moves`, `cards` |
| `$derived` | Nilai yang dihitung dari nilai lain, dan selalu diperbarui otomatis | `won`: apakah semua kartu sudah cocok? |
| `$effect` | Kode yang jalan setelah halaman diperbarui, untuk menyelaraskan sesuatu di luar Svelte | Timer satu detik |
| `$props` | Nilai yang diterima komponen dari induknya | `Card` menerima `card`-nya |
| `$bindable` | Prop yang boleh diubah juga oleh anak, sehingga induk melihat nilai barunya | Papan yang dipilih di `Menu` |

## Gambaran besar

```mermaid
flowchart TD
    main["main.ts<br/>menjalankan aplikasi"] --> App["App.svelte<br/>layar + state bersama"]
    App -->|"belum ada game"| Menu["Menu.svelte<br/>pilih papan"]
    App -->|"sedang main"| Stats["Stats.svelte<br/>langkah, waktu, terbaik"]
    App -->|"sedang main"| Board["Board.svelte<br/>kisi kartu"]
    Board --> Card["Card.svelte<br/>satu kartu"]
    App -->|"menang"| Modal["Modal.svelte<br/>Kamu menang!"]
    App -. "membuat dan memanggil" .-> Game["game.svelte.ts<br/>aturan main"]
    Game -. "menyusun dek dengan" .-> Deck["deck.ts<br/>kartu + acak"]
    App -. "menyimpan rekor dengan" .-> Scores["best-scores.ts<br/>localStorage"]
    App -. "membagi teks lewat context" .-> I18n["i18n.ts<br/>Inggris + Indonesia"]
```

Panah tegas berarti komponen yang ditaruh di dalam komponen lain. Panah putus-putus berarti file TypeScript biasa yang mereka pakai.

Pemisahan yang paling penting: **`game.svelte.ts` hanya berisi aturan main**. File itu tidak tahu apa-apa soal tombol, warna, atau halaman. Komponen hanya menampilkan game dan meneruskan klik ke sana. Hasilnya, aturan main mudah dites (lihat [Tes](#tes)) dan komponennya mudah dibaca.

## Apa yang terjadi saat kartu diklik

```mermaid
sequenceDiagram
    actor Pemain
    participant Card as Card.svelte
    participant App as App.svelte
    participant Game as MemoryGame
    participant Halaman as Halaman
    Pemain->>Card: mengklik kartu
    Card->>App: onflip(index)
    App->>Game: game.flip(index)
    Game->>Game: card.flipped = true, mungkin moves += 1
    Game-->>Halaman: Svelte memperbarui kartu dan penghitung langkah
    App->>Game: game.won?
    alt semua pasangan ketemu
        App->>App: saveBest(...) dan tampilkan modal
    end
```

1. `Card.svelte` tidak memutuskan apa pun. Ia memanggil fungsi `onflip` yang diterimanya dari induk, sambil memberi tahu posisinya di papan.
2. `App.svelte` meneruskan klik itu ke game: `game.flip(index)`.
3. `MemoryGame.flip()` menjalankan aturan: abaikan klik yang tidak dihitung, buka kartunya, dan saat dua kartu terbuka, hitung satu langkah lalu cek apakah keduanya pasangan.
4. Karena `cards` dan `moves` adalah `$state`, Svelte memperbarui tepat kartu yang dibuka dan penghitung langkahnya. Tidak ada yang perlu menyuruh halaman menggambar ulang.
5. Kembali di `App.svelte`, kalau `game.won` sekarang bernilai true, skor terbaik disimpan dan kotak "Kamu menang!" muncul.

## Penjelasan per file

### `src/lib/deck.ts`: kartu

TypeScript biasa, tanpa Svelte. Isinya:

- `LEVELS`: dua jenis papan. Mudah berisi 4 kolom dan 8 pasang (16 kartu); Sulit berisi 6 kolom dan 18 pasang (36 kartu).
- `EMOJIS`: 18 gambar yang bisa muncul di kartu.
- `Card`: bentuk data satu kartu: `id`, `emoji`, `flipped` (sedang terbuka), dan `matched` (pasangannya sudah ketemu).
- `shuffle()`: pengacakan Fisher–Yates, yang membuat setiap urutan punya peluang sama. Cara pintas yang sering dipakai, yaitu sort dengan fungsi pembanding acak, tidak menjamin itu.
- `createDeck(pairs)`: memilih emoji, memasukkan tiap emoji dua kali, mengacaknya, dan memberi `id` ke tiap kartu.

Parameter `random` memungkinkan tes memakai fungsi acak yang bisa ditebak. Game sendiri selalu memakai `Math.random`.

### `src/lib/game.svelte.ts`: aturan main

Nama filenya diakhiri `.svelte.ts`. Akhiran itu memberi tahu Svelte bahwa file TypeScript biasa ini boleh memakai rune, sehingga class di dalamnya bisa menyimpan state reaktif yang bisa dibaca komponen mana pun.

```ts
cards = $state<Card[]>([]);
moves = $state(0);
won = $derived(this.cards.length > 0 && this.cards.every((card) => card.matched));
```

- `cards`, `moves`, `seconds`, dan `locked` adalah `$state`. Svelte juga memantau perubahan jauh di dalam `cards`, jadi `card.flipped = true` sudah cukup untuk memperbarui kartu itu di layar.
- `won` dan `status` adalah `$derived`. Keduanya tidak pernah diisi manual; Svelte menghitung ulang saat kartu atau jumlah langkah berubah, jadi nilainya tidak mungkin ketinggalan. `status` tetap `playing` sejak kartu pertama sampai pasangan terakhir, termasuk saat pasangan yang salah sudah tertutup lagi.
- `#selected` dan `#timeout` diawali `#`, yang membuatnya privat. Keduanya bukan `$state`, karena tidak ada yang ditampilkan di layar.

`flip(index)` memuat semua aturan main:

1. Jangan lakukan apa-apa kalau papan sedang terkunci, atau kartunya sudah terbuka atau sudah cocok.
2. Buka kartunya dan ingat kartu itu.
3. Kalau itu kartu pertama dalam satu langkah, berhenti dan tunggu kartu kedua.
4. Saat dua kartu terbuka, hitung satu langkah. Kalau emojinya sama, tandai keduanya sudah cocok.
5. Kalau tidak sama, kunci papan, tunggu `MISMATCH_DELAY` (800 ms), lalu tutup keduanya dan buka kuncinya.

Kunci itulah yang mencegah pemain cepat membuka kartu ketiga saat dua kartu yang salah masih terlihat.

`tick()` menambah satu detik hanya selama status `playing`. `destroy()` membatalkan penutupan kartu yang masih menunggu saat sebuah game dibuang, supaya timer lama tidak pernah mengubah game baru.

### `src/lib/best-scores.ts`: menyimpan rekor

`localStorage` di browser menyimpan potongan teks kecil untuk sebuah situs, bahkan setelah halaman dimuat ulang. Skor disimpan sebagai JSON di bawah satu kunci, satu rekor per papan.

- `isBetter()` menentukan skor mana yang menang: langkah lebih sedikit dulu, lalu waktu lebih cepat.
- `loadBest()` membaca dan memeriksa data yang tersimpan. Siapa pun bisa mengubah `localStorage` lewat developer tools browser, jadi data yang tidak berbentuk skor diabaikan.
- Setiap pemakaian `localStorage` dibungkus `try`/`catch`. Di beberapa mode penjelajahan pribadi, atau saat halaman dirender di server, `localStorage` tidak ada atau melempar error; game tetap jalan dan mengingat rekornya sampai halaman ditutup, karena `App` memberikan tabelnya sendiri ke `saveBest()`.

### `src/lib/i18n.ts`: teks dalam dua bahasa

Semua kata yang ditampilkan game ada di sini, dalam blok `en` dan blok `id` dengan kunci yang sama. Beberapa entri berupa fungsi, seperti `wonSummary(moves, seconds)`, karena kalimatnya perlu memuat angka.

Teks sampai ke komponen lewat **context**. `App.svelte` memanggil `setTexts()`; komponen apa pun di dalamnya bisa memanggil `getTexts()`, tanpa harus mengoper teks sebagai prop lewat setiap lapisan. Context menyimpan sebuah fungsi (`() => t`), bukan teksnya langsung, supaya komponen yang memanggil `t()` selalu mendapat bahasa yang sedang aktif.

### `src/lib/format.ts`

Satu fungsi kecil: `formatTime(75)` menghasilkan `"1:15"`.

### `src/App.svelte`: seluruh game

App memegang state yang dipakai bersama oleh beberapa komponen dan menentukan layar mana yang tampil.

- **Layar dengan `{#if}`.** `game` bernilai `null` sampai kamu menekan Main, jadi `{#if game} … {:else} <Menu/> {/if}` menampilkan game atau menu.
- **`$state.raw` untuk `game`.** Svelte hanya perlu tahu saat game *baru* menggantikan game lama. Objek game sudah memantau perubahannya sendiri, jadi tidak perlu dipantau sampai ke dalam.
- **Menyimpan skor tanpa effect.** Skor terbaik disimpan di dalam `flip()`, tepat setelah klik yang membuat menang. Kesalahan yang sering terjadi adalah memakai `$effect` untuk bereaksi saat `won` menjadi true; mengerjakannya di tempat kejadiannya lebih sederhana dan lebih mudah diikuti.
- **Timer dengan `$effect`.** Timer hidup di luar Svelte (berupa `setInterval` milik browser), jadi ini memang tugas yang pas untuk effect. Effect menyalakan timer saat status `playing`, dan fungsi yang dikembalikannya mematikan timer. Svelte menjalankan fungsi pembersih itu sebelum effect jalan lagi, jadi tidak pernah ada dua timer sekaligus.
- **`{#key game}`** membangun ulang papan untuk setiap game baru, supaya animasi kartu dibagikan diputar lagi.
- **`inert`** pada papan selama game sudah dimenangkan menjauhkan klik dan tombol Tab dari kartu di belakang dialog menang.
- **Snippet.** Isi di antara `<Modal>` dan `</Modal>` serta blok `{#snippet actions()}` dikirim ke modal sebagai potongan markup.
- **`{@attach}`** menjalankan fungsi pada elemen sungguhan begitu elemen itu ada di halaman; di sini fungsinya memindahkan fokus keyboard ke tombol "Main lagi".
- **`<svelte:window onkeydown>`** mendengarkan tombol Escape di seluruh jendela dan kembali ke menu.
- **Variabel CSS.** Semua warna didefinisikan sekali di `.memory-game`, dengan versi gelap untuk mode gelap. Komponen lain memakai `var(--nama)`, jadi seluruh tampilan bisa diubah dari satu tempat.

### `src/lib/Menu.svelte`: memilih papan

- `level = $bindable('easy')` membuat App bisa menulis `<Menu bind:level />`. Memilih papan di sini ikut mengubah `level` milik App.
- `bind:group={level}` mengikat dua tombol radio ke `level`.
- `{const score = $derived(best[option])}` adalah *tag deklarasi*: nilai kecil yang dihitung untuk tiap item dalam daftar `{#each}`.
- `<form>` sungguhan dengan tombol submit berarti menekan Enter juga memulai game. `event.preventDefault()` mencegah browser memuat ulang halaman, yang merupakan perilaku bawaan form.

### `src/lib/Board.svelte`: kisi kartu

- `{#each cards as card, index (card.id)}` mengulang satu `<li>` untuk tiap kartu. Bagian dalam kurung adalah **key**: penanda yang memberi tahu Svelte kartu mana yang mana, sehingga Svelte memperbarui kartu yang tepat alih-alih membangun ulang semuanya.
- `in:scale|global={{ delay: index * 20 }}` membuat tiap kartu muncul membesar sedikit setelah kartu sebelumnya. `|global` membuat animasi itu tetap jalan saat seluruh papan pertama kali muncul.
- `style:--cols={cols}` mengoper jumlah kolom ke grid CSS.
- `container-type: inline-size` menjadikan papan sebagai *container*, sehingga tiap kartu bisa mengatur ukuran emojinya dengan satuan `cqi` (1% dari lebar papan). Emojinya tetap proporsional di HP maupun di layar besar.

### `src/lib/Card.svelte`: satu kartu

- Menerima `card`, `index`, dan `onflip` lewat `$props()`, lalu memanggil `onflip(index)` saat diklik. Fungsi yang dikirim sebagai prop adalah cara anak memberi tahu induknya bahwa sesuatu terjadi.
- `class={['card', { flipped: card.flipped, matched: card.matched }]}` selalu menambahkan `card`, dan menambahkan `flipped` serta `matched` hanya saat nilainya true.
- Animasi balik kartu murni CSS: kedua sisi kartu ditumpuk, dan `.inner` berputar 180 derajat saat kartu punya class `flipped`. `backface-visibility: hidden` menyembunyikan sisi yang sedang membelakangi pemain.
- Kartu berupa `<button>` sungguhan, jadi langsung bisa dipakai dengan keyboard. Karena sisi kartu tidak berisi kata, `aria-label` memberi tahu pembaca layar kartu apa itu, tanpa membocorkan isi kartu yang masih tertutup.

### `src/lib/Stats.svelte` dan `src/lib/Modal.svelte`

`Stats` hanya menampilkan angka yang diberikan kepadanya; ia tidak punya state sendiri. `font-variant-numeric: tabular-nums` membuat semua angka sama lebar, supaya timer tidak bergoyang.

`Modal` tidak tahu apa yang ditampilkannya. Ia menerima `title`, snippet `children` (semua yang ditulis di antara tag pembuka dan penutupnya), dan snippet `actions` yang opsional, lalu menggambarnya dengan `{@render}`. `transition:fade` dan `transition:scale` diputar saat modal muncul maupun saat menghilang.

## Tes

Tes berada di sebelah kode yang diperiksanya (`*.test.ts`) dan dijalankan dengan `npm test`. Yang dites adalah aturannya, bukan tampilannya:

| File | Yang diperiksa |
| --- | --- |
| `deck.test.ts` | Tiap emoji muncul tepat dua kali; kartu mulai dalam keadaan tertutup; jumlah emoji cukup |
| `game.test.ts` | Pasangan yang cocok tetap terbuka; pasangan salah tertutup lagi setelah jeda; papan terkunci selama jeda itu; game dimenangkan setelah semua pasangan ketemu; waktu hanya berjalan saat bermain, dan tetap berjalan setelah pasangan yang salah |
| `best-scores.test.ts` | Skor mana yang lebih baik; penyimpanan menjaga rekor terbaik per papan; penyimpanan yang rusak atau tidak ada tidak membuat crash |
| `format.test.ts` | Detik berubah jadi `m:ss` |

`game.test.ts` memakai fake timer dari Vitest (`vi.useFakeTimers()`), jadi jeda 800 ms tidak memakan waktu sungguhan. Karena aturan main ada di class biasa, tes bisa memainkan satu game penuh tanpa membuka browser.

## Aksesibilitas

- Setiap kartu dan kontrol berupa `<button>`, `<input>`, atau `<form>` sungguhan, jadi Tab, Enter, dan Spasi langsung berfungsi tanpa kode tambahan.
- Kartu punya `aria-label`, karena sisinya berupa gambar.
- Fokus keyboard selalu terlihat (`:focus-visible`), dan pindah ke "Main lagi" saat kamu menang.
- Warna teks memenuhi rasio kontras WCAG minimal 4,5:1.
- Orang yang mematikan animasi di pengaturan sistemnya (`prefers-reduced-motion`) tidak mendapat animasi: kartu langsung terbalik, dan kartu yang dibagikan serta modal muncul tanpa gerakan. Balikan kartu dimatikan lewat CSS; transisi Svelte tidak mengikuti setelan itu dengan sendirinya, jadi `prefersReducedMotion` dari `svelte/motion` membuat durasinya 0.

## Daftar istilah

| Istilah | Artinya |
| --- | --- |
| Komponen | Potongan halaman yang bisa dipakai ulang, ditulis sebagai satu file `.svelte` |
| Props | Nilai yang diberikan komponen induk ke anaknya, mirip atribut pada tag HTML |
| State | Data yang bisa berubah selama aplikasi berjalan |
| Reaktif | Berubah sendiri saat data yang menjadi sumbernya berubah |
| Rune | Kata kunci Svelte yang diawali `$` (`$state`, `$derived` …) |
| Snippet | Potongan markup yang bisa dikirim ke komponen lain dan digambar dengan `{@render}` |
| Context | Cara membagi sebuah nilai ke semua komponen di dalam sebuah induk, tanpa props |
| Transition | Animasi yang diputar saat elemen muncul atau menghilang |
| `localStorage` | Penyimpanan kecil di browser yang menyimpan teks untuk sebuah situs di antara kunjungan |
| Compiler | Alat yang mengubah kodemu menjadi kode lain sebelum dijalankan; Svelte mengubah komponen menjadi JavaScript biasa |

## Kalau kamu dari Angular

| Angular | Svelte 5, di proyek ini |
| --- | --- |
| `signal()` | `$state` (`moves`, `cards`) |
| `computed()` | `$derived` (`won`, `status`) |
| `effect()` | `$effect` (timer) |
| `input()` | `$props()` |
| `output()` | Fungsi yang dikirim sebagai prop (`onflip`, `onstart`) |
| `model()` | `$bindable` (`level` di `Menu`) |
| `@if` / `@for` | `{#if}` / `{#each}` |
| `(click)` | `onclick` |
| `<ng-content>` | Snippet dan `{@render}` (`Modal`) |
| Service dengan DI | Class di file `.svelte.ts` (`MemoryGame`) dan context (`i18n.ts`) |

Perbedaan terbesarnya: state diubah langsung (`card.flipped = true`), tanpa `.set()` atau `.update()`, dan tidak ada module, decorator, atau dependency injection yang perlu disiapkan.
