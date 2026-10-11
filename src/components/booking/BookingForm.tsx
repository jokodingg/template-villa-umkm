"use client";

import { Check, MessageCircle } from "lucide-react";
import { startTransition, useActionState, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import type { Config } from "@/config/schema";
import { estimateTotal, formatPrice, nightsBetween, todayInTimeZone } from "@/lib/booking";
import type { BookingResult } from "@/lib/submit-booking";
import { useBookingSelection } from "./BookingSelection";

type BookingAction = (prev: BookingResult | null, formData: FormData) => Promise<BookingResult>;

type Values = {
  name: string;
  email: string;
  phone: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  guests: string;
  notes: string;
};

const EMPTY: Values = { name: "", email: "", phone: "", roomId: "", checkIn: "", checkOut: "", guests: "1", notes: "" };

const noopSubscribe = () => () => {};

/** Today's date in the property's zone. Empty during SSR so the static shell stays deterministic. */
function useToday(timeZone: string) {
  return useSyncExternalStore(
    noopSubscribe,
    () => todayInTimeZone(timeZone),
    () => "",
  );
}

export function BookingForm({ config, action }: { config: Config; action: BookingAction }) {
  const copy = config.copy.booking;
  const [state, dispatch, isPending] = useActionState(action, null);
  const [values, setValues] = useState<Values>(EMPTY);
  const today = useToday(config.booking.timeZone);

  // Follow the room picked on a room card ("adjust state during render" pattern).
  const selection = useBookingSelection();
  const [seenNonce, setSeenNonce] = useState(selection.nonce);
  if (selection.nonce !== seenNonce) {
    setSeenNonce(selection.nonce);
    if (selection.roomId) setValues((v) => ({ ...v, roomId: selection.roomId! }));
  }

  const room = config.rooms.find((r) => r.id === values.roomId);
  const nights = values.checkIn && values.checkOut ? nightsBetween(values.checkIn, values.checkOut) : NaN;
  const estimate = room && nights >= 1 ? estimateTotal(room.pricePerNight, nights) : null;

  const set = (field: keyof Values) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [field]: e.target.value }));

  // Dispatch manually instead of <form action>, so React does not reset the fields on a validation error.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(() => dispatch(formData));
  };

  if (state?.ok) {
    return (
      <div role="status" className="flex h-full flex-col justify-center rounded-card border border-current/15 p-6 sm:p-10">
        <span className="inline-flex size-12 items-center justify-center rounded-pill bg-on-primary text-primary">
          <Check aria-hidden className="size-6" />
        </span>
        <p className="mt-6 text-2xl font-semibold tracking-tight">{copy.success}</p>
        <p className="mt-2 text-sm text-current/70">{copy.successNote}</p>
        <p className="mt-6 font-mono text-3xl font-semibold tracking-wider">{state.bookingCode}</p>
      </div>
    );
  }

  const errors = state && !state.ok ? (state.fieldErrors ?? {}) : {};
  const field = (name: keyof Values, label: string, control: (props: FieldProps) => ReactNode, className = "") => {
    const error = errors[name]?.[0];
    const id = `booking-${name}`;
    return (
      <div className={className}>
        <label htmlFor={id} className="block text-xs text-current/70">
          {label}
        </label>
        {control({
          id,
          name,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error ? `${id}-error` : undefined,
        })}
        {error ? (
          <p id={`${id}-error`} className="mt-1.5 text-xs text-red-300">
            {error}
          </p>
        ) : null}
      </div>
    );
  };

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
      {field("name", copy.name, (p) => (
        <input {...p} type="text" autoComplete="name" required value={values.name} onChange={set("name")} className={INPUT} />
      ), "sm:col-span-2")}
      {field("email", copy.email, (p) => (
        <input {...p} type="email" autoComplete="email" required value={values.email} onChange={set("email")} className={INPUT} />
      ))}
      {field("phone", copy.phone, (p) => (
        <input {...p} type="tel" autoComplete="tel" inputMode="tel" required value={values.phone} onChange={set("phone")} className={INPUT} />
      ))}
      {field("roomId", copy.room, (p) => (
        <select {...p} required value={values.roomId} onChange={set("roomId")} className={`${INPUT} [&>option]:text-black`}>
          <option value="" disabled>
            {copy.roomPlaceholder}
          </option>
          {config.rooms.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} · {formatPrice(r.pricePerNight, config.locale, config.currency)}
            </option>
          ))}
        </select>
      ), "sm:col-span-2")}
      {field("checkIn", copy.checkIn, (p) => (
        <input {...p} type="date" required min={today || undefined} value={values.checkIn} onChange={set("checkIn")} className={INPUT} />
      ))}
      {field("checkOut", copy.checkOut, (p) => (
        <input
          {...p}
          type="date"
          required
          min={values.checkIn || today || undefined}
          value={values.checkOut}
          onChange={set("checkOut")}
          className={INPUT}
        />
      ))}
      {field("guests", copy.guests, (p) => (
        <input
          {...p}
          type="number"
          inputMode="numeric"
          required
          min={1}
          max={room?.capacity}
          value={values.guests}
          onChange={set("guests")}
          className={INPUT}
        />
      ))}
      {field("notes", copy.notes, (p) => (
        <input {...p} type="text" value={values.notes} onChange={set("notes")} className={INPUT} />
      ))}

      {/* Honeypot: hidden from people and assistive tech, bots tend to fill it. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="booking-website">Website</label>
        <input id="booking-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <div className="rounded-brand border border-current/15 p-4 sm:col-span-2" aria-live="polite">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-sm text-current/70">
            {copy.estimate}
            {estimate !== null ? ` · ${nights} ${copy.nights}` : null}
          </span>
          <span className="text-xl font-semibold">
            {estimate !== null ? formatPrice(estimate, config.locale, config.currency) : "–"}
          </span>
        </div>
        <p className="mt-1 text-xs text-current/60">
          {copy.estimateNote}
          {config.booking.maxGuestsNote ? ` ${config.booking.maxGuestsNote}` : null}
        </p>
      </div>

      {state && !state.ok && state.message ? (
        <div role="alert" className="rounded-brand bg-red-500/15 p-4 text-sm sm:col-span-2">
          <p>{state.message}</p>
          <a
            href={`https://wa.me/${config.contact.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 font-medium underline underline-offset-4"
          >
            <MessageCircle aria-hidden className="size-4" />
            {copy.whatsappFallback}
          </a>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex h-14 items-center justify-center rounded-pill bg-on-primary px-8 text-[15px] font-medium text-primary transition-opacity hover:opacity-90 disabled:opacity-60 sm:col-span-2"
      >
        {isPending ? copy.submitting : copy.submit}
      </button>
    </form>
  );
}

type FieldProps = {
  id: string;
  name: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

const INPUT =
  "mt-1.5 block h-12 w-full rounded-brand border border-current/20 bg-white/5 px-4 text-[15px] text-current [color-scheme:dark] placeholder:text-current/40 focus:border-current/60 focus:outline-none aria-invalid:border-red-300";
