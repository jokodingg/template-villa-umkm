import Image from "next/image";
import { Container } from "../ui/Container";
import { Reveal } from "../ui/Reveal";
import type { SectionProps } from "./types";

export function About({ config }: SectionProps) {
  const { about, stats, copy } = config;

  return (
    <Container className="py-16 sm:py-24">
      <Reveal className="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <div className="flex flex-col">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{about.heading}</h2>
          <p className="mt-4 max-w-xl leading-relaxed text-muted">{about.body}</p>

          {about.image ? (
            <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-card">
              <Image src={about.image} alt="" fill sizes="(min-width: 1024px) 600px, 100vw" className="object-cover" />
            </div>
          ) : null}

          {about.partners.length > 0 ? (
            <div className="mt-10 lg:mt-auto lg:pt-12">
              <p className="text-xs text-muted">{copy.about.partnersLabel}</p>
              <ul className="mt-3 flex flex-wrap items-center gap-x-8 gap-y-2">
                {about.partners.map((name) => (
                  <li key={name} className="text-lg font-bold tracking-tight text-fg/45">
                    {name}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        {stats.length > 0 ? (
          <dl className="grid grid-cols-2 gap-x-6 gap-y-10 self-start">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse items-center text-center">
                <dt className="mt-2 max-w-[11rem] text-sm leading-snug text-muted">{stat.label}</dt>
                <dd className="text-5xl font-semibold tracking-tight sm:text-6xl" style={{ fontFamily: "var(--font-heading)" }}>
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </Reveal>
    </Container>
  );
}
