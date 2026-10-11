// @vitest-environment node
import { describe, expect, it } from "vitest";
import { estimateTotal, formatPrice, generateBookingCode, nightsBetween, todayInTimeZone } from "./booking";

describe("booking utilities", () => {
  it("today in Asia/Jakarta is ahead of UTC late evening", () => {
    expect(todayInTimeZone("Asia/Jakarta", new Date("2026-10-12T16:30:00Z"))).toBe("2026-10-12"); // 23:30 WIB
    expect(todayInTimeZone("Asia/Jakarta", new Date("2026-10-12T17:30:00Z"))).toBe("2026-10-13"); // 00:30 WIB
  });

  it("counts nights across month end", () => {
    expect(nightsBetween("2026-10-30", "2026-11-02")).toBe(3);
  });

  it("counts zero or negative nights when check-out is not after check-in", () => {
    expect(nightsBetween("2026-10-12", "2026-10-12")).toBe(0);
    expect(nightsBetween("2026-10-12", "2026-10-10")).toBe(-2);
  });

  it("returns NaN nights for malformed dates", () => {
    expect(nightsBetween("2026-13-40", "2026-10-12")).toBeNaN();
  });

  it("estimates total", () => {
    expect(estimateTotal(650000, 3)).toBe(1950000);
  });

  it("booking code format", () => {
    for (let i = 0; i < 50; i++) {
      expect(generateBookingCode()).toMatch(/^BK-[2-9A-HJKMNP-Z]{5}$/);
    }
  });

  it("formats IDR without decimals", () => {
    expect(formatPrice(650000, "id-ID", "IDR").replace(/\s/g, " ")).toBe("Rp 650.000"); // Intl memakai NBSP
  });
});
