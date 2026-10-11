const DAY_MS = 24 * 60 * 60 * 1000;
const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

/** "Today" as `YYYY-MM-DD` in the given IANA zone, independent of the server's zone. */
export function todayInTimeZone(timeZone: string, now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** Parses `YYYY-MM-DD` to a UTC timestamp, or NaN when it is not a real calendar date. */
export function parseDateOnly(value: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return NaN;
  const [y, m, d] = match.slice(1).map(Number);
  const ts = Date.UTC(y, m - 1, d);
  const back = new Date(ts);
  return back.getUTCFullYear() === y && back.getUTCMonth() === m - 1 && back.getUTCDate() === d ? ts : NaN;
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  return Math.round((parseDateOnly(checkOut) - parseDateOnly(checkIn)) / DAY_MS);
}

export function estimateTotal(pricePerNight: number, nights: number): number {
  return pricePerNight * nights;
}

/** `BK-` plus 5 unambiguous characters. Uses Web Crypto so it also runs in the browser. */
export function generateBookingCode(): string {
  const limit = 256 - (256 % CODE_ALPHABET.length);
  let code = "";
  while (code.length < 5) {
    const [byte] = crypto.getRandomValues(new Uint8Array(1));
    if (byte < limit) code += CODE_ALPHABET[byte % CODE_ALPHABET.length];
  }
  return `BK-${code}`;
}

export function formatPrice(amount: number, locale: string, currency: string): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
