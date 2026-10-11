import { Container } from "../ui/Container";
import { GalleryGrid } from "./GalleryGrid";
import type { SectionProps } from "./types";

export function Gallery({ config }: SectionProps) {
  return (
    <Container className="py-16 sm:py-24">
      <GalleryGrid gallery={config.gallery} copy={config.copy.gallery} />
    </Container>
  );
}
