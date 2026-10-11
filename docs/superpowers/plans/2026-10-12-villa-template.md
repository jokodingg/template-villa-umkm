# Template Website Villa Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Template one-page Next.js untuk homestay/villa/guesthouse bergaya "Apex Arc", seluruh konten dan tema dari satu file config, dengan form request booking yang disimpan ke Neon dan mengirim email lewat Resend.

**Architecture:** Next.js App Router merender section sesuai `siteConfig.sections`. Config divalidasi zod (saat build dan lewat `npm run validate-config`). Booking memakai Server Action tipis yang memanggil fungsi inti `submitBookingCore` dengan dependency injection (repo DB, pengirim email, waktu), sehingga logika booking dapat dites tanpa jaringan.

**Tech Stack:** Next.js (App Router, versi terbaru dari `create-next-app@latest`), TypeScript strict, Tailwind CSS v4, zod, Drizzle ORM + `@neondatabase/serverless`, Resend + `@react-email/components`, lucide-react, Vitest + Testing Library + jsdom, PGlite (integration test), Playwright, tsx.

**Spec:** `docs/superpowers/specs/2026-10-12-villa-template-design.md` (PRD sama dengan `sewa-kos-UMKM`, visual "Apex Arc")

## Global Constraints

- Tidak ada teks, warna, atau gambar khusus klien di dalam komponen; semuanya dibaca dari `siteConfig` (termasuk teks UI di `siteConfig.copy`).
- `site.config.ts` diekspor dengan `satisfies SiteConfig`.
- Tanggal booking selalu string `YYYY-MM-DD`; "hari ini" dihitung di zona waktu `siteConfig.booking.timeZone` (default `Asia/Jakarta`), bukan zona server.
- Rate limit: maksimal 5 request per email atau per `ip_hash` dalam 1 jam terakhir; request ke-6 ditolak.
- Email gagal setelah insert berhasil → tetap `{ ok: true }`, error di-log. Insert gagal → `{ ok: false }` tanpa mengirim email.
- Tidak ada fallback mock saat `DATABASE_URL` / `RESEND_API_KEY` tidak diset: action gagal dengan pesan jelas.
- Animasi mati saat `prefers-reduced-motion: reduce`.
- Package manager: npm. Import alias `@/*` ke `src/*`.
- Field tambahan dari spec villa: `about.partners?: string[]`, `gallery = { heading, body, items: { src, alt, caption? }[], moreHref? }`. `findMissingImages` membaca `gallery.items[].src`. Stats dirender di About.
- Penyimpangan dari spec yang disengaja: integration test memakai PGlite (Postgres in-process), bukan branch Neon, supaya test tidak butuh jaringan. Neon asli tetap diuji lewat e2e.

## Review Focus

1. Tamu mengirim form pukul 23:30 WIB dengan check-in hari ini, sementara server berjalan di UTC (masih "kemarin" di UTC) → harus diterima. Test di Task 2 (`todayInTimeZone`) dan Task 3.
2. Tamu memilih kamar kapasitas 4, mengisi 4 tamu, lalu mengganti ke kamar kapasitas 2 → server menolak dengan error di field `guests`. Test di Task 3.
3. Config merujuk gambar yang tidak ada di `public/` → `validate-config` gagal dan menyebut path-nya. Test di Task 1.
4. Resend error setelah insert berhasil → tamu melihat sukses dengan kode booking, data ada di DB. Test di Task 8.
5. Tamu menulis nomor WA `0812-3456-7890` atau `+62 812 3456 7890` → diterima dan dinormalisasi menjadi `6281234567890`. Test di Task 3.

---

### Task 1: Scaffold, schema config, dan contoh config

**Files:**
- Create (scaffold): proyek Next.js di root repo
- Create: `src/config/font-keys.ts`, `src/config/schema.ts`, `src/config/site.config.ts`, `scripts/validate-config.ts`, `vitest.config.ts`
- Create: `public/images/` (placeholder foto contoh: `hero.jpg`, `about.jpg`, `room-*.jpg`, `gallery-*.jpg`, `og.jpg`)
- Test: `src/config/schema.test.ts`, `scripts/validate-config.test.ts`

**Interfaces:**
- Produces:
  - `FONT_KEYS = ["urbanist", "inter", "plus-jakarta-sans", "dm-sans", "playfair-display", "cormorant-garamond"] as const`; `type FontKey`
  - `SECTION_KEYS = ["hero", "about", "rooms", "amenities", "gallery", "testimonials", "location", "booking"] as const`; `type SectionKey`
  - `siteConfigSchema` (zod) dan `type SiteConfig = z.input<typeof siteConfigSchema>`
  - `siteConfig: SiteConfig` (contoh villa fiktif "Arunika Villa")
  - `findMissingImages(config: SiteConfig, publicDir: string): string[]`
- Bentuk field mengikuti tabel spec bagian 4, ditambah:
  - `theme.radius: "none" | "sm" | "md" | "lg" | "full"`; `theme.fontHeading/fontBody: FontKey`; warna wajib hex `#rrggbb`
  - `booking: { fromEmail: string; minNights: number (int ≥1, default 1); timeZone: string (default "Asia/Jakarta") }`
  - `contact.whatsapp` regex `^62\d{8,13}$`
  - `amenities[].icon: string` — divalidasi terhadap ekspor `lucide-react` (`icon in icons` dari `import { icons } from "lucide-react"`)
  - `rooms[].id` regex `^[a-z0-9-]+$`, unik antar kamar; `pricePerNight` int > 0; `capacity` int ≥ 1
  - `sections`: array `SectionKey`, tanpa duplikat, minimal 1
  - `copy`: `{ nav: { menu }, rooms: { perNight, guests, bookCta }, booking: { heading, name, email, phone, room, checkIn, checkOut, guests, notes, estimate, estimateNote, submit, submitting, success, errorGeneric, whatsappFallback }, location: { heading }, gallery: { close, next, prev }, footer: { rights } }` (semua string)

- [ ] **Step 1: Scaffold**

Run: `npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes`
Expected: proyek terbuat; `docs/` dan `.git` tetap ada. Jika CLI menolak karena direktori tidak kosong, scaffold ke folder sementara lalu pindahkan isinya ke root.

Lalu: `npm i zod lucide-react` dan `npm i -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom tsx`. Tambah script `"test": "vitest run"`, `"typecheck": "tsc --noEmit"`, `"validate-config": "tsx scripts/validate-config.ts"`. `vitest.config.ts`: plugin react, environment `jsdom`, alias `@` → `src`.

- [ ] **Step 2: Tulis test schema yang gagal** (`src/config/schema.test.ts`)

```ts
it("accepts the sample config", () => {
  expect(siteConfigSchema.safeParse(siteConfig).success).toBe(true);
});
it("rejects duplicate room ids", () => { /* dua rooms dengan id "deluxe" → success false, path ["rooms"] */ });
it("rejects whatsapp not starting with 62", () => { /* "0812..." → error path ["contact","whatsapp"] */ });
it("rejects unknown lucide icon", () => { /* icon "NotAnIcon" → error path ["amenities",0,"icon"] */ });
it("rejects unknown section key", () => { /* sections ["hero","blog"] → false */ });
it("rejects font outside FONT_KEYS", () => { /* fontHeading "comic-sans" → false */ });
```

- [ ] **Step 3: Jalankan, pastikan gagal** — `npx vitest run src/config` → FAIL (modul belum ada)

- [ ] **Step 4: Implementasi `font-keys.ts`, `schema.ts`, `site.config.ts`** — config contoh berisi minimal 3 kamar, 4 stats (tampil di About, grid 2×2) (mis. `"10+" Tahun Melayani`), 6 amenities, 6 foto galeri, 3 testimoni, semua `SECTION_KEYS`, copy bahasa Indonesia. `font-keys.ts` tidak boleh mengimpor `next/font` (dipakai juga oleh script Node).

- [ ] **Step 5: Jalankan test** — `npx vitest run src/config` → PASS

- [ ] **Step 6: Test `findMissingImages` yang gagal** (`scripts/validate-config.test.ts`)

```ts
it("lists image paths missing from public dir", () => {
  const cfg = { ...siteConfig, hero: { ...siteConfig.hero, image: "/images/nope.jpg" } };
  expect(findMissingImages(cfg, path.resolve("public"))).toEqual(["/images/nope.jpg"]);
});
it("returns [] for the sample config", () => {
  expect(findMissingImages(siteConfig, path.resolve("public"))).toEqual([]);
});
```

- [ ] **Step 7: Implementasi `scripts/validate-config.ts`** — ekspor `findMissingImages` (kumpulkan semua field gambar: `brand.logo`, `hero.image`, `about.image`, `rooms[].images`, `gallery[].src`, `seo.ogImage`). Saat dijalankan langsung: parse schema, cetak issue zod per path, cetak gambar hilang, `process.exit(1)` jika ada masalah, else cetak `Config OK`.

- [ ] **Step 8: Verifikasi** — `npm test` → PASS; `npm run validate-config` → `Config OK`; `npm run typecheck` → tanpa error.

- [ ] **Step 9: Commit** — `git add -A && git commit -m "feat: scaffold app with typed site config and validator"`

---

### Task 2: Utilitas tanggal, harga, dan kode booking

**Files:**
- Create: `src/lib/booking.ts`
- Test: `src/lib/booking.test.ts`

**Interfaces:**
- Produces:
  - `todayInTimeZone(timeZone: string, now?: Date): string` → `YYYY-MM-DD` (pakai `Intl.DateTimeFormat("en-CA", { timeZone })`)
  - `nightsBetween(checkIn: string, checkOut: string): number` (selisih hari kalender via `Date.UTC`)
  - `estimateTotal(pricePerNight: number, nights: number): number`
  - `generateBookingCode(): string` → `BK-` + 5 karakter dari `23456789ABCDEFGHJKMNPQRSTUVWXYZ` memakai `crypto.randomInt`
  - `formatPrice(amount: number, locale: string, currency: string): string` (Intl, tanpa desimal)

- [ ] **Step 1: Test yang gagal**

```ts
it("today in Asia/Jakarta is ahead of UTC late evening", () => {
  expect(todayInTimeZone("Asia/Jakarta", new Date("2026-10-12T16:30:00Z"))).toBe("2026-10-12"); // 23:30 WIB
  expect(todayInTimeZone("Asia/Jakarta", new Date("2026-10-12T17:30:00Z"))).toBe("2026-10-13"); // 00:30 WIB
});
it("counts nights across month end", () => { expect(nightsBetween("2026-10-30", "2026-11-02")).toBe(3); });
it("estimates total", () => { expect(estimateTotal(650000, 3)).toBe(1950000); });
it("booking code format", () => { expect(generateBookingCode()).toMatch(/^BK-[2-9A-HJKMNP-Z]{5}$/); });
it("formats IDR without decimals", () => {
  expect(formatPrice(650000, "id-ID", "IDR").replace(/\s/g, " ")).toBe("Rp 650.000"); // Intl memakai NBSP
});
```

- [ ] **Step 2: Jalankan** — `npx vitest run src/lib/booking.test.ts` → FAIL
- [ ] **Step 3: Implementasi di `src/lib/booking.ts`**
- [ ] **Step 4: Jalankan** → PASS
- [ ] **Step 5: Commit** — `git commit -am "feat: add booking date, price and code utilities"` (sertakan file baru dengan `git add`)

---

### Task 3: Schema form booking

**Files:**
- Create: `src/lib/booking-schema.ts`
- Test: `src/lib/booking-schema.test.ts`

**Interfaces:**
- Consumes: `SiteConfig` (Task 1); `todayInTimeZone`, `nightsBetween` (Task 2)
- Produces:
  - `normalizePhone(raw: string): string | null` — buang spasi/`-`/`+`; awalan `0` → `62`; hasil harus cocok `^62\d{8,13}$`, else `null`
  - `buildBookingSchema(config: SiteConfig, today: string)` → zod object dengan field `name` (2–100), `email`, `phone` (transform `normalizePhone`), `roomId`, `checkIn`, `checkOut`, `guests` (coerce int), `notes` (opsional, maks 1000), `website` (honeypot, string opsional)
  - `type BookingInput = z.output<ReturnType<typeof buildBookingSchema>>`
- Aturan (pakai `superRefine`, error dipasang ke path field):
  - `roomId` tidak ada di `config.rooms` → path `roomId`
  - `checkIn < today` → path `checkIn`
  - `nightsBetween < config.booking.minNights` → path `checkOut`
  - `guests < 1` atau `> capacity` kamar terpilih → path `guests`

- [ ] **Step 1: Test yang gagal**

```ts
const today = "2026-10-12";
const schema = buildBookingSchema(siteConfig, today);
const valid = { name: "Sari", email: "sari@example.com", phone: "0812-3456-7890",
  roomId: siteConfig.rooms[0].id, checkIn: "2026-10-12", checkOut: "2026-10-14", guests: "2" };

it("accepts check-in today and normalizes phone", () => {
  const r = schema.parse(valid);
  expect(r.phone).toBe("6281234567890");
  expect(r.guests).toBe(2);
});
it("normalizes +62 with spaces", () => { expect(normalizePhone("+62 812 3456 7890")).toBe("6281234567890"); });
it("rejects past check-in", () => { /* checkIn "2026-10-11" → issue path ["checkIn"] */ });
it("rejects checkout not after checkin", () => { /* checkOut == checkIn → path ["checkOut"] */ });
it("rejects guests above room capacity", () => { /* kamar capacity 2, guests "4" → path ["guests"] */ });
it("rejects unknown room", () => { /* roomId "ghost" → path ["roomId"] */ });
```

- [ ] **Step 2: Jalankan** — FAIL
- [ ] **Step 3: Implementasi**
- [ ] **Step 4: Jalankan** — PASS
- [ ] **Step 5: Commit** — `feat: add booking form schema with capacity and date rules`

---

### Task 4: Tema, font, layout, dan SEO

**Files:**
- Create: `src/lib/theme.ts`, `src/lib/fonts.ts`, `src/lib/seo.ts`
- Modify: `src/app/layout.tsx`, `src/app/globals.css`
- Test: `src/lib/theme.test.ts`, `src/lib/seo.test.ts`

**Interfaces:**
- Consumes: `SiteConfig`, `FontKey`
- Produces:
  - `toCssVars(theme: SiteConfig["theme"]): Record<string, string>` → `--brand-primary`, `--brand-accent`, `--brand-bg`, `--brand-fg`, `--brand-radius` (`none`→`0px`, `sm`→`4px`, `md`→`8px`, `lg`→`16px`, `full`→`9999px`)
  - `FONTS: Record<FontKey, NextFontWithVariable>` (`next/font/google`, `variable` diset); layout memasang `FONTS[fontHeading].variable` sebagai `--font-heading` dan `FONTS[fontBody].variable` sebagai `--font-body`
  - `buildMetadata(config): Metadata` dan `buildLodgingJsonLd(config): Record<string, unknown>`
- `globals.css`: `@theme inline` memetakan `--color-primary`, `--color-accent`, `--color-bg`, `--color-fg`, `--radius-brand`, `--font-heading`, `--font-body` ke variabel `--brand-*`. Aturan global `@media (prefers-reduced-motion: reduce)` mematikan animasi/transition.

- [ ] **Step 1: Test yang gagal**

```ts
it("maps theme to css vars", () => {
  expect(toCssVars({ ...siteConfig.theme, primary: "#111111", radius: "lg" }))
    .toMatchObject({ "--brand-primary": "#111111", "--brand-radius": "16px" });
});
it("json-ld uses LodgingBusiness with price range from rooms", () => {
  const ld = buildLodgingJsonLd(siteConfig);
  expect(ld["@type"]).toBe("LodgingBusiness");
  const prices = siteConfig.rooms.map(r => r.pricePerNight);
  const fmt = (n: number) => formatPrice(n, siteConfig.locale, siteConfig.currency);
  expect(ld.priceRange).toBe(`${fmt(Math.min(...prices))} – ${fmt(Math.max(...prices))}`);
  expect(ld.name).toBe(siteConfig.brand.name);
});
```

- [ ] **Step 2: Jalankan** — FAIL
- [ ] **Step 3: Implementasi** `theme.ts`, `seo.ts`, `fonts.ts`; `layout.tsx`: `<html lang>` dari `locale`, `style={toCssVars(...)}`, class variabel font, `export const metadata = buildMetadata(siteConfig)`, `<script type="application/ld+json">`.
- [ ] **Step 4: Jalankan** — `npm test` PASS; `npm run build` sukses.
- [ ] **Step 5: Commit** — `feat: derive theme, fonts and SEO from site config`

---

### Task 5: Primitive UI, header, Hero + Stats, dan renderer section

**Files:**
- Create: `src/components/ui/Button.tsx`, `src/components/ui/Container.tsx`, `src/components/ui/SectionHeading.tsx`, `src/components/ui/Reveal.tsx`
- Create: `src/components/SiteHeader.tsx`, `src/components/sections/Hero.tsx`, `src/components/sections/registry.tsx`
- Modify: `src/app/page.tsx`
- Test: `src/components/sections/registry.test.tsx`, `src/components/SiteHeader.test.tsx`

**Interfaces:**
- Consumes: `SiteConfig`, `SectionKey`
- Produces:
  - `Button` props: `variant: "solid" | "outline"`, `href?`, `icon?: ReactNode`, plus props `<button>`/`<a>`
  - `type SectionProps = { config: SiteConfig }`
  - `SECTION_COMPONENTS: Record<SectionKey, ComponentType<SectionProps>>` — section yang belum dibuat sementara dipetakan ke komponen `null`; Task 6–9 menggantinya
  - `renderSections(config: SiteConfig): ReactNode[]` — urut sesuai `config.sections`, tiap elemen dibungkus `<section id={key}>`
  - `Reveal`: client component fade-in via `IntersectionObserver`, langsung tampil jika reduced motion
- Hero (gaya Apex Arc): kartu foto `next/image` `fill priority` bersudut `rounded-3xl`, overlay gradient dari kiri-bawah, judul tiap baris `hero.title` sebagai baris terpisah dalam satu `<h1>`, subtitle, `ctaPrimary` pill hitam dengan notch di kiri bawah kartu, `ctaSecondary` outline, `hero.footnote` kecil. Stats dirender di About (Task 6), bukan di hero.
- SiteHeader: brand kiri, `nav` kanan uppercase; di bawah `md` menjadi tombol `copy.nav.menu` yang membuka sheet (dialog dengan fokus terjebak dan tutup lewat Escape). Transparan di atas hero, latar solid setelah scroll.

- [ ] **Step 1: Test yang gagal**

```tsx
it("renders only listed sections in config order", () => {
  render(<>{renderSections({ ...siteConfig, sections: ["about", "hero"] })}</>);
  const ids = [...document.querySelectorAll("section[id]")].map(s => s.id);
  expect(ids).toEqual(["about", "hero"]);
});
it("hero shows every title line and primary cta", () => { /* getByRole("heading",{level:1}) berisi tiap baris; link ctaPrimary tampil */ });
it("mobile menu closes on Escape", () => { /* klik tombol menu → dialog tampil → keyDown Escape → dialog hilang */ });
```

- [ ] **Step 2: Jalankan** — FAIL
- [ ] **Step 3: Implementasi**; `page.tsx` = `<SiteHeader/>` + `<main>{renderSections(siteConfig)}</main>` (+ Footer di Task 6).
- [ ] **Step 4: Jalankan** — `npm test` PASS. `npm run dev`, buka `/` di 1440px dan 375px: hero mirip referensi Apex Arc, tidak ada scroll horizontal.
- [ ] **Step 5: Commit** — `feat: add hero, header and config-driven section renderer`

---

### Task 6: Section konten (About, Rooms, Amenities, Gallery, Testimonials, Location, Footer)

**Files:**
- Create: `src/components/sections/{About,Rooms,Amenities,Gallery,Testimonials,Location}.tsx`, `src/components/Footer.tsx`, `src/components/WhatsAppButton.tsx`, `src/components/booking/BookingSelection.tsx`
- Modify: `src/components/sections/registry.tsx`, `src/app/page.tsx`
- Test: `src/components/sections/Rooms.test.tsx`, `src/components/sections/Gallery.test.tsx`

**Interfaces:**
- Consumes: `SectionProps`, `formatPrice`, `Button`, `SectionHeading`, `Reveal`
- Produces:
  - `BookingSelectionProvider` dan `useBookingSelection(): { roomId: string | null; selectRoom(id: string): void }` — `selectRoom` menyimpan id lalu `document.getElementById("booking")?.scrollIntoView()`
  - `SelectRoomButton({ roomId, label })` (client) memanggil `selectRoom`
- Amenities merender ikon via `icons[icon]` dari `lucide-react`.
- Gallery: grid; klik foto membuka lightbox (dialog) dengan tombol prev/next/close dari `copy.gallery`; tombol panah kiri/kanan berpindah foto, Escape menutup.
- Location: `<iframe>` `mapsEmbedUrl` dengan `loading="lazy"` dan `title`, plus daftar `nearby`.
- Footer selalu dirender (bukan bagian `sections`). `WhatsAppButton` melayang ke `https://wa.me/${contact.whatsapp}`.

- [ ] **Step 1: Test yang gagal**

```tsx
it("room card shows formatted price and selects room", async () => {
  // render <BookingSelectionProvider><Rooms config/><Probe/></BookingSelectionProvider>
  // Probe menampilkan useBookingSelection().roomId
  // klik tombol bookCta kartu pertama → Probe menampilkan rooms[0].id
});
it("gallery lightbox navigates with arrow keys and closes on Escape", () => { /* ... */ });
```

- [ ] **Step 2: Jalankan** — FAIL
- [ ] **Step 3: Implementasi**; daftarkan section ke `SECTION_COMPONENTS`; bungkus `<main>` dengan `BookingSelectionProvider`.
- [ ] **Step 4: Jalankan** — `npm test` PASS; cek visual di 375px dan 1440px.
- [ ] **Step 5: Commit** — `feat: add content sections, gallery lightbox and footer`

---

### Task 7: Database (Drizzle + Neon) dan repo booking

**Files:**
- Create: `src/db/schema.ts`, `src/db/client.ts`, `src/db/booking-repo.ts`, `drizzle.config.ts`
- Test: `src/db/booking-repo.test.ts`

**Interfaces:**
- Produces:
  - Tabel `bookingRequests` (`booking_requests`) sesuai spec bagian 7; index pada `(guest_email, created_at)` dan `(ip_hash, created_at)`
  - `type Db = PgDatabase<any, typeof schema>`
  - `getDb(): Db` — `drizzle-orm/neon-http`; lempar `Error("DATABASE_URL is not set")` jika env kosong
  - `createBookingRepo(db: Db)` →
    - `insert(row: NewBookingRow): Promise<{ code: string }>` — `NewBookingRow` = kolom tanpa `id`, `status`, `createdAt`
    - `countRecent(opts: { email: string; ipHash: string; since: Date }): Promise<number>` — jumlah baris dengan email ATAU ip_hash sama sejak `since`
  - `isUniqueViolation(err: unknown): boolean` (kode Postgres `23505`)
- Script npm: `"db:push": "drizzle-kit push"`, `"db:generate": "drizzle-kit generate"`.

- [ ] **Step 1: Install** — `npm i drizzle-orm @neondatabase/serverless` dan `npm i -D drizzle-kit @electric-sql/pglite`
- [ ] **Step 2: Test yang gagal** (PGlite in-process, tabel dibuat lewat `migrate` dari folder `drizzle/` hasil `db:generate`)

```ts
it("inserts and counts recent by email or ip", async () => {
  const repo = createBookingRepo(db);
  await repo.insert(row({ guestEmail: "a@x.com", ipHash: "h1" }));
  await repo.insert(row({ guestEmail: "b@x.com", ipHash: "h1" }));
  expect(await repo.countRecent({ email: "a@x.com", ipHash: "zz", since: hourAgo })).toBe(1);
  expect(await repo.countRecent({ email: "c@x.com", ipHash: "h1", since: hourAgo })).toBe(2);
});
it("duplicate code is a unique violation", async () => { /* insert dua kali dengan code sama → isUniqueViolation(err) true */ });
```

- [ ] **Step 3: Jalankan** — FAIL
- [ ] **Step 4: Implementasi**, lalu `npm run db:generate` untuk membuat migrasi.
- [ ] **Step 5: Jalankan** — PASS
- [ ] **Step 6: Provision Neon (butuh konfirmasi user — membuat resource di akun Vercel)** — `npx vercel link`, `npx vercel integration add neon --yes`, `npx vercel env pull .env.local --yes`, lalu `npm run db:push`. Expected: tabel `booking_requests` ada di Neon. Jika integration butuh langkah browser, minta user menyelesaikannya lalu lanjut.
- [ ] **Step 7: Commit** — `feat: add booking_requests table and repository` (pastikan `.env*.local` ada di `.gitignore`)

---

### Task 8: Email dan logika inti `submitBookingCore`

**Files:**
- Create: `src/emails/OwnerNotification.tsx`, `src/emails/GuestConfirmation.tsx`, `src/lib/send-booking-emails.ts`, `src/lib/submit-booking.ts`
- Test: `src/emails/emails.test.tsx`, `src/lib/submit-booking.test.ts`

**Interfaces:**
- Consumes: `buildBookingSchema`, `BookingInput` (Task 3); `generateBookingCode`, `nightsBetween`, `estimateTotal`, `todayInTimeZone` (Task 2); `createBookingRepo`, `isUniqueViolation` (Task 7)
- Produces:
  - `type BookingEmailData = { code; roomName; guestName; guestEmail; guestPhone; checkIn; checkOut; nights; guests; notes?; estTotalFormatted }`
  - `sendBookingEmails(data: BookingEmailData, config: SiteConfig): Promise<void>` — Resend; `from: config.booking.fromEmail`; owner ke `contact.ownerEmail` dengan `replyTo` tamu dan link `https://wa.me/${guestPhone}`; tamu menerima kode booking. Lempar error jika `RESEND_API_KEY` kosong atau Resend mengembalikan `error`.
  - `type BookingResult = { ok: true; bookingCode: string } | { ok: false; fieldErrors?: Record<string, string[]>; message?: string }`
  - `submitBookingCore(raw: Record<string, unknown>, deps: { config: SiteConfig; repo: ReturnType<typeof createBookingRepo>; sendEmails: typeof sendBookingEmails; now: Date; ipHash: string; log: (msg: string, err: unknown) => void }): Promise<BookingResult>`
- Urutan di `submitBookingCore`:
  1. honeypot `website` terisi → `{ ok: true, bookingCode: generateBookingCode() }` tanpa insert (bot tidak diberi tahu)
  2. parse schema → gagal: `{ ok: false, fieldErrors }`
  3. `countRecent(since = now − 1 jam) >= 5` → `{ ok: false, message: copy.booking.errorGeneric }`
  4. insert; jika `isUniqueViolation` ulangi dengan kode baru maksimal 3 kali; error lain → `log` + `{ ok: false, message: copy.booking.errorGeneric }`
  5. `sendEmails` dalam try/catch; error → `log`, tetap lanjut
  6. `{ ok: true, bookingCode }`

- [ ] **Step 1: Install** — `npm i resend @react-email/components @react-email/render`
- [ ] **Step 2: Test yang gagal** (repo PGlite dari Task 7; `sendEmails` = `vi.fn()`)

```ts
it("stores booking and sends emails", async () => { /* ok true; 1 baris di DB; sendEmails dipanggil 1x dengan code yang sama */ });
it("still succeeds when email sending throws", async () => {
  const r = await submitBookingCore(valid, { ...deps, sendEmails: vi.fn().mockRejectedValue(new Error("resend down")) });
  expect(r.ok).toBe(true);
  expect(await countRows()).toBe(1);
  expect(deps.log).toHaveBeenCalled();
});
it("rejects the 6th request within an hour", async () => { /* 5x sukses, ke-6 ok false */ });
it("honeypot returns fake success without insert", async () => { /* ok true; countRows 0; sendEmails tidak dipanggil */ });
it("returns field errors without touching db", async () => { /* guests melebihi capacity → fieldErrors.guests; countRows 0 */ });
it("db failure returns error and sends no email", async () => { /* repo.insert reject → ok false; sendEmails tidak dipanggil */ });
```

Test email: render kedua template dengan `render()` dan pastikan HTML memuat `code`, `roomName`, dan (owner) `https://wa.me/6281234567890`.

- [ ] **Step 3: Jalankan** — FAIL
- [ ] **Step 4: Implementasi**
- [ ] **Step 5: Jalankan** — PASS
- [ ] **Step 6: Commit** — `feat: add booking submission core and email templates`

---

### Task 9: Server Action dan form booking

**Files:**
- Create: `src/app/actions/booking.ts`, `src/components/sections/Booking.tsx`, `src/components/booking/BookingForm.tsx`
- Modify: `src/components/sections/registry.tsx`
- Test: `src/components/booking/BookingForm.test.tsx`

**Interfaces:**
- Consumes: `submitBookingCore`, `BookingResult`, `getDb`, `createBookingRepo`, `sendBookingEmails`, `useBookingSelection`, `nightsBetween`, `estimateTotal`, `formatPrice`
- Produces:
  - `submitBooking(prev: BookingResult | null, formData: FormData): Promise<BookingResult>` (`"use server"`) — `ipHash = sha256(ip + (process.env.IP_HASH_SALT ?? ""))` dengan ip dari header `x-forwarded-for` (nilai pertama); `getDb()` atau Resend env hilang → `log` + `{ ok: false, message: copy.booking.errorGeneric }`
  - `BookingForm({ config, action })` (client) — `useActionState(action, null)`; `action` di-inject supaya bisa dites
- Perilaku form:
  - Select kamar terisi dari `useBookingSelection().roomId`
  - Estimasi tampil saat kamar, check-in, dan check-out valid: `nights × pricePerNight` via `formatPrice`, dengan label `copy.booking.estimate` dan catatan `copy.booking.estimateNote`
  - Input `min` check-in = `todayInTimeZone(config.booking.timeZone)`; `max` jumlah tamu = capacity kamar terpilih
  - Tombol disabled + label `copy.booking.submitting` selama pending
  - Error per field tampil di bawah field (`aria-describedby`); `message` error tampil di atas tombol bersama link WhatsApp `copy.booking.whatsappFallback`
  - Sukses: form diganti panel `copy.booking.success` yang menampilkan `bookingCode`
  - Honeypot `website` disembunyikan secara visual dan dari screen reader (`aria-hidden`, `tabIndex={-1}`, `autoComplete="off"`)

- [ ] **Step 1: Test yang gagal**

```tsx
it("shows estimate for selected room and dates", async () => { /* pilih rooms[0], 2 malam → teks formatPrice(price*2) tampil */ });
it("shows field errors returned by action", async () => {
  const action = vi.fn().mockResolvedValue({ ok: false, fieldErrors: { guests: ["Terlalu banyak tamu"] } });
  /* submit → "Terlalu banyak tamu" tampil */
});
it("shows booking code on success", async () => { /* action resolve { ok: true, bookingCode: "BK-ABCDE" } → "BK-ABCDE" tampil */ });
it("preselects room chosen from room card", async () => { /* selectRoom(rooms[1].id) via provider → select bernilai rooms[1].id */ });
```

- [ ] **Step 2: Jalankan** — FAIL
- [ ] **Step 3: Implementasi**; daftarkan `booking` di registry.
- [ ] **Step 4: Jalankan** — `npm test` PASS
- [ ] **Step 5: Provision Resend (butuh konfirmasi user)** — `npx vercel integration add resend --yes`, `npx vercel env pull .env.local --yes`. Verifikasi domain dilakukan user di dashboard Resend; sebelum itu, uji dengan `fromEmail: "onboarding@resend.dev"` dan email tujuan milik akun Resend sendiri.
- [ ] **Step 6: Uji manual** — `npm run dev`, kirim booking → pesan sukses + kode; baris ada di Neon; email pemilik dan tamu masuk.
- [ ] **Step 7: Commit** — `feat: wire booking form to server action`

---

### Task 10: E2E, CI, dan README

**Files:**
- Create: `e2e/booking.spec.ts`, `playwright.config.ts`, `.github/workflows/ci.yml`, `README.md` (ganti bawaan scaffold)
- Modify: `package.json` (script `"e2e": "playwright test"`, `"prebuild": "npm run validate-config"`)

**Interfaces:**
- Consumes: semua task sebelumnya

- [ ] **Step 1: Install** — `npm i -D @playwright/test` lalu `npx playwright install chromium`
- [ ] **Step 2: Tulis e2e** — buka `/`, klik tombol booking kamar pertama, isi form (email tamu `delivered@resend.dev`, check-in = besok, 2 malam), submit, harapkan teks yang cocok `/BK-[2-9A-HJKMNP-Z]{5}/`. `webServer` di config: `npm run dev`, memakai `.env.local`.
- [ ] **Step 3: Jalankan** — `npm run e2e` → PASS (butuh env Neon dan Resend dari Task 7 dan 9)
- [ ] **Step 4: CI** — workflow pada push/PR: `npm ci`, `npm run validate-config`, `npm run typecheck`, `npm run lint`, `npm test`. E2E tidak dijalankan di CI (butuh secret dan mengirim email sungguhan).
- [ ] **Step 5: README** — isi checklist klien baru dari spec bagian 10, daftar env (`DATABASE_URL`, `RESEND_API_KEY`, `IP_HASH_SALT`), tabel field config ringkas, catatan biaya dari spec bagian 11 (termasuk larangan Vercel Hobby untuk situs komersial).
- [ ] **Step 6: Verifikasi akhir** — `npm run validate-config && npm run typecheck && npm run lint && npm test && npm run build` → semua sukses.
- [ ] **Step 7: Commit** — `chore: add e2e test, CI workflow and template README`
