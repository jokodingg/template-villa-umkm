import { date, index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const bookingRequests = pgTable(
  "booking_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code").notNull().unique(),
    /** Refers to `config.rooms[].id`; rooms are content, not data. */
    roomId: text("room_id").notNull(),
    guestName: text("guest_name").notNull(),
    guestEmail: text("guest_email").notNull(),
    guestPhone: text("guest_phone").notNull(),
    checkIn: date("check_in", { mode: "string" }).notNull(),
    checkOut: date("check_out", { mode: "string" }).notNull(),
    guests: integer("guests").notNull(),
    notes: text("notes"),
    /** In the currency's smallest unit used by the site (rupiah). */
    estTotal: integer("est_total").notNull(),
    /** `pending` for now; reserved for a future availability feature. */
    status: text("status").notNull().default("pending"),
    /** sha256 of the client IP plus salt; never the raw IP. */
    ipHash: text("ip_hash").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("booking_requests_email_created_idx").on(t.guestEmail, t.createdAt),
    index("booking_requests_ip_created_idx").on(t.ipHash, t.createdAt),
  ],
);

export type BookingRow = typeof bookingRequests.$inferSelect;
