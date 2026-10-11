// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createBookingRepo, isUniqueViolation, type NewBookingRow } from "./booking-repo";
import type { Db } from "./client";
import { createTestDb } from "./test-db";

let db: Db;
let close: () => Promise<void>;

beforeEach(async () => {
  ({ db, close } = await createTestDb());
});
afterEach(async () => {
  await close();
});

const now = new Date("2026-10-12T10:00:00Z");
const hourAgo = new Date(now.getTime() - 60 * 60 * 1000);
let seq = 0;

function row(overrides: Partial<NewBookingRow> = {}): NewBookingRow {
  seq += 1;
  return {
    code: `BK-T${String(seq).padStart(4, "0")}`,
    roomId: "deluxe-suite",
    guestName: "Sari",
    guestEmail: "sari@example.com",
    guestPhone: "6281234567890",
    checkIn: "2026-10-12",
    checkOut: "2026-10-14",
    guests: 2,
    estTotal: 2500000,
    ipHash: "h0",
    createdAt: now,
    ...overrides,
  };
}

describe("booking repo", () => {
  it("inserts and counts recent by email or ip", async () => {
    const repo = createBookingRepo(db);
    await repo.insert(row({ guestEmail: "a@x.com", ipHash: "h1" }));
    await repo.insert(row({ guestEmail: "b@x.com", ipHash: "h1" }));
    expect(await repo.countRecent({ email: "a@x.com", ipHash: "zz", since: hourAgo })).toBe(1);
    expect(await repo.countRecent({ email: "c@x.com", ipHash: "h1", since: hourAgo })).toBe(2);
  });

  it("ignores rows older than since", async () => {
    const repo = createBookingRepo(db);
    await repo.insert(row({ guestEmail: "old@x.com", createdAt: new Date(hourAgo.getTime() - 1000) }));
    expect(await repo.countRecent({ email: "old@x.com", ipHash: "zz", since: hourAgo })).toBe(0);
  });

  it("returns the inserted code", async () => {
    const repo = createBookingRepo(db);
    expect(await repo.insert(row({ code: "BK-ABCDE" }))).toEqual({ code: "BK-ABCDE" });
  });

  it("duplicate code is a unique violation", async () => {
    const repo = createBookingRepo(db);
    await repo.insert(row({ code: "BK-DUPE2" }));
    const err = await repo.insert(row({ code: "BK-DUPE2" })).catch((e: unknown) => e);
    expect(isUniqueViolation(err)).toBe(true);
    expect(isUniqueViolation(new Error("other"))).toBe(false);
  });
});
