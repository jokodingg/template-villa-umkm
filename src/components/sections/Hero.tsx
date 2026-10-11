import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { Button } from "../ui/Button";
import { Container } from "../ui/Container";
import type { SectionProps } from "./types";

export function Hero({ config }: SectionProps) {
  const { hero, brand } = config;

  return (
    <Container className="pt-2 pb-16 sm:pb-24">
      <div className="relative">
        <div className="relative h-[clamp(540px,78svh,760px)] overflow-hidden rounded-card bg-fg">
          <Image
            src={hero.image}
            alt={brand.name}
            fill
            priority
            sizes="(min-width: 1200px) 1152px, 100vw"
            className="object-cover"
          />
          <div aria-hidden className="absolute inset-0 bg-linear-to-tr from-black/75 via-black/35 to-black/0" />

          <div className="absolute inset-x-0 bottom-0 px-6 pb-28 text-white sm:px-10 sm:pb-32 lg:pb-36">
            <h1 className="max-w-3xl text-4xl leading-[1.05] font-semibold tracking-tight sm:text-6xl lg:text-7xl">
              {hero.title.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/85 sm:text-base">{hero.subtitle}</p>
            {hero.ctaSecondary || hero.footnote ? (
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                {hero.ctaSecondary ? (
                  <Button href={hero.ctaSecondary.href} variant="outline-light">
                    {hero.ctaSecondary.label}
                  </Button>
                ) : null}
                {hero.footnote ? <p className="text-sm text-white/70">{hero.footnote}</p> : null}
              </div>
            ) : null}
          </div>
        </div>

        {/* White tab cut into the card's bottom-left corner, holding the primary CTA. */}
        <div className="absolute bottom-0 left-0 w-[calc(100%-3.5rem)] rounded-tr-card bg-bg pt-3 pr-3 sm:w-auto sm:pt-4 sm:pr-4">
          <span aria-hidden className="notch-corner bottom-full left-0" />
          <span aria-hidden className="notch-corner bottom-0 left-full" />
          <Button href={hero.ctaPrimary.href} size="lg" className="w-full sm:w-auto sm:min-w-[340px]" icon={<ArrowRight aria-hidden className="size-4" />}>
            {hero.ctaPrimary.label}
          </Button>
        </div>
      </div>
    </Container>
  );
}
