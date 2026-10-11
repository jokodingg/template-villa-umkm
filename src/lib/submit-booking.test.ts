// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { config } from "@/config";
import { createBookingRepo, type BookingRepo } from "@/db/booking-repo";
import type { Db } from "@/db/client";
import { bookingRequests } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { submitBookingCore, type SubmitBookingDeps } from "./submit-booking";

let db: Db;
let close: () => Promise<void>;
let deps: SubmitBookingDeps;

const now = new Date("2026-10-12T03:00:00Z"); // 10:00 WIB
const room = config.rooms[0];
const valid = {
  name: "Sari",
  email: "Sari@Example.com",
  phone: "0812-3456-7890",
  roomId: room.id,
  checkIn: "2026-10-12",
  checkOut: "2026-10-14",
  guests: "2",
  notes: "",
  website: "",
};

const countRows = async () => (await db.select().from(bookingRequests)).length;

beforeEach(async () => {
  ({ db, close } = await createTestDb());
  deps = {
    config,
    repo: createBookingRepo(db),
    sendEmails: vi.fn().mockResolvedValue(undefined),
    now,
    ipHash: "iphash-1",
    log: vi.fn(),
  };
});
afterEach(async () => {
  await close();
});

describe("submitBookingCore", () => {
  it("stores booking and sends emails", async () => {
    const r = await submitBookingCore(valid, deps);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.bookingCode).toMatch(/^BK-[2-9A-HJKMNP-Z]{5}$/);

    const rows = await db.select().from(bookingRequests);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      code: r.bookingCode,
      guestEmail: "sari@example.com",
      guestPhone: "6281234567890",
      estTotal: room.pricePerNight * 2,
      status: "pending",
      ipHash: "iphash-1",
    });
    expect(deps.sendEmails).toHaveBeenCalledTimes(1);
    expect(vi.mocked(deps.sendEmails).mock.calls[0][0]).toMatchObject({ code: r.bookingCode, roomName: room.name, nights: 2 });
  });

  it("accepts check-in 'today' at 23:30 WIB while UTC is still on the same date", async () => {
    const late = new Date("2026-10-12T16:30:00Z");
    expect((await submitBookingCore(valid, { ...deps, now: late })).ok).toBe(true);
  });

  it("still succeeds when email sending throws", async () => {
    const r = await submitBookingCore(valid, { ...deps, sendEmails: vi.fn().mockRejectedValue(new Error("resend down")) });
    expect(r.ok).toBe(true);
    expect(await countRows()).toBe(1);
    expect(deps.log).toHaveBeenCalled();
  });

  it("rejects the 6th request within an hour", async () => {
    for (let i = 0; i < 5; i++) {
      expect((await submitBookingCore(valid, deps)).ok).toBe(true);
    }
    const sixth = await submitBookingCore(valid, deps);
    expect(sixth).toEqual({ ok: false, message: config.copy.booking.errorGeneric });
    expect(await countRows()).toBe(5);
  });

  it("rate-limits by ip hash even with a different email", async () => {
    for (let i = 0; i < 5; i++) await submitBookingCore({ ...valid, email: `g${i}@example.com` }, deps);
    expect((await submitBookingCore({ ...valid, email: "new@example.com" }, deps)).ok).toBe(false);
  });

  it("honeypot returns fake success without insert", async () => {
    const r = await submitBookingCore({ ...valid, website: "http://spam" }, deps);
    expect(r.ok).toBe(true);
    expect(await countRows()).toBe(0);
    expect(deps.sendEmails).not.toHaveBeenCalled();
  });

  it("returns field errors without touching db", async () => {
    const r = await submitBookingCore({ ...valid, guests: String(room.capacity + 5) }, deps);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.fieldErrors?.guests?.length).toBeGreaterThan(0);
    expect(await countRows()).toBe(0);
  });

  it("db failure returns error and sends no email", async () => {
    const repo: BookingRepo = { ...deps.repo, insert: vi.fn().mockRejectedValue(new Error("db down")) };
    const r = await submitBookingCore(valid, { ...deps, repo });
    expect(r).toEqual({ ok: false, message: config.copy.booking.errorGeneric });
    expect(deps.sendEmails).not.toHaveBeenCalled();
    expect(deps.log).toHaveBeenCalled();
  });

  it("retries with a new code on unique violation", async () => {
    const dupe = Object.assign(new Error("duplicate"), { code: "23505" });
    const insert = vi.fn().mockRejectedValueOnce(dupe).mockImplementation(deps.repo.insert);
    const r = await submitBookingCore(valid, { ...deps, repo: { ...deps.repo, insert } });
    expect(r.ok).toBe(true);
    expect(insert).toHaveBeenCalledTimes(2);
    expect(insert.mock.calls[0][0].code).not.toBe(insert.mock.calls[1][0].code);
  });
});
