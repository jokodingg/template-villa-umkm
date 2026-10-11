import fs from "node:fs";
import path from "node:path";
import type { SiteConfig } from "@/config/schema";

/** Every image path the config points at, in config order. */
export function collectImagePaths(config: SiteConfig): string[] {
  return [
    config.brand.logo,
    config.hero.image,
    config.about.image,
    ...config.rooms.flatMap((room) => room.images),
    ...config.gallery.items.map((item) => item.src),
    config.seo.ogImage,
  ].filter((p): p is string => Boolean(p));
}

export function findMissingImages(config: SiteConfig, publicDir: string): string[] {
  const missing = collectImagePaths(config).filter((p) => !fs.existsSync(path.join(publicDir, p)));
  return [...new Set(missing)];
}
