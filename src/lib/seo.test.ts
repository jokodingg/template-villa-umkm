// @vitest-environment node
import { describe, expect, it } from "vitest";
import { config } from "@/config";
import { formatPrice } from "./booking";
import { buildLodgingJsonLd, buildMetadata } from "./seo";

describe("seo", () => {
  it("json-ld uses LodgingBusiness with price range from rooms", () => {
    const ld = buildLodgingJsonLd(config);
    expect(ld["@type"]).toBe("LodgingBusiness");
    const prices = config.rooms.map((r) => r.pricePerNight);
    const fmt = (n: number) => formatPrice(n, config.locale, config.currency);
    expect(ld.priceRange).toBe(`${fmt(Math.min(...prices))} – ${fmt(Math.max(...prices))}`);
    expect(ld.name).toBe(config.brand.name);
    expect(ld.telephone).toBe(`+${config.contact.whatsapp}`);
    expect(ld.address).toBe(config.location.address);
  });

  it("metadata takes title, description and og image from config", () => {
    const meta = buildMetadata(config);
    expect(meta.title).toBe(config.seo.title);
    expect(meta.description).toBe(config.seo.description);
    expect(JSON.stringify(meta.openGraph)).toContain(config.seo.ogImage);
  });
});
