import { icons } from "lucide-react";
import { z } from "zod";
import { FONT_KEYS } from "./font-keys";

export const SECTION_KEYS = [
  "hero",
  "about",
  "rooms",
  "amenities",
  "gallery",
  "testimonials",
  "location",
  "booking",
] as const;

export type SectionKey = (typeof SECTION_KEYS)[number];

const text = z.string().trim().min(1);
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Harus warna hex #rrggbb");
const imagePath = z.string().regex(/^\/.+\.(jpe?g|png|webp|avif|svg)$/i, "Harus path gambar di public/, mis. /images/hero.jpg");
const link = z.object({ label: text, href: text });

function isValidTimeZone(tz: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

const roomSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, "Hanya huruf kecil, angka, dan tanda -"),
  name: text,
  description: text,
  pricePerNight: z.number().int().positive(),
  capacity: z.number().int().min(1),
  images: z.array(imagePath).min(1),
  amenities: z.array(text).default([]),
});

const copySchema = z.object({
  nav: z.object({ menu: text, close: text }),
  about: z.object({ partnersLabel: text }),
  rooms: z.object({
    heading: text,
    perNight: text,
    guests: text,
    bookCta: text,
    prev: text,
    next: text,
  }),
  amenities: z.object({ heading: text }),
  booking: z.object({
    heading: text,
    intro: text,
    name: text,
    email: text,
    phone: text,
    room: text,
    roomPlaceholder: text,
    checkIn: text,
    checkOut: text,
    guests: text,
    notes: text,
    estimate: text,
    estimateNote: text,
    nights: text,
    submit: text,
    submitting: text,
    success: text,
    successNote: text,
    errorGeneric: text,
    whatsappFallback: text,
  }),
  validation: z.object({
    name: text,
    email: text,
    phone: text,
    room: text,
    date: text,
    checkInPast: text,
    /** `{minNights}` is replaced with `booking.minNights`. */
    minNights: text,
    /** `{capacity}` is replaced with the chosen room's capacity. */
    guests: text,
    notes: text,
  }),
  /** `{code}`, `{room}` and `{name}` are filled in per booking. */
  email: z.object({
    ownerSubject: text,
    ownerIntro: text,
    guestSubject: text,
    guestIntro: text,
    codeLabel: text,
    chatGuest: text,
    guestFooter: text,
  }),
  gallery: z.object({ close: text, next: text, prev: text, more: text }),
  testimonials: z.object({ heading: text }),
  location: z.object({ heading: text }),
  footer: z.object({ rights: text, contact: text, whatsapp: text }),
});

export const siteConfigSchema = z
  .object({
    brand: z.object({ name: text, logo: imagePath.optional() }),
    theme: z.object({
      primary: hexColor,
      accent: hexColor,
      background: hexColor,
      foreground: hexColor,
      fontHeading: z.enum(FONT_KEYS),
      fontBody: z.enum(FONT_KEYS),
      radius: z.enum(["none", "sm", "md", "lg", "full"]),
    }),
    locale: text,
    currency: z.string().regex(/^[A-Z]{3}$/),
    nav: z.array(link),
    hero: z.object({
      title: z.array(text).min(1),
      subtitle: text,
      image: imagePath,
      ctaPrimary: link,
      ctaSecondary: link.optional(),
      footnote: text.optional(),
    }),
    stats: z.array(z.object({ value: text, label: text })).max(4),
    about: z.object({
      heading: text,
      body: text,
      image: imagePath.optional(),
      partners: z.array(text).default([]),
    }),
    rooms: z.array(roomSchema).min(1),
    amenities: z.array(
      z.object({
        icon: z.string().refine((name) => name in icons, "Bukan nama ikon lucide-react"),
        label: text,
      }),
    ),
    gallery: z.object({
      heading: text,
      body: text,
      items: z.array(z.object({ src: imagePath, alt: text, caption: text.optional() })).min(1),
      moreHref: text.optional(),
    }),
    testimonials: z.array(z.object({ quote: text, author: text, source: text })),
    location: z.object({
      address: text,
      mapsEmbedUrl: z.url(),
      nearby: z.array(z.object({ place: text, distance: text })),
    }),
    contact: z.object({
      ownerEmail: z.email(),
      whatsapp: z.string().regex(/^62\d{8,13}$/, "Format 62xxxxxxxxxx tanpa + atau spasi"),
      instagram: z.url().optional(),
      email: z.email().optional(),
    }),
    booking: z.object({
      fromEmail: text,
      minNights: z.number().int().min(1).default(1),
      timeZone: z.string().refine(isValidTimeZone, "Zona waktu IANA tidak dikenal").default("Asia/Jakarta"),
      maxGuestsNote: text.optional(),
    }),
    sections: z
      .array(z.enum(SECTION_KEYS))
      .min(1)
      .refine((keys) => new Set(keys).size === keys.length, "Section tidak boleh duplikat"),
    seo: z.object({
      title: text,
      description: text,
      ogImage: imagePath,
      url: z.url().optional(),
    }),
    copy: copySchema,
  })
  .superRefine((config, ctx) => {
    const ids = config.rooms.map((r) => r.id);
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    if (dupes.length > 0) {
      ctx.addIssue({ code: "custom", path: ["rooms"], message: `ID kamar duplikat: ${[...new Set(dupes)].join(", ")}` });
    }
  });

/** Shape the client edits in `site.config.ts` (defaults optional). */
export type SiteConfig = z.input<typeof siteConfigSchema>;
/** Shape after parsing, with defaults filled in. Components read this. */
export type Config = z.output<typeof siteConfigSchema>;
export type Room = Config["rooms"][number];
