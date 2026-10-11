import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { config } from "@/config";
import { formatPrice } from "@/lib/booking";
import type { BookingResult } from "@/lib/submit-booking";
import { BookingForm } from "./BookingForm";
import { BookingSelectionProvider, SelectRoomButton } from "./BookingSelection";

const b = config.copy.booking;

function setup(action = vi.fn<(prev: BookingResult | null, fd: FormData) => Promise<BookingResult>>()) {
  const utils = render(
    <BookingSelectionProvider>
      <SelectRoomButton roomId={config.rooms[1].id} label="pick-second" />
      <BookingForm config={config} action={action} />
    </BookingSelectionProvider>,
  );
  return { ...utils, action };
}

function fill() {
  fireEvent.change(screen.getByLabelText(b.name), { target: { value: "Sari" } });
  fireEvent.change(screen.getByLabelText(b.email), { target: { value: "sari@example.com" } });
  fireEvent.change(screen.getByLabelText(b.phone), { target: { value: "081234567890" } });
  fireEvent.change(screen.getByLabelText(b.room), { target: { value: config.rooms[0].id } });
  fireEvent.change(screen.getByLabelText(b.checkIn), { target: { value: "2030-01-10" } });
  fireEvent.change(screen.getByLabelText(b.checkOut), { target: { value: "2030-01-12" } });
}

describe("BookingForm", () => {
  it("shows estimate for selected room and dates", () => {
    const { container } = setup();
    fill();
    const price = formatPrice(config.rooms[0].pricePerNight * 2, config.locale, config.currency);
    expect(container.textContent).toContain(price);
    expect(container.textContent).toContain(`2 ${b.nights}`);
  });

  it("shows field errors returned by action and keeps typed values", async () => {
    const action = vi.fn().mockResolvedValue({ ok: false, fieldErrors: { guests: ["Terlalu banyak tamu"] } });
    setup(action);
    fill();
    fireEvent.click(screen.getByRole("button", { name: b.submit }));
    expect(await screen.findByText("Terlalu banyak tamu")).toBeInTheDocument();
    expect(screen.getByLabelText(b.guests)).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText(b.name)).toHaveValue("Sari");
    const fd = action.mock.calls[0][1] as FormData;
    expect(fd.get("roomId")).toBe(config.rooms[0].id);
    expect(fd.get("website")).toBe("");
  });

  it("shows generic error with WhatsApp fallback", async () => {
    setup(vi.fn().mockResolvedValue({ ok: false, message: b.errorGeneric }));
    fill();
    fireEvent.click(screen.getByRole("button", { name: b.submit }));
    expect(await screen.findByRole("alert")).toHaveTextContent(b.errorGeneric);
    expect(screen.getByRole("link", { name: b.whatsappFallback })).toHaveAttribute("href", `https://wa.me/${config.contact.whatsapp}`);
  });

  it("shows booking code on success", async () => {
    setup(vi.fn().mockResolvedValue({ ok: true, bookingCode: "BK-ABCDE" }));
    fill();
    fireEvent.click(screen.getByRole("button", { name: b.submit }));
    expect(await screen.findByText("BK-ABCDE")).toBeInTheDocument();
    expect(screen.getByText(b.success)).toBeInTheDocument();
  });

  it("preselects room chosen from room card", () => {
    setup();
    fireEvent.change(screen.getByLabelText(b.room), { target: { value: config.rooms[0].id } });
    fireEvent.click(screen.getByRole("button", { name: "pick-second" }));
    expect(screen.getByLabelText(b.room)).toHaveValue(config.rooms[1].id);
    fireEvent.change(screen.getByLabelText(b.room), { target: { value: config.rooms[0].id } });
    fireEvent.click(screen.getByRole("button", { name: "pick-second" }));
    expect(screen.getByLabelText(b.room)).toHaveValue(config.rooms[1].id);
  });

  it("limits guests to the chosen room's capacity", () => {
    setup();
    fireEvent.change(screen.getByLabelText(b.room), { target: { value: config.rooms[0].id } });
    expect(screen.getByLabelText(b.guests)).toHaveAttribute("max", String(config.rooms[0].capacity));
  });
});
