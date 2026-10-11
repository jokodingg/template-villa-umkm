import { submitBooking } from "@/app/actions/booking";
import { BookingForm } from "../booking/BookingForm";
import { Container } from "../ui/Container";
import type { SectionProps } from "./types";

export function Booking({ config }: SectionProps) {
  const copy = config.copy.booking;

  return (
    <Container className="py-16 sm:py-24">
      <div className="grid gap-10 rounded-card bg-primary px-5 py-10 text-on-primary sm:px-10 sm:py-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">{copy.heading}</h2>
          <p className="mt-4 max-w-sm leading-relaxed text-current/70">{copy.intro}</p>
        </div>
        <BookingForm config={config} action={submitBooking} />
      </div>
    </Container>
  );
}
