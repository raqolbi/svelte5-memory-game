# Tebak Pasangan · Svelte 5

[English](README.md) · **Bahasa Indonesia**

Game kartu kecil untuk belajar [Svelte 5](https://svelte.dev). Buka dua kartu sekaligus dan temukan semua pasangannya.

![Game di layar HP: menu awal, dua kartu terbuka, dan pesan "You won!"](docs/screenshot.png)

## Ini apa?

Repo ini punya dua fungsi sekaligus:

1. **Game yang bisa dimainkan.** Papan berisi kartu tertutup menyembunyikan pasangan emoji. Tiap langkah, kamu membuka dua kartu. Kalau sama, keduanya tetap terbuka. Kalau beda, keduanya tertutup lagi setelah sebentar, dan kamu harus mengingat letaknya. Temukan semua pasangan dengan langkah sesedikit mungkin.
2. **Proyek untuk dipelajari.** Ini aplikasi contoh untuk seri [*Belajar Svelte 5 dari Nol*](https://raqolbi.my.id/id/notes/series/svelte5/) di raqolbi.my.id, yang menambahkan satu fitur di setiap bagian dan menampilkan game-nya langsung di setiap artikel. Kodenya kecil, tiap file dijelaskan lewat komentar yang ditulis untuk pemula, dan [docs/cara-kerja.md](docs/cara-kerja.md) membahasnya dari klik pertama sampai skor akhir.

### Kenapa game tebak pasangan?

Ukurannya cukup kecil untuk dibaca sekali duduk, tapi sudah memakai hampir semua yang dibutuhkan aplikasi sungguhan: data yang berubah (`$state`), nilai yang dihitung dari data itu (`$derived`), timer (`$effect`), komponen yang saling mengirim data, form, animasi, dan penyimpanan di browser. Emoji juga terlihat sama di semua bahasa, jadi game yang sama bisa dipakai pembaca berbahasa Inggris maupun Indonesia.

### Untuk siapa?

Untuk siapa saja yang sudah sedikit mengenal HTML, CSS, dan JavaScript, dan ingin melihat bagaimana aplikasi Svelte disusun. Kamu belum perlu tahu Svelte. Kalau kamu sudah kenal Angular atau React, panduannya memetakan tiap konsep ke padanannya yang sudah kamu kenal.

## Fitur

- Dua papan: Mudah (4×4, 8 pasang) dan Sulit (6×6, 18 pasang)
- Penghitung langkah dan timer
- Skor terbaik per papan, tersimpan di browser
- Bisa dimainkan dengan mouse, sentuhan, atau keyboard, dan bisa dibaca pembaca layar
- Mode terang dan gelap, mengikuti pengaturan perangkat
- Teks bahasa Inggris dan Indonesia
- 18 tes otomatis untuk aturan main

## Menjalankan di komputermu

Kamu butuh [Node.js](https://nodejs.org) versi 22 atau lebih baru. Cek dengan `node -v`.

```sh
git clone https://github.com/raqolbi/svelte5-memory-game.git
cd svelte5-memory-game
npm install      # mengunduh alat yang dipakai proyek (sekali saja)
npm run dev      # menjalankan game
```

Buka alamat yang muncul (biasanya http://localhost:5173). Ubah file apa pun di `src/`, dan halaman langsung berubah begitu kamu menyimpan.

| Perintah | Fungsinya |
| --- | --- |
| `npm run dev` | Menjalankan game di komputermu dan memuat ulang saat kamu mengedit |
| `npm test` | Menjalankan tes yang memeriksa aturan main |
| `npm run check` | Mencari kesalahan tipe di file Svelte dan TypeScript |
| `npm run build` | Membuat file jadi di `dist/`, siap ditaruh di hosting web mana pun |

## Ikuti per bagian

Setiap bagian seri yang mengubah kode punya git tag berisi kode di akhir bagian itu. Lompat ke tag mana pun, jalankan, lalu bandingkan dengan bagian sebelumnya:

```sh
git checkout part-05          # kode di akhir bagian 5
npm install && npm run dev
git diff part-04 part-05      # persis apa yang diubah bagian 5
git checkout main             # kembali ke game versi jadi
```

| Tag | Yang ditambahkan |
| --- | --- |
| `part-01` | Proyek kosong dari template Vite |
| `part-02` | Satu kartu, dengan style-nya sendiri |
| `part-03` | Kartu terbalik saat diklik (`$state`) |
| `part-04` | Papan 4×4 berisi kartu teracak (`{#each}`) |
| `part-05` | Pasangan tetap terbuka, yang salah tertutup lagi (`{#if}`) |
| `part-06` | Penghitung langkah dan cek menang (`$derived`) |
| `part-07` | Komponen `Card` dan `Stats` (props) |
| `part-08` | Kartu melaporkan klik ke papan (callback props) |
| `part-09` | Timer (`$effect`) |
| `part-10` | Menu dengan dua papan (`bind:group`, `$bindable`) |
| `part-11` | Animasi (transition, `{#key}`) |
| `part-12` | Aturan main pindah ke class; teks dua bahasa (context) |
| `part-13` | Kotak "Kamu menang!" (snippet) |
| `part-14` | Skor terbaik yang tetap ada setelah reload (`localStorage`) |
| `part-15` | TypeScript |
| `part-16` | Tes (Vitest) |
| `part-17` | README ini dan panduan kode; sama dengan `main` |

Bagian 1–14 memakai JavaScript biasa, supaya kamu bisa belajar Svelte tanpa tipe dulu. Bagian 15 memindahkan semuanya ke TypeScript.

## Isi repo

```
src/
├── main.ts               Menjalankan aplikasi di halaman
├── App.svelte            Seluruh game: memilih layar, menyimpan state bersama
├── app.css               Latar halaman saat game dijalankan sendiri
└── lib/
    ├── deck.ts           Kartu, dua jenis papan, dan pengacakan
    ├── game.svelte.ts    Aturan main (buka, cocokkan, langkah, waktu, menang)
    ├── best-scores.ts    Menyimpan dan memuat skor terbaik
    ├── i18n.ts           Semua teks, dalam bahasa Inggris dan Indonesia
    ├── format.ts         Mengubah detik jadi "1:15"
    ├── Menu.svelte       Layar awal: pilih papan, tekan Main
    ├── Board.svelte      Kisi kartu
    ├── Card.svelte       Satu kartu yang bisa dibalik
    ├── Stats.svelte      Langkah, waktu, dan skor terbaik
    ├── Modal.svelte      Kotak "Kamu menang!"
    └── *.test.ts         Tes
```

Aturan main (`game.svelte.ts`) tidak tahu apa-apa soal tombol atau warna, dan komponen tidak tahu apa-apa soal aturan selain memanggil `game.flip()`. Pemisahan itu ide utama proyek ini. [docs/cara-kerja.md](docs/cara-kerja.md) menjelaskan tiap file dan tiap fitur Svelte yang dipakai.

Komentar di dalam kode ditulis dalam bahasa Inggris, seperti kebiasaan umum di kode. Penjelasan lengkapnya dalam bahasa Indonesia ada di [docs/cara-kerja.md](docs/cara-kerja.md).

## Coba ubah sendiri

Perubahan kecil adalah cara tercepat untuk belajar. Jalankan `npm run dev`, lalu:

- Ganti emoji di `EMOJIS` dalam `src/lib/deck.ts`.
- Buat kartu yang salah terbuka lebih lama: ubah `MISMATCH_DELAY` di `src/lib/game.svelte.ts`.
- Ganti warna di bagian atas blok `<style>` dalam `src/App.svelte`.
- Tampilkan game dalam bahasa Indonesia: di `src/main.ts`, tambahkan `props: { lang: 'id' }` di sebelah `target`.
- Tambahkan bahasa ketiga di `src/lib/i18n.ts`.

## Dibangun dengan

[Svelte 5](https://svelte.dev) · [TypeScript](https://www.typescriptlang.org) · [Vite](https://vite.dev) · [Vitest](https://vitest.dev). Tanpa library lain.

## Lisensi

[MIT](LICENSE): kamu boleh memakai, menyalin, mengubah, dan membagikan kode ini, termasuk di proyekmu sendiri, asalkan pemberitahuan hak ciptanya tetap disertakan.
