import { Body, Button, Container, Head, Heading, Html, Preview, Text } from "@react-email/components";
import type { Config } from "@/config/schema";
import { BookingDetails } from "./BookingDetails";
import { fillTemplate, type BookingEmailData } from "./types";

export function OwnerNotification({ data, config }: { data: BookingEmailData; config: Config }) {
  const subject = fillTemplate(config.copy.email.ownerSubject, { code: data.code, room: data.roomName, name: data.guestName });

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
          <Text style={{ fontSize: 15, lineHeight: "24px" }}>{config.copy.email.ownerIntro}</Text>
          <BookingDetails data={data} config={config} withContact />
          <Button
            href={`https://wa.me/${data.guestPhone}`}
            style={{
              backgroundColor: config.theme.primary,
              color: config.theme.background,
              borderRadius: 999,
              padding: "12px 22px",
              fontSize: 14,
              fontWeight: 600,
              marginTop: 20,
            }}
          >
            {config.copy.email.chatGuest}
          </Button>
        </Container>
      </Body>
    </Html>
  );
}
