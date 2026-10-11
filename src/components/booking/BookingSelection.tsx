"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type BookingSelection = {
  roomId: string | null;
  /** Increments on every selection, so picking the same room again still re-syncs the form. */
  nonce: number;
  selectRoom: (id: string) => void;
};

const BookingSelectionContext = createContext<BookingSelection | null>(null);

export function BookingSelectionProvider({ children }: { children: ReactNode }) {
  const [selection, setSelection] = useState<{ roomId: string | null; nonce: number }>({ roomId: null, nonce: 0 });

  const selectRoom = useCallback((id: string) => {
    setSelection((prev) => ({ roomId: id, nonce: prev.nonce + 1 }));
    document.getElementById("booking")?.scrollIntoView({ block: "start" });
  }, []);

  const value = useMemo(() => ({ ...selection, selectRoom }), [selection, selectRoom]);
  return <BookingSelectionContext.Provider value={value}>{children}</BookingSelectionContext.Provider>;
}

export function useBookingSelection(): BookingSelection {
  const ctx = useContext(BookingSelectionContext);
  if (!ctx) throw new Error("useBookingSelection must be used inside BookingSelectionProvider");
  return ctx;
}

export function SelectRoomButton({ roomId, label, className = "" }: { roomId: string; label: string; className?: string }) {
  const { selectRoom } = useBookingSelection();
  return (
    <button
      type="button"
      onClick={() => selectRoom(roomId)}
      className={`inline-flex h-10 items-center justify-center rounded-pill bg-primary px-5 text-sm font-medium text-on-primary transition-colors hover:bg-primary/85 ${className}`}
    >
      {label}
    </button>
  );
}
