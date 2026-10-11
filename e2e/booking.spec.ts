import { expect, test } from "@playwright/test";
import { config } from "../src/config";
import { todayInTimeZone } from "../src/lib/booking";

function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

test("guest books the first room and sees a booking code", async ({ page }) => {
  const b = config.copy.booking;
  const tomorrow = addDays(todayInTimeZone(config.booking.timeZone), 1);

  await page.goto("/");
  await page.getByRole("button", { name: config.copy.rooms.bookCta }).first().click();
  await expect(page.getByLabel(b.room)).toHaveValue(config.rooms[0].id);

  await page.getByLabel(b.name).fill("E2E Tamu");
  // Resend's test inbox: accepted and never delivered to a real person.
  await page.getByLabel(b.email).fill("delivered@resend.dev");
  await page.getByLabel(b.phone).fill("0812-3456-7890");
  await page.getByLabel(b.checkIn).fill(tomorrow);
  await page.getByLabel(b.checkOut).fill(addDays(tomorrow, 2));
  await page.getByLabel(b.guests).fill("1");
  await page.getByRole("button", { name: b.submit }).click();

  await expect(page.getByText(/BK-[2-9A-HJKMNP-Z]{5}/)).toBeVisible({ timeout: 20_000 });
});
