"use client";

import { ArrowLeft, ArrowRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Config } from "@/config/schema";

type GalleryProps = { gallery: Config["gallery"]; copy: Config["copy"]["gallery"] };
type Item = Config["gallery"]["items"][number];

/**
 * Masonry from the reference: column 1 = text + tall photo, column 2 = two stacked photos,
 * column 3 = tall photo + "more" button. Photos past the fourth open only in the lightbox.
 */
export function GalleryGrid({ gallery, copy }: GalleryProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const { items } = gallery;

  const open = (index: number, trigger: HTMLElement) => {
    triggerRef.current = trigger;
    setOpenIndex(index);
  };
  const close = () => {
    setOpenIndex(null);
    triggerRef.current?.focus();
  };

  const tile = (index: number, aspect: string) => {
    const item = items[index];
    if (!item) return null;
    return <Tile key={item.src} item={item} aspect={aspect} onOpen={(el) => open(index, el)} />;
  };

  const hasHiddenItems = items.length > 4;

  return (
    <>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="flex flex-col gap-4">
          <div className="pb-2 md:pb-4">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{gallery.heading}</h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">{gallery.body}</p>
          </div>
          {tile(0, "aspect-[4/3] md:aspect-[4/4.6] md:flex-1")}
        </div>
        <div className="flex flex-col gap-4">
          {tile(1, "aspect-[4/3]")}
          {tile(2, "aspect-[4/3]")}
        </div>
        <div className="flex flex-col gap-4">
          {tile(3, "aspect-[4/3] md:aspect-auto md:flex-1")}
          {gallery.moreHref ? (
            <a
              href={gallery.moreHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-14 items-center justify-center rounded-pill border border-fg/80 text-[15px] font-medium transition-colors hover:bg-fg hover:text-bg"
            >
              {copy.more}
            </a>
          ) : hasHiddenItems ? (
            <button
              type="button"
              onClick={(e) => open(4, e.currentTarget)}
              className="inline-flex h-14 items-center justify-center rounded-pill border border-fg/80 text-[15px] font-medium transition-colors hover:bg-fg hover:text-bg"
            >
              {copy.more}
            </button>
          ) : null}
        </div>
      </div>

      {openIndex !== null ? (
        <Lightbox items={items} index={openIndex} onIndexChange={setOpenIndex} onClose={close} copy={copy} />
      ) : null}
    </>
  );
}

function Tile({ item, aspect, onOpen }: { item: Item; aspect: string; onOpen: (el: HTMLElement) => void }) {
  return (
    <button
      type="button"
      onClick={(e) => onOpen(e.currentTarget)}
      className={`group relative block w-full overflow-hidden rounded-card bg-surface text-left ${aspect}`}
      aria-label={item.caption ?? item.alt}
    >
      <Image
        src={item.src}
        alt={item.alt}
        fill
        sizes="(min-width: 768px) 33vw, 100vw"
        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
      />
      {item.caption ? (
        <>
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-black/55 to-transparent" />
          <span className="absolute right-5 bottom-4 text-sm font-medium text-white underline underline-offset-4">
            {item.caption}
          </span>
        </>
      ) : null}
    </button>
  );
}

function Lightbox({
  items,
  index,
  onIndexChange,
  onClose,
  copy,
}: {
  items: Item[];
  index: number;
  onIndexChange: (i: number) => void;
  onClose: () => void;
  copy: GalleryProps["copy"];
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const item = items[index];
  const go = (delta: number) => onIndexChange((index + delta + items.length) % items.length);

  useEffect(() => {
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onIndexChange((index + 1) % items.length);
      else if (e.key === "ArrowLeft") onIndexChange((index - 1 + items.length) % items.length);
      else if (e.key === "Tab" && dialogRef.current) {
        const focusables = [...dialogRef.current.querySelectorAll<HTMLElement>("button")];
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [index, items.length, onClose, onIndexChange]);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={item.caption ?? item.alt}
      className="fixed inset-0 z-50 flex flex-col bg-black/92 text-white"
    >
      <div className="flex items-center justify-between px-4 py-3 sm:px-6">
        <p className="text-sm text-white/70">
          {index + 1} / {items.length}
          {item.caption ? <span className="ml-3 text-white">{item.caption}</span> : null}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={copy.close}
          className="inline-flex size-11 items-center justify-center rounded-pill border border-white/30 hover:bg-white hover:text-black"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>
      <div className="relative min-h-0 flex-1">
        <Image key={item.src} src={item.src} alt={item.alt} fill sizes="100vw" className="object-contain" />
      </div>
      <div className="flex justify-center gap-3 px-4 py-4">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label={copy.prev}
          className="inline-flex size-12 items-center justify-center rounded-pill border border-white/30 hover:bg-white hover:text-black"
        >
          <ArrowLeft aria-hidden className="size-5" />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label={copy.next}
          className="inline-flex size-12 items-center justify-center rounded-pill bg-white text-black hover:bg-white/85"
        >
          <ArrowRight aria-hidden className="size-5" />
        </button>
      </div>
    </div>
  );
}
