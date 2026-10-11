// @vitest-environment node
import { describe, expect, it } from "vitest";
import { config } from "@/config";
import { buildBookingSchema, normalizePhone } from "./booking-schema";

const today = "2026-10-12";
const schema = buildBookingSchema(config, today);
const small = config.rooms.find((r) => r.capacity === 2)!;
const big = config.rooms.find((r) => r.capacity >= 4)!;
const valid = {
  name: "Sari",
  email: "sari@example.com",
  phone: "0812-3456-7890",
  roomId: config.rooms[0].id,
  checkIn: "2026-10-12",
  checkOut: "2026-10-14",
  guests: "2",
};

function errorPaths(input: Record<string, unknown>) {
  const r = schema.safeParse(input);
  return r.success ? [] : r.error.issues.map((i) => i.path.join("."));
}

describe("buildBookingSchema", () => {
  it("accepts check-in today and normalizes phone", () => {
    const r = schema.parse(valid);
    expect(r.phone).toBe("6281234567890");
    expect(r.guests).toBe(2);
    expect(r.notes).toBeUndefined();
  });

  it("normalizes +62 with spaces", () => {
    expect(normalizePhone("+62 812 3456 7890")).toBe("6281234567890");
    expect(normalizePhone("0812-3456-7890")).toBe("6281234567890");
    expect(normalizePhone("12345")).toBeNull();
  });

  it("rejects invalid phone", () => {
    expect(errorPaths({ ...valid, phone: "abc" })).toContain("phone");
  });

  it("rejects past check-in", () => {
    expect(errorPaths({ ...valid, checkIn: "2026-10-11" })).toContain("checkIn");
  });

  it("rejects checkout not after checkin", () => {
    expect(errorPaths({ ...valid, checkOut: valid.checkIn })).toContain("checkOut");
  });

  it("enforces minNights from config", () => {
    const strict = buildBookingSchema({ ...config, booking: { ...config.booking, minNights: 3 } }, today);
    const r = strict.safeParse(valid);
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].message).toContain("3");
  });

  it("rejects guests above room capacity after switching to a smaller room", () => {
    expect(errorPaths({ ...valid, roomId: big.id, guests: String(big.capacity) })).toEqual([]);
    const paths = errorPaths({ ...valid, roomId: small.id, guests: String(big.capacity) });
    expect(paths).toContain("guests");
  });

  it("rejects zero guests", () => {
    expect(errorPaths({ ...valid, guests: "0" })).toContain("guests");
  });

  it("rejects unknown room", () => {
    expect(errorPaths({ ...valid, roomId: "ghost" })).toContain("roomId");
  });

  it("rejects malformed dates", () => {
    expect(errorPaths({ ...valid, checkIn: "12/10/2026" })).toContain("checkIn");
  });
});
