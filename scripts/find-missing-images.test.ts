// @vitest-environment node
import path from "node:path";
import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site.config";
import { findMissingImages } from "./find-missing-images";

const publicDir = path.resolve("public");

describe("findMissingImages", () => {
  it("lists image paths missing from public dir", () => {
    const cfg = { ...siteConfig, hero: { ...siteConfig.hero, image: "/images/nope.jpg" } };
    expect(findMissingImages(cfg, publicDir)).toEqual(["/images/nope.jpg"]);
  });

  it("checks room, gallery, logo and og images", () => {
    const cfg = {
      ...siteConfig,
      brand: { ...siteConfig.brand, logo: "/images/logo.png" },
      rooms: [{ ...siteConfig.rooms[0], images: ["/images/room-x.jpg"] }],
      gallery: { ...siteConfig.gallery, items: [{ src: "/images/g-x.jpg", alt: "x" }] },
      seo: { ...siteConfig.seo, ogImage: "/images/og-x.jpg" },
    };
    expect(findMissingImages(cfg, publicDir)).toEqual([
      "/images/logo.png",
      "/images/room-x.jpg",
      "/images/g-x.jpg",
      "/images/og-x.jpg",
    ]);
  });

  it("returns [] for the sample config", () => {
    expect(findMissingImages(siteConfig, publicDir)).toEqual([]);
  });
});
