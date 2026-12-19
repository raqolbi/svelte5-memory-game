# Tebak Pasangan · Svelte 5

[English](README.md) · **Bahasa Indonesia**

Game kartu kecil untuk belajar [Svelte 5](https://svelte.dev). Buka dua kartu sekaligus dan temukan semua pasangannya.

![Game di layar HP: menu awal, dua kartu terbuka, dan pesan "You won!"](docs/screenshot.png)

## Ini apa?

Repo ini punya dua fungsi sekaligus:

1. **Game yang bisa dimainkan.** Papan berisi kartu tertutup menyembunyikan pasangan emoji. Tiap langkah, kamu membuka dua kartu. Kalau sama, keduanya tetap terbuka. Kalau beda, keduanya tertutup lagi setelah sebentar, dan kamu harus mengingat letaknya. Temukan semua pasangan dengan langkah sesedikit mungkin.
2. **Proyek untuk dipelajari.** Ini aplikasi contoh untuk seri *Belajar Svelte 5 dari Nol* di [raqolbi.my.id/id/](https://raqolbi.my.id/id/) (segera terbit). Kodenya kecil, tiap file dijelaskan lewat komentar yang ditulis untuk pemula, dan [docs/cara-kerja.md](docs/cara-kerja.md) membahasnya dari klik pertama sampai skor akhir.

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
- 17 tes otomatis untuk aturan main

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
