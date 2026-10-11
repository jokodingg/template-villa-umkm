# Template Website Villa / Homestay — Design Spec (gaya "Apex Arc")

Tanggal: 2026-10-12
Status: Disetujui (PRD sama dengan `sewa-kos-UMKM`, visual diganti ke referensi "Apex Arc")

> Dokumen ini menyalin PRD `sewa-kos-UMKM/docs/superpowers/specs/2026-10-12-homestay-template-design.md`.
> Fungsi, stack, config, alur booking, database, SEO, testing, dan biaya **sama persis**.
> Yang berbeda hanya arahan visual (bagian 1 dan 6) dan tiga field config tambahan (bagian 4).

## 1. Tujuan

Membuat template website one-page untuk UMKM penyewaan homestay, villa, atau guesthouse (sewa per malam). Gaya visual mengacu pada referensi "Apex Arc" (landing page studio arsitektur): monokrom hitam-putih, sans-serif tegas, kartu foto bersudut membulat besar. Hero berupa kartu foto lebar dengan judul dua baris di kiri bawah dan tombol CTA pill hitam yang "memotong" sudut kiri bawah kartu. Statistik tampil di section About dalam grid 2×2, bukan di hero.

Template dipakai ulang untuk banyak klien. Semua konten dan tema berasal dari satu file konfigurasi TypeScript, sehingga klien baru tidak memerlukan perubahan kode komponen.

### Kriteria sukses

- Developer dapat meluncurkan situs untuk klien baru dalam waktu kurang dari 1 jam: edit config, ganti foto, provision layanan, deploy.
- Tamu dapat mengirim permintaan booking. Data tersimpan di database, pemilik menerima email notifikasi, dan tamu menerima email konfirmasi.
- Tidak ada teks, warna, atau gambar khusus klien yang di-hardcode di dalam komponen.

### Di luar scope

Admin dashboard, cek ketersediaan tanggal, pembayaran online, multi-bahasa, CMS, halaman detail per kamar, dan blog. Arsitektur tidak boleh menghalangi penambahan fitur ini di kemudian hari, tetapi fitur ini tidak dibangun sekarang.

## 2. Stack

- Next.js (App Router) + TypeScript (strict)
- Tailwind CSS v4
- `next/font/google`, `next/image`, `lucide-react`
- zod untuk validasi config dan form
- Neon Postgres + Drizzle ORM untuk penyimpanan booking
- Resend + React Email untuk email transaksional
- Vitest untuk unit dan integration test, Playwright untuk e2e
- Hosting: Vercel Pro, atau Cloudflare (OpenNext) jika klien memerlukan hosting gratis. Paket Vercel Hobby tidak boleh dipakai untuk situs klien karena dilarang untuk penggunaan komersial.

## 3. Struktur proyek

```
src/
  config/
    site.config.ts       Satu-satunya file yang diedit per klien
    schema.ts            Tipe SiteConfig dan zod schema-nya
  app/
    layout.tsx           Font, token tema, metadata, JSON-LD
    page.tsx             Merender section sesuai urutan config.sections
    actions/booking.ts   Server Action submitBooking
  components/
    sections/            Hero, Stats, About, Rooms, Amenities, Gallery,
                         Testimonials, Location, Booking, Footer
    ui/                  Button, Container, SectionHeading, dan primitive lain
  db/
    schema.ts            Tabel booking_requests (Drizzle)
    client.ts            Koneksi Neon
  emails/
    OwnerNotification.tsx
    GuestConfirmation.tsx
  lib/
    booking.ts           Hitung jumlah malam, estimasi harga, generator kode booking
    theme.ts             Mengubah config.theme menjadi CSS variables
scripts/
  validate-config.ts     Validasi config dan cek keberadaan file gambar
public/images/           Foto klien
```

## 4. Konfigurasi (`site.config.ts`)

Config diekspor dengan `satisfies SiteConfig` agar TypeScript memeriksa bentuknya. Zod schema yang sama dipakai di `scripts/validate-config.ts` dan saat build.

Field utama:

| Field | Isi |
|---|---|
| `brand` | `name`, `logo` (opsional; jika kosong tampil teks nama) |
| `theme` | `primary`, `accent`, `background`, `foreground`, `fontHeading`, `fontBody`, `radius` |
| `locale`, `currency` | Contoh: `"id-ID"`, `"IDR"`. Dipakai untuk format harga dan tanggal |
| `nav` | Daftar `{ label, href }` |
| `hero` | `title` (array baris), `subtitle`, `image`, `ctaPrimary`, `ctaSecondary`, `footnote` |
| `stats` | Daftar `{ value, label }` (maksimal 4) |
| `about` | `heading`, `body`, `image` (opsional; layout Apex Arc tidak memakainya), `partners` (opsional, daftar nama platform yang ditampilkan sebagai teks, mis. "Traveloka") |
| `rooms` | Daftar `{ id, name, description, pricePerNight, capacity, images, amenities }` |
| `amenities` | Daftar `{ icon, label }`; `icon` adalah nama ikon `lucide-react` |
| `gallery` | `heading`, `body`, `items`: daftar `{ src, alt, caption? }`, `moreHref?` (tombol "lihat lagi") |
| `testimonials` | Daftar `{ quote, author, source }` |
| `location` | `address`, `mapsEmbedUrl`, `nearby` (daftar `{ place, distance }`) |
| `contact` | `ownerEmail`, `whatsapp` (format 62…), `instagram`, dll. |
| `booking` | `fromEmail`, `minNights`, `maxGuestsNote` |
| `sections` | Urutan section yang ditampilkan. Section yang tidak tercantum tidak dirender |
| `seo` | `title`, `description`, `ogImage` |

Semua teks UI tetap (label form, pesan sukses, label tombol) juga ditaruh di config dalam objek `copy`. Dengan begitu satu klien dapat memakai bahasa Indonesia dan klien lain bahasa Inggris tanpa sistem i18n.

## 5. Tema

`lib/theme.ts` mengubah `config.theme` menjadi CSS variables (`--color-primary`, `--color-accent`, `--color-bg`, `--color-fg`, `--radius`) di elemen root pada `layout.tsx`. Tailwind v4 membaca variabel tersebut lewat `@theme`. Font heading dan body dimuat dengan `next/font/google`. Karena `next/font` memerlukan import statis, `lib/fonts.ts` berisi peta font yang didukung, dan schema config membatasi pilihan font ke daftar tersebut.

## 6. Section

Arahan visual umum mengikuti referensi "Apex Arc": latar putih, teks hampir hitam, satu warna aksen netral, kartu foto `rounded-3xl`, tombol pill, header tipis dengan logo teks kiri dan nav kecil kanan.

- **Hero**: kartu foto lebar (bukan full-bleed) dengan sudut membulat dan overlay gradient gelap dari kiri bawah. Judul multi-baris besar dan subtitle di kiri bawah kartu. `ctaPrimary` berupa pill hitam lebar di bawah-kiri yang menempel ke kartu dengan lekukan (notch) seperti referensi. `ctaSecondary` berupa tautan teks/outline di sebelahnya. `footnote` tampil kecil di kanan bawah.
- **About**: kiri berisi heading, body, dan baris `partners` (teks abu-abu tebal seperti logo). Kanan berisi `stats` dalam grid 2×2 dengan angka besar.
- **Rooms**: judul di kiri dan tombol panah prev/next bulat di kanan (seperti "Services we provide"). Kartu kamar bergulir horizontal dengan scroll-snap; tiap kartu berisi nomor urut (01, 02, …) di pojok foto, nama, deskripsi, harga per malam, kapasitas, dan tombol "Booking" yang menggulir ke form dan memilih kamar tersebut.
- **Amenities**: grid ikon dan label dalam kartu abu-abu muda.
- **Gallery**: tata letak masonry seperti "Our Portfolio": kolom 1 berisi heading + body lalu satu foto; kolom 2 berisi dua foto bertumpuk; kolom 3 berisi satu foto tinggi lalu tombol outline `moreHref`. Caption foto bergaris bawah di kanan bawah foto. Klik foto membuka lightbox (navigasi keyboard dan tombol tutup).
- **Testimonials**: kutipan dengan nama dan sumber.
- **Location**: embed Google Maps dan daftar jarak ke tempat terdekat.
- **Booking**: form (lihat bagian 7) di kartu gelap.
- **Footer**: kontak, tautan sosial, dan tombol WhatsApp melayang.

Prinsip umum: mobile-first, nav menjadi menu sheet di layar kecil, `next/image` untuk semua gambar dengan `priority` pada hero, animasi fade-in ringan yang mati saat `prefers-reduced-motion`. Di mobile, gallery menjadi satu kolom dan carousel rooms tetap bisa digeser dengan jari.

## 7. Alur booking

### Form

Field: nama, email, nomor WhatsApp, kamar, tanggal check-in, tanggal check-out, jumlah tamu, catatan (opsional), dan honeypot tersembunyi. Form menampilkan estimasi harga (`jumlah malam × pricePerNight`) yang diberi label "estimasi"; harga final dikonfirmasi pemilik.

### Server Action `submitBooking`

1. Validasi input dengan zod di server:
   - `roomId` harus ada di `config.rooms`;
   - check-in tidak boleh sebelum hari ini (zona waktu dari config, default `Asia/Jakarta`);
   - check-out harus setelah check-in, dan jumlah malam minimal `booking.minNights`;
   - jumlah tamu antara 1 dan `capacity` kamar.
2. Anti-spam: tolak jika honeypot terisi. Tolak jika ada lebih dari 5 request dari email yang sama atau IP yang sama (hash) dalam 1 jam terakhir, dicek dengan query ke `booking_requests`.
3. Simpan ke `booking_requests` dengan `status = 'pending'` dan kode booking unik.
4. Kirim email ke pemilik (detail booking dan tautan WhatsApp ke tamu) dan ke tamu (ringkasan dan kode booking).
5. Kembalikan `{ ok: true, bookingCode }` atau `{ ok: false, fieldErrors?, message? }`.

### Tabel `booking_requests`

| Kolom | Tipe | Catatan |
|---|---|---|
| `id` | uuid, PK | default random |
| `code` | text, unique | contoh `BK-7F3K2` |
| `room_id` | text | mengacu ke `config.rooms[].id` |
| `guest_name` | text | |
| `guest_email` | text | |
| `guest_phone` | text | |
| `check_in` | date | |
| `check_out` | date | |
| `guests` | integer | |
| `notes` | text, nullable | |
| `est_total` | integer | dalam satuan mata uang terkecil yang dipakai (rupiah) |
| `status` | text | default `pending`; disiapkan untuk fitur ketersediaan |
| `ip_hash` | text | untuk rate limit, bukan IP mentah |
| `created_at` | timestamptz | default now |

Kamar tidak disimpan di database karena kamar adalah konten, bukan data transaksi.

### Penanganan error

- Validasi gagal: tampilkan error per field.
- Insert database gagal: tampilkan pesan error umum dan tautan WhatsApp sebagai cadangan. Email tidak dikirim.
- Insert berhasil, email gagal: tetap tampilkan sukses kepada tamu, lalu catat error di log server. Data booking sudah aman di database.
- Environment variable database atau Resend tidak tersedia: action gagal dengan pesan yang jelas. Tidak ada fallback mock.

## 8. SEO

`generateMetadata` dari `config.seo`, OpenGraph image dari config, dan JSON-LD `LodgingBusiness` (nama, alamat, telepon, rentang harga dari `rooms`).

## 9. Testing

- Unit (Vitest): zod schema form dan config, perhitungan jumlah malam dan estimasi harga, generator kode booking.
- Integration (Vitest): `submitBooking` terhadap branch database Neon, dengan fungsi pengirim email di-mock.
- E2E (Playwright): satu skenario mengisi form sampai pesan sukses tampil.
- `npm run validate-config` dijalankan di CI dan sebelum build.

## 10. Alur pakai template untuk klien baru

1. Duplikat repo.
2. Edit `src/config/site.config.ts` dan ganti isi `public/images/`.
3. Jalankan `npm run validate-config`.
4. Buat project Vercel, lalu `vercel integration add` untuk Neon dan Resend, lalu `vercel env pull`.
5. Jalankan `npm run db:push`.
6. Verifikasi domain pengirim di Resend.
7. Deploy.

Checklist ini ditulis di `README.md`.

## 11. Biaya per klien

- Neon free: 100 CU-jam dan 0.5 GB per project, cukup untuk volume booking homestay.
- Resend free: 3.000 email per bulan, 100 per hari, 1 domain per team. Setiap klien memerlukan team Resend sendiri, atau satu akun Resend Pro ($20/bulan, 10 domain).
- Hosting: Vercel Pro ($20/bulan per anggota, bisa menampung banyak project) atau Cloudflare free tier.
- Domain: dibayar klien.
