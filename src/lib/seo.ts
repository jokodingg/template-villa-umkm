import type { Metadata } from "next";
import type { Config } from "@/config/schema";
import { formatPrice } from "./booking";

export function buildMetadata(config: Config): Metadata {
  const { seo, brand, locale } = config;
  return {
    metadataBase: seo.url ? new URL(seo.url) : undefined,
    title: seo.title,
    description: seo.description,
    openGraph: {
      title: seo.title,
      description: seo.description,
      siteName: brand.name,
      locale: locale.replace("-", "_"),
      type: "website",
      images: [{ url: seo.ogImage, width: 1200, height: 630, alt: brand.name }],
    },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description, images: [seo.ogImage] },
  };
}

export function buildLodgingJsonLd(config: Config): Record<string, unknown> {
  const prices = config.rooms.map((r) => r.pricePerNight);
  const fmt = (n: number) => formatPrice(n, config.locale, config.currency);
  const base = config.seo.url ?? "";
  return {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: config.brand.name,
    description: config.seo.description,
    image: `${base}${config.seo.ogImage}`,
    ...(config.seo.url ? { url: config.seo.url } : {}),
    address: config.location.address,
    telephone: `+${config.contact.whatsapp}`,
    ...(config.contact.email ? { email: config.contact.email } : {}),
    priceRange: `${fmt(Math.min(...prices))} – ${fmt(Math.max(...prices))}`,
    amenityFeature: config.amenities.map((a) => ({ "@type": "LocationFeatureSpecification", name: a.label, value: true })),
  };
}
