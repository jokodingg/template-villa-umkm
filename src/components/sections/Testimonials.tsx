import { Container } from "../ui/Container";
import { Reveal } from "../ui/Reveal";
import type { SectionProps } from "./types";

export function Testimonials({ config }: SectionProps) {
  const { testimonials, copy } = config;
  if (testimonials.length === 0) return null;

  return (
    <Container className="py-16 sm:py-24">
      <Reveal>
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{copy.testimonials.heading}</h2>
        <ul className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
          {testimonials.map((t) => (
            <li key={t.author} className="border-t border-fg pt-6">
              <figure>
                <blockquote className="text-lg leading-relaxed tracking-tight">“{t.quote}”</blockquote>
                <figcaption className="mt-5 text-sm">
                  <span className="font-semibold">{t.author}</span>
                  <span className="text-muted"> · {t.source}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Reveal>
    </Container>
  );
}
