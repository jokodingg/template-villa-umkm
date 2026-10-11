import { Body, Container, Head, Heading, Html, Link, Preview, Text } from "@react-email/components";
import type { Config } from "@/config/schema";
import { BookingDetails } from "./BookingDetails";
import { fillTemplate, type BookingEmailData } from "./types";

export function GuestConfirmation({ data, config }: { data: BookingEmailData; config: Config }) {
  const values = { code: data.code, room: data.roomName, name: data.guestName };
  const subject = fillTemplate(config.copy.email.guestSubject, values);

  return (
    <Html lang={config.locale}>
      <Head />
      <Preview>{subject}</Preview>
      <Body style={{ backgroundColor: "#ffffff", fontFamily: "Helvetica, Arial, sans-serif", color: config.theme.foreground }}>
        <Container style={{ maxWidth: 560, padding: "24px 16px" }}>
          <Text style={{ fontSize: 14, color: "#737373", margin: 0 }}>{config.brand.name}</Text>
          <Heading as="h1" style={{ fontSize: 22, margin: "8px 0 12px" }}>
            {subject}
          </Heading>
          <Text style={{ fontSize: 15, lineHeight: "24px" }}>{fillTemplate(config.copy.email.guestIntro, values)}</Text>
          <BookingDetails data={data} config={config} withContact={false} />
          <Text style={{ fontSize: 14, lineHeight: "22px", marginTop: 20 }}>
            {config.copy.email.guestFooter}{" "}
            <Link href={`https://wa.me/${config.contact.whatsapp}`}>+{config.contact.whatsapp}</Link>
          </Text>
          <Text style={{ fontSize: 13, color: "#737373" }}>{config.location.address}</Text>
        </Container>
      </Body>
    </Html>
  );
}
