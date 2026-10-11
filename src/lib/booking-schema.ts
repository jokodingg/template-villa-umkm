import { z } from "zod";
import type { Config } from "@/config/schema";
import { nightsBetween, parseDateOnly } from "./booking";

/** Accepts `0812…`, `+62 812…`, `62812…` with spaces or dashes; returns `62…` digits or null. */
export function normalizePhone(raw: string): string | null {
  let digits = raw.replace(/[\s\-+().]/g, "");
  if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
  return /^62\d{8,13}$/.test(digits) ? digits : null;
}

export function buildBookingSchema(config: Config, today: string) {
  const v = config.copy.validation;
  const maxCapacity = Math.max(...config.rooms.map((r) => r.capacity));
  const guestsMessage = (capacity: number) => v.guests.replace("{capacity}", String(capacity));
  const dateField = z.string().refine((s) => !Number.isNaN(parseDateOnly(s)), v.date);

  return z
    .object({
      name: z.string().trim().min(2, v.name).max(100, v.name),
      email: z.string().trim().pipe(z.email(v.email)),
      phone: z.string().transform((raw, ctx) => {
        const phone = normalizePhone(raw);
        if (!phone) {
          ctx.addIssue({ code: "custom", message: v.phone });
          return z.NEVER;
        }
        return phone;
      }),
      roomId: z.string().min(1, v.room),
      checkIn: dateField,
      checkOut: dateField,
      guests: z.coerce.number({ error: guestsMessage(maxCapacity) }).int(guestsMessage(maxCapacity)),
      notes: z
        .string()
        .trim()
        .max(1000, v.notes)
        .optional()
        .transform((s) => (s ? s : undefined)),
      website: z.string().optional(),
    })
    .superRefine((data, ctx) => {
      const room = config.rooms.find((r) => r.id === data.roomId);
      if (!room) {
        ctx.addIssue({ code: "custom", path: ["roomId"], message: v.room });
      }

      if (data.checkIn < today) {
        ctx.addIssue({ code: "custom", path: ["checkIn"], message: v.checkInPast });
      }

      if (nightsBetween(data.checkIn, data.checkOut) < config.booking.minNights) {
        ctx.addIssue({
          code: "custom",
          path: ["checkOut"],
          message: v.minNights.replace("{minNights}", String(config.booking.minNights)),
        });
      }

      const capacity = room?.capacity ?? maxCapacity;
      if (data.guests < 1 || data.guests > capacity) {
        ctx.addIssue({ code: "custom", path: ["guests"], message: guestsMessage(capacity) });
      }
    });
}

export type BookingInput = z.output<ReturnType<typeof buildBookingSchema>>;
