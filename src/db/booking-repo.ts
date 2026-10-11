import { and, count, eq, gte, or } from "drizzle-orm";
import type { Db } from "./client";
import { bookingRequests } from "./schema";

export type NewBookingRow = Omit<typeof bookingRequests.$inferInsert, "id" | "status" | "createdAt"> & {
  /** Defaults to the database clock; pass the request time so rate limiting and inserts agree. */
  createdAt?: Date;
};

export function createBookingRepo(db: Db) {
  return {
    async insert(row: NewBookingRow): Promise<{ code: string }> {
      const [inserted] = await db.insert(bookingRequests).values(row).returning({ code: bookingRequests.code });
      return inserted;
    },

    /** Rows from the same email OR the same ip hash created at or after `since`. */
    async countRecent(opts: { email: string; ipHash: string; since: Date }): Promise<number> {
      const [row] = await db
        .select({ n: count() })
        .from(bookingRequests)
        .where(
          and(
            gte(bookingRequests.createdAt, opts.since),
            or(eq(bookingRequests.guestEmail, opts.email), eq(bookingRequests.ipHash, opts.ipHash)),
          ),
        );
      return Number(row?.n ?? 0);
    },
  };
}

export type BookingRepo = ReturnType<typeof createBookingRepo>;

/** Postgres unique_violation (23505), also when wrapped by the driver or Drizzle. */
export function isUniqueViolation(err: unknown): boolean {
  let current: unknown = err;
  for (let depth = 0; current && depth < 5; depth++) {
    if (typeof current === "object" && "code" in current && (current as { code: unknown }).code === "23505") return true;
    current = typeof current === "object" && "cause" in current ? (current as { cause: unknown }).cause : undefined;
  }
  return false;
}
