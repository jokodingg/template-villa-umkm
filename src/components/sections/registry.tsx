import type { ComponentType, ReactNode } from "react";
import type { Config, SectionKey } from "@/config/schema";
import { About } from "./About";
import { Booking } from "./Booking";
import { Amenities } from "./Amenities";
import { Gallery } from "./Gallery";
import { Hero } from "./Hero";
import { Location } from "./Location";
import { Rooms } from "./Rooms";
import { Testimonials } from "./Testimonials";
import type { SectionProps } from "./types";

export const SECTION_COMPONENTS: Record<SectionKey, ComponentType<SectionProps>> = {
  hero: Hero,
  about: About,
  rooms: Rooms,
  amenities: Amenities,
  gallery: Gallery,
  testimonials: Testimonials,
  location: Location,
  booking: Booking,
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
