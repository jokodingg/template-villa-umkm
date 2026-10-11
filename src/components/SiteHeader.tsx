"use client";

import { Menu, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Config } from "@/config/schema";
import { Container } from "./ui/Container";

type SiteHeaderProps = {
  brand: Config["brand"];
  nav: Config["nav"];
  copy: Config["copy"]["nav"];
};

export function SiteHeader({ brand, nav, copy }: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = useCallback(() => {
    setOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors ${scrolled ? "border-b border-line bg-bg/95 backdrop-blur" : "bg-bg"}`}
    >
      <Container className="flex h-16 items-center justify-between">
        <a href="#" className="flex items-center gap-2 text-lg font-semibold tracking-tight" style={{ fontFamily: "var(--font-heading)" }}>
          {brand.logo ? (
            // eslint-disable-next-line @next/next/no-img-element -- logo size is unknown and tiny
            <img src={brand.logo} alt={brand.name} className="h-8 w-auto" />
          ) : (
            brand.name
          )}
        </a>

        <nav aria-label="Utama" className="hidden md:block">
          <ul className="flex items-center gap-8 text-[13px]">
            {nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="text-fg/80 transition-colors hover:text-fg">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <button
          ref={menuButtonRef}
          type="button"
          className="inline-flex h-10 items-center gap-2 rounded-pill border border-line px-4 text-sm md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(true)}
        >
          <Menu aria-hidden className="size-4" />
          {copy.menu}
        </button>
      </Container>

      {open ? <MobileMenu nav={nav} copy={copy} onClose={closeMenu} /> : null}
    </header>
  );
}

function MobileMenu({ nav, copy, onClose }: { nav: Config["nav"]; copy: Config["copy"]["nav"]; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const focusables = () => [...panel.querySelectorAll<HTMLElement>("a[href], button")];
    focusables()[0]?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden />
      <div
        ref={panelRef}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label={copy.menu}
        className="absolute inset-x-3 top-3 rounded-card bg-bg p-5 shadow-xl"
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-10 items-center justify-center rounded-pill border border-line"
            aria-label={copy.close}
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>
        <ul className="mt-2 divide-y divide-line">
          {nav.map((item) => (
            <li key={item.href}>
              <a href={item.href} onClick={onClose} className="block py-4 text-xl font-medium">
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
