"use client";

import { ArrowLeft, ArrowRight, Users } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Config } from "@/config/schema";
import { SelectRoomButton } from "../booking/BookingSelection";

export type RoomCard = {
  id: string;
  name: string;
  description: string;
  image: string;
  price: string;
  capacity: number;
  amenities: string[];
};

export function RoomsCarousel({ cards, copy }: { cards: RoomCard[]; copy: Config["copy"]["rooms"] }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const update = () =>
      setEdges({
        start: track.scrollLeft <= 4,
        end: track.scrollLeft + track.clientWidth >= track.scrollWidth - 4,
      });
    update();
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      track.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const scroll = (dir: 1 | -1) => {
    const track = trackRef.current;
    const card = track?.querySelector("li");
    if (!track || !card) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({ left: dir * (card.clientWidth + 16), behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <>
      <div className="flex items-end justify-between gap-6">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{copy.heading}</h2>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => scroll(-1)}
            disabled={edges.start}
            aria-label={copy.prev}
            className="inline-flex size-11 items-center justify-center rounded-pill border border-fg/70 transition-colors hover:bg-fg hover:text-bg disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-fg"
          >
            <ArrowLeft aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll(1)}
            disabled={edges.end}
            aria-label={copy.next}
            className="inline-flex size-11 items-center justify-center rounded-pill bg-primary text-on-primary transition-colors hover:bg-primary/85 disabled:opacity-30"
          >
            <ArrowRight aria-hidden className="size-4" />
          </button>
        </div>
      </div>

      <ul
        ref={trackRef}
        className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6"
      >
        {cards.map((card, i) => (
          <li key={card.id} className="w-[78%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-3rem)/4)]">
            <article className="flex h-full flex-col">
              <div className="relative aspect-[4/3.4] overflow-hidden rounded-card bg-surface">
                <Image src={card.image} alt={card.name} fill sizes="(min-width: 1024px) 280px, (min-width: 640px) 50vw, 78vw" className="object-cover" />
                <span className="absolute top-3 left-4 text-sm font-semibold text-white [text-shadow:0_1px_6px_rgb(0_0_0/0.5)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-semibold tracking-tight">{card.name}</h3>
              <p className="mt-1 text-sm leading-snug text-muted">{card.description}</p>
              {card.amenities.length > 0 ? (
                <p className="mt-2 text-xs text-muted">{card.amenities.join(" · ")}</p>
              ) : null}
              <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                <div>
                  <p className="text-base font-semibold">
                    {card.price} <span className="text-xs font-normal text-muted">{copy.perNight}</span>
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                    <Users aria-hidden className="size-3.5" />
                    {card.capacity} {copy.guests}
                  </p>
                </div>
                <SelectRoomButton roomId={card.id} label={copy.bookCta} />
              </div>
            </article>
          </li>
        ))}
      </ul>
    </>
  );
}
