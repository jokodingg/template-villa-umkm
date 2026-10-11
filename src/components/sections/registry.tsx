import type { ComponentType, ReactNode } from "react";
import type { Config, SectionKey } from "@/config/schema";
import { Hero } from "./Hero";
import type { SectionProps } from "./types";

const Empty: ComponentType<SectionProps> = () => null;

export const SECTION_COMPONENTS: Record<SectionKey, ComponentType<SectionProps>> = {
  hero: Hero,
  about: Empty,
  rooms: Empty,
  amenities: Empty,
  gallery: Empty,
  testimonials: Empty,
  location: Empty,
  booking: Empty,
};

/** Renders the sections listed in `config.sections`, in that order. Unlisted sections are skipped. */
export function renderSections(config: Config): ReactNode[] {
  return config.sections.map((key) => {
    const Section = SECTION_COMPONENTS[key];
    return (
      <section key={key} id={key}>
        <Section config={config} />
      </section>
    );
  });
}
