// @vitest-environment node
import { describe, expect, it } from "vitest";
import { siteConfigSchema } from "./schema";
import { siteConfig } from "./site.config";

function issuePaths(input: unknown) {
  const result = siteConfigSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((i) => i.path);
}

describe("siteConfigSchema", () => {
  it("accepts the sample config", () => {
    const result = siteConfigSchema.safeParse(siteConfig);
    expect(result.error?.issues ?? []).toEqual([]);
    expect(result.success).toBe(true);
  });

  it("applies booking defaults", () => {
    const { booking, ...rest } = siteConfig;
    const parsed = siteConfigSchema.parse({ ...rest, booking: { fromEmail: booking.fromEmail } });
    expect(parsed.booking.minNights).toBe(1);
    expect(parsed.booking.timeZone).toBe("Asia/Jakarta");
  });

  it("rejects duplicate room ids", () => {
    const room = siteConfig.rooms[0];
    expect(issuePaths({ ...siteConfig, rooms: [room, { ...room }] })).toContainEqual(["rooms"]);
  });

  it("rejects whatsapp not starting with 62", () => {
    const contact = { ...siteConfig.contact, whatsapp: "081234567890" };
    expect(issuePaths({ ...siteConfig, contact })).toContainEqual(["contact", "whatsapp"]);
  });

  it("rejects unknown lucide icon", () => {
    const amenities = [{ icon: "NotAnIcon", label: "x" }];
    expect(issuePaths({ ...siteConfig, amenities })).toContainEqual(["amenities", 0, "icon"]);
  });

  it("rejects unknown section key", () => {
    expect(siteConfigSchema.safeParse({ ...siteConfig, sections: ["hero", "blog"] }).success).toBe(false);
  });

  it("rejects duplicate section keys", () => {
    expect(siteConfigSchema.safeParse({ ...siteConfig, sections: ["hero", "hero"] }).success).toBe(false);
  });

  it("rejects font outside FONT_KEYS", () => {
    const theme = { ...siteConfig.theme, fontHeading: "comic-sans" };
    expect(siteConfigSchema.safeParse({ ...siteConfig, theme }).success).toBe(false);
  });

  it("rejects more than 4 stats", () => {
    const stats = Array.from({ length: 5 }, () => siteConfig.stats[0]);
    expect(issuePaths({ ...siteConfig, stats })).toContainEqual(["stats"]);
  });

  it("rejects invalid time zone", () => {
    const booking = { ...siteConfig.booking, timeZone: "Mars/Olympus" };
    expect(issuePaths({ ...siteConfig, booking })).toContainEqual(["booking", "timeZone"]);
  });
});
