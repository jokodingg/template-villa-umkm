import { icons } from "lucide-react";
import { Container } from "../ui/Container";
import { Reveal } from "../ui/Reveal";
import type { SectionProps } from "./types";

export function Amenities({ config }: SectionProps) {
  const { amenities, copy } = config;

  return (
    <Container className="py-8 sm:py-12">
      <Reveal className="rounded-card bg-primary px-6 py-10 text-on-primary sm:px-10 sm:py-14">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_2fr] lg:gap-16">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{copy.amenities.heading}</h2>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
            {amenities.map((item) => {
              const Icon = icons[item.icon as keyof typeof icons];
              return (
                <li key={item.label} className="flex items-center gap-3">
                  <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-pill border border-current/25">
                    <Icon aria-hidden className="size-5" strokeWidth={1.5} />
                  </span>
                  <span className="text-sm leading-snug sm:text-[15px]">{item.label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </Reveal>
    </Container>
  );
}
