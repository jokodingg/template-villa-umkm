// @vitest-environment node
import { render } from "@react-email/render";
import { describe, expect, it } from "vitest";
import { config } from "@/config";
import { GuestConfirmation } from "./GuestConfirmation";
import { OwnerNotification } from "./OwnerNotification";
import type { BookingEmailData } from "./types";

const data: BookingEmailData = {
  code: "BK-ABCDE",
  roomName: config.rooms[0].name,
  guestName: "Sari",
  guestEmail: "sari@example.com",
  guestPhone: "6289876543210",
  checkIn: "2026-10-12",
  checkOut: "2026-10-14",
  nights: 2,
  guests: 2,
  notes: "Datang malam",
  estTotalFormatted: "Rp 2.500.000",
};

describe("booking emails", () => {
  it("owner email has code, room, guest contact and a WhatsApp link", async () => {
    const html = await render(<OwnerNotification data={data} config={config} />);
    expect(html).toContain("BK-ABCDE");
    expect(html).toContain(data.roomName);
    expect(html).toContain("https://wa.me/6289876543210");
    expect(html).toContain("sari@example.com");
    expect(html).toContain("Datang malam");
  });

  it("guest email has code and room but not the owner's guest-contact block", async () => {
    const html = await render(<GuestConfirmation data={data} config={config} />);
    expect(html).toContain("BK-ABCDE");
    expect(html).toContain(data.roomName);
    expect(html).toContain("Sari");
    expect(html).not.toContain("https://wa.me/6289876543210");
  });
});
