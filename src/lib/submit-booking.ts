import { z } from "zod";
import type { Config } from "@/config/schema";
import { isUniqueViolation, type BookingRepo } from "@/db/booking-repo";
import type { BookingEmailData } from "@/emails/types";
import { estimateTotal, formatPrice, generateBookingCode, nightsBetween, todayInTimeZone } from "./booking";
import { buildBookingSchema } from "./booking-schema";

export type BookingResult =
  | { ok: true; bookingCode: string }
  | { ok: false; fieldErrors?: Record<string, string[]>; message?: string };

export type SubmitBookingDeps = {
  config: Config;
  repo: BookingRepo;
  sendEmails: (data: BookingEmailData, config: Config) => Promise<void>;
  now: Date;
  ipHash: string;
  log: (msg: string, err: unknown) => void;
};

const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 60 * 60 * 1000;
const MAX_CODE_ATTEMPTS = 3;

export async function submitBookingCore(raw: Record<string, unknown>, deps: SubmitBookingDeps): Promise<BookingResult> {
  const { config, repo, now, ipHash, log } = deps;
  const genericError: BookingResult = { ok: false, message: config.copy.booking.errorGeneric };

  // Bots that fill the hidden field get a believable success and nothing is stored.
  if (typeof raw.website === "string" && raw.website.trim() !== "") {
    return { ok: true, bookingCode: generateBookingCode() };
  }

  const parsed = buildBookingSchema(config, todayInTimeZone(config.booking.timeZone, now)).safeParse(raw);
  if (!parsed.success) {
    return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<string, string[]> };
  }
  const input = parsed.data;
  const email = input.email.toLowerCase();
  const room = config.rooms.find((r) => r.id === input.roomId)!;
  const nights = nightsBetween(input.checkIn, input.checkOut);
  const estTotal = estimateTotal(room.pricePerNight, nights);

  try {
    const recent = await repo.countRecent({ email, ipHash, since: new Date(now.getTime() - RATE_WINDOW_MS) });
    if (recent >= RATE_LIMIT) return genericError;
  } catch (err) {
    log("booking: rate limit check failed", err);
    return genericError;
  }

  let bookingCode: string | undefined;
  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS && !bookingCode; attempt++) {
    try {
      const inserted = await repo.insert({
        code: generateBookingCode(),
        roomId: room.id,
        guestName: input.name,
        guestEmail: email,
        guestPhone: input.phone,
        checkIn: input.checkIn,
        checkOut: input.checkOut,
        guests: input.guests,
        notes: input.notes ?? null,
        estTotal,
        ipHash,
        createdAt: now,
      });
      bookingCode = inserted.code;
    } catch (err) {
      if (isUniqueViolation(err) && attempt < MAX_CODE_ATTEMPTS - 1) continue;
      log("booking: insert failed", err);
      return genericError;
    }
  }
  if (!bookingCode) return genericError;

  try {
    await deps.sendEmails(
      {
        code: bookingCode,
        roomName: room.name,
        guestName: input.name,
        guestEmail: email,
        guestPhone: input.phone,
        checkIn: input.checkIn,
        checkOut: input.checkOut,
        nights,
        guests: input.guests,
        notes: input.notes,
        estTotalFormatted: formatPrice(estTotal, config.locale, config.currency),
      },
      config,
    );
  } catch (err) {
    // The booking is already safe in the database; the owner still sees it there.
    log(`booking ${bookingCode}: email failed`, err);
  }

  return { ok: true, bookingCode };
}
