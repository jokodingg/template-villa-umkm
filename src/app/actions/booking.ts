"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { config } from "@/config";
import { createBookingRepo } from "@/db/booking-repo";
import { getDb } from "@/db/client";
import { sendBookingEmails } from "@/lib/send-booking-emails";
import { submitBookingCore, type BookingResult } from "@/lib/submit-booking";

function log(msg: string, err: unknown) {
  console.error(`[booking] ${msg}`, err);
}

export async function submitBooking(_prev: BookingResult | null, formData: FormData): Promise<BookingResult> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const ipHash = createHash("sha256")
    .update(ip + (process.env.IP_HASH_SALT ?? ""))
    .digest("hex");

  let repo;
  try {
    if (!process.env.RESEND_API_KEY) throw new Error("RESEND_API_KEY is not set");
    repo = createBookingRepo(getDb());
  } catch (err) {
    // No mock fallback: a misconfigured deploy must be visible, not silently drop bookings.
    log("environment is not configured", err);
    return { ok: false, message: config.copy.booking.errorGeneric };
  }

  return submitBookingCore(Object.fromEntries(formData), {
    config,
    repo,
    sendEmails: sendBookingEmails,
    now: new Date(),
    ipHash,
    log,
  });
}
