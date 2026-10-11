import { MapPin } from "lucide-react";
import { Container } from "../ui/Container";
import { Reveal } from "../ui/Reveal";
import type { SectionProps } from "./types";

export function Location({ config }: SectionProps) {
  const { location, copy, brand } = config;

  return (
    <Container className="py-16 sm:py-24">
      <Reveal className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{copy.location.heading}</h2>
          <p className="mt-4 flex gap-2 leading-relaxed text-muted">
            <MapPin aria-hidden className="mt-1 size-4 shrink-0" />
            {location.address}
          </p>
          {location.nearby.length > 0 ? (
            <dl className="mt-8 divide-y divide-line border-y border-line">
              {location.nearby.map((n) => (
                <div key={n.place} className="flex items-baseline justify-between gap-4 py-3.5 text-sm">
                  <dt>{n.place}</dt>
                  <dd className="shrink-0 text-muted">{n.distance}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-surface lg:aspect-auto lg:min-h-[420px]">
          <iframe
            src={location.mapsEmbedUrl}
            title={`${copy.location.heading} ${brand.name}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 size-full border-0 grayscale-[35%]"
          />
        </div>
      </Reveal>
    </Container>
  );
}
