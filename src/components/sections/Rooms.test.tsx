import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { config } from "@/config";
import { formatPrice } from "@/lib/booking";
import { BookingSelectionProvider, useBookingSelection } from "../booking/BookingSelection";
import { Rooms } from "./Rooms";

function Probe() {
  return <output data-testid="probe">{useBookingSelection().roomId ?? "none"}</output>;
}

describe("Rooms", () => {
  it("room card shows formatted price and selects room", () => {
    const { container } = render(
      <BookingSelectionProvider>
        <Rooms config={config} />
        <Probe />
      </BookingSelectionProvider>,
    );
    const first = config.rooms[0];
    expect(container.textContent).toContain(formatPrice(first.pricePerNight, config.locale, config.currency));
    fireEvent.click(screen.getAllByRole("button", { name: config.copy.rooms.bookCta })[0]);
    expect(screen.getByTestId("probe")).toHaveTextContent(first.id);
  });

  it("numbers cards in order", () => {
    render(
      <BookingSelectionProvider>
        <Rooms config={config} />
      </BookingSelectionProvider>,
    );
    expect(screen.getByText("01")).toBeInTheDocument();
    expect(screen.getByText(String(config.rooms.length).padStart(2, "0"))).toBeInTheDocument();
  });
});
