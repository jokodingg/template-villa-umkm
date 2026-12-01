# Cek Ketersediaan, Paket, Detail Kamar & Restoran — Design

Tanggal: 2026-12-01 · Status: menunggu persetujuan

## Intent

Template ini dipakai pemilik villa (kecil sampai besar). Dibandingkan situs villa
yang sudah jadi (contoh: theambenganubud.com), template kita belum punya beberapa
hal. Yang paling penting bagi pemilik: **tamu bisa cek ketersediaan langsung
setelah hero**, tanpa scroll ke form booking di bawah.

## Goals

1. **Bar Cek Ketersediaan** tepat di bawah hero: check-in, check-out, jumlah tamu →
   daftar kamar yang tersedia/penuh untuk tanggal itu, dengan harga estimasi dan
   tombol "Pesan" yang mengisi form booking (tanggal, tamu, kamar) lalu scroll ke sana.
2. **Paket / Special Offers**: kartu paket (nama, deskripsi, minimal malam, harga
   mulai dari, kamar yang berlaku) dengan tombol yang mengisi form booking.
3. **Halaman detail per kamar** `/rooms/[id]`: galeri foto kamar, deskripsi,
   kapasitas, fasilitas, harga, kalender/cek ketersediaan kamar itu, tombol pesan.
4. **Section Restoran / Layanan tambahan** (judul, teks, foto, daftar layanan).
5. **Dropdown navigasi**: item nav boleh punya `children` (mis. "Villa" →
   tiap kamar, "Paket" → tiap paket). Mobile: daftar bertingkat di menu.
6. **Urutan section baru (default config):**
   hero → availability → rooms → offers → about → amenities → dining →
   gallery → testimonials → location → booking.
   Urutan tetap bisa diatur pemilik lewat `config.sections`.
7. Semua teks baru = **dummy** (bahasa Indonesia), gambar memakai aset yang sudah ada.

## Non-goals

- Newsletter, ulasan pihak luar (TripAdvisor dll.).
- Halaman admin / monitoring (tahap berikutnya).
- Sinkron iCal Airbnb/Booking.com/Agoda (tahap berikutnya; Traveloka kemungkinan
  butuh channel manager — perlu dicek).
- Database ketersediaan sungguhan (tahap berikutnya).

## Anti-goals

- Bar ketersediaan yang menampilkan "tersedia" padahal form kemudian menolak —
  keduanya harus memakai sumber data yang sama.
- Mengubah tampilan saat sumber data ketersediaan diganti nanti.

## Constraints

- Next.js 16 (App Router, Cache Components aktif) — ikuti docs di `node_modules/next/dist/docs/`.
- Semua konten lewat `site.config.ts` + validasi zod di `schema.ts`.
- DB: Postgres (Neon + Drizzle) sudah ada; driver neon-http tanpa transaksi interaktif.

## Approaches (ketersediaan)

1. **Tabel "malam terpakai"** (baris per kamar-unit-malam, unique constraint) —
   aman dari double-booking, mendukung banyak unit, mudah untuk iCal & blok manual. **Dipilih untuk tahap DB.**
2. Hitung dari `booking_requests` — paling sedikit perubahan, ada celah race, 1 unit.
3. Exclusion constraint daterange — aman tapi 1 unit per tipe kamar.

Untuk tahap ini (dummy): semua pengecekan lewat satu fungsi
`getAvailability({ checkIn, checkOut, guests })` dan `getBlockedDates(roomId)` di
`src/lib/availability.ts`, dengan implementasi **dummy** (tanggal penuh contoh yang
dihitung relatif terhadap hari ini, agar demo selalu menampilkan ada kamar penuh).
Nanti implementasinya diganti ke tabel Postgres (+ iCal) tanpa mengubah UI.

## Keputusan yang sudah diambil

- Booking yang dikirim tamu **otomatis mengunci tanggal** (tanpa persetujuan admin)
  — berlaku saat tahap DB. Risiko: booking iseng ikut mengunci; diredam rate limit + honeypot yang ada.
- Kamar mendapat field `units` (default 1).
- Server action booking menolak tanggal yang tidak tersedia (pakai fungsi yang sama).

## Diserahkan ke builder

- Detail visual mengikuti gaya komponen yang ada (`src/components/ui`).
- Bentuk kalender di halaman detail (kalender bulanan sederhana dengan tanggal penuh dicoret).
- Pemilihan icon, layout kartu paket/restoran.
