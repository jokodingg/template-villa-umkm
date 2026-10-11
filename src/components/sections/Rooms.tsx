import { formatPrice } from "@/lib/booking";
import { Container } from "../ui/Container";
import { RoomsCarousel, type RoomCard } from "./RoomsCarousel";
import type { SectionProps } from "./types";

export function Rooms({ config }: SectionProps) {
  const { rooms, copy, locale, currency } = config;
  const cards: RoomCard[] = rooms.map((room) => ({
    id: room.id,
    name: room.name,
    description: room.description,
    image: room.images[0],
    price: formatPrice(room.pricePerNight, locale, currency),
    capacity: room.capacity,
    amenities: room.amenities,
  }));

  return (
    <Container className="py-16 sm:py-24">
      <RoomsCarousel cards={cards} copy={copy.rooms} />
    </Container>
  );
}
