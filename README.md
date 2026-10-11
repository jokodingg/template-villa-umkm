# Template Website Villa / Homestay

Template one-page untuk UMKM penyewaan villa, homestay, atau guesthouse. Tampilan mengikuti referensi "Apex Arc": monokrom, kartu foto bersudut besar, dan tombol CTA berbentuk tab yang memotong sudut hero.

Semua teks, warna, font, dan foto diambil dari satu file: `src/config/site.config.ts`. Tamu bisa mengirim request booking. Data booking disimpan ke Neon Postgres, lalu pemilik dan tamu menerima email lewat Resend.

- Spec: `docs/superpowers/specs/2026-10-12-villa-template-design.md`
- Plan: `docs/superpowers/plans/2026-10-12-villa-template.md`

## Stack

Next.js (App Router, Cache Components), TypeScript strict, Tailwind CSS v4, zod, Drizzle ORM + Neon, Resend + React Email, Vitest + PGlite, Playwright.

## Checklist klien baru

1. Duplikat repo ini.
2. Edit `src/config/site.config.ts`, lalu ganti foto di `public/images/`.
3. Jalankan `npm run validate-config`. Perintah ini harus mencetak `Config OK`.
4. Buat project Vercel, lalu sambungkan database dan email:
   ```bash
   vercel link
   vercel integration add neon
   vercel integration add resend
   vercel env add IP_HASH_SALT   # isi dengan hasil: openssl rand -hex 16
   vercel env pull .env.local
   ```
5. Buat tabel database: `npm run db:push`.
6. Verifikasi domain pengirim di dashboard Resend, lalu ubah `booking.fromEmail` ke alamat di domain itu. Sebelum domain terverifikasi, `onboarding@resend.dev` hanya bisa mengirim ke email pemilik akun Resend.
7. Deploy.

## Ganti data contoh

Isi `site.config.ts` saat ini adalah villa fiktif "Arunika Villa". Sebelum situs live, ganti data berikut dengan data asli klien:

- `stats`: angka harus bisa dibuktikan klien.
- `testimonials`: kutipan asli dari ulasan tamu, dengan sumbernya.
- `about.partners`: hanya platform tempat villa benar-benar terdaftar.
- `contact`, `location`, `booking.fromEmail`, dan `seo`.

Foto contoh di `public/images/` berasal dari Unsplash dan hanya untuk demo. Ganti dengan foto milik klien.

## Environment variable

| Nama | Isi |
|---|---|
| `DATABASE_URL` | Connection string Neon. Diisi otomatis oleh integrasi Neon. |
| `RESEND_API_KEY` | API key Resend. Diisi otomatis oleh integrasi Resend. |
| `IP_HASH_SALT` | String acak untuk hash IP pada rate limit. |

Jika `DATABASE_URL` atau `RESEND_API_KEY` tidak ada, form booking menampilkan pesan error dan tombol WhatsApp. Tidak ada mode mock.

## Field config

| Field | Isi |
|---|---|
| `brand` | `name`, `logo` (opsional; jika kosong, nama tampil sebagai teks) |
| `theme` | Warna hex `primary`, `accent`, `background`, `foreground`; `fontHeading`/`fontBody` (lihat `src/config/font-keys.ts`); `radius` (`none`–`full`). Template mengasumsikan `primary` gelap di atas `background` terang. |
| `locale`, `currency` | Format harga dan tanggal, mis. `id-ID` dan `IDR` |
| `nav` | Menu `{ label, href }` |
| `hero` | `title` (array baris), `subtitle`, `image`, `ctaPrimary`, `ctaSecondary`, `footnote` |
| `stats` | Maksimal 4 `{ value, label }`, tampil di section About |
| `about` | `heading`, `body`, `image` (opsional), `partners` |
| `rooms` | `{ id, name, description, pricePerNight, capacity, images, amenities }` |
| `amenities` | `{ icon, label }`; `icon` adalah nama ikon [lucide-react](https://lucide.dev/icons) dalam PascalCase |
| `gallery` | `heading`, `body`, `items` (`{ src, alt, caption? }`), `moreHref` |
| `testimonials` | `{ quote, author, source }` |
| `location` | `address`, `mapsEmbedUrl`, `nearby` |
| `contact` | `ownerEmail`, `whatsapp` (format `62…`), `instagram`, `email` |
| `booking` | `fromEmail`, `minNights`, `timeZone` (default `Asia/Jakarta`), `maxGuestsNote` |
| `sections` | Urutan section. Section yang tidak tercantum tidak tampil. |
| `seo` | `title`, `description`, `ogImage`, `url` |
| `copy` | Semua teks UI, pesan validasi, dan teks email |

## Script

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server development |
| `npm run validate-config` | Cek config dan keberadaan file gambar. Juga jalan otomatis sebelum `npm run build`. |
| `npm test` | Unit dan integration test (PGlite, tanpa jaringan) |
| `npm run typecheck` / `npm run lint` | TypeScript dan ESLint |
| `npm run e2e` | Playwright terhadap Neon dan Resend asli. Butuh `.env.local` dan `npx playwright install chromium`. Tidak dijalankan di CI. |
| `npm run db:generate` / `npm run db:push` | Buat migrasi / terapkan schema ke Neon |

## Biaya per klien

- Neon free: 100 CU-jam dan 0,5 GB per project. Cukup untuk volume booking villa.
- Resend free: 3.000 email per bulan, 100 per hari, 1 domain per team. Setiap klien butuh team Resend sendiri, atau pakai satu akun Resend Pro ($20/bulan, 10 domain).
- Hosting: Vercel Pro ($20/bulan per anggota, bisa menampung banyak project) atau Cloudflare free tier lewat OpenNext. **Jangan pakai Vercel Hobby untuk situs klien**: paket Hobby dilarang untuk penggunaan komersial.
- Domain: dibayar klien.
