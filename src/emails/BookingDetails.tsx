import { Column, Row, Section, Text } from "@react-email/components";
import type { Config } from "@/config/schema";
import type { BookingEmailData } from "./types";

/** Shared summary table used by both the owner and guest emails. */
export function BookingDetails({ data, config, withContact }: { data: BookingEmailData; config: Config; withContact: boolean }) {
  const b = config.copy.booking;
  const rows: [string, string][] = [
    [config.copy.email.codeLabel, data.code],
    [b.room, data.roomName],
    [b.checkIn, data.checkIn],
    [b.checkOut, `${data.checkOut} (${data.nights} ${b.nights})`],
    [b.guests, String(data.guests)],
    ...(withContact
      ? ([
          [b.name, data.guestName],
          [b.email, data.guestEmail],
          [b.phone, `+${data.guestPhone}`],
        ] as [string, string][])
      : []),
    ...(data.notes ? ([[b.notes, data.notes]] as [string, string][]) : []),
    [b.estimate, data.estTotalFormatted],
  ];

  return (
    <Section style={{ border: "1px solid #e5e5e5", borderRadius: 12, padding: "8px 20px" }}>
      {rows.map(([label, value]) => (
        <Row key={label}>
          <Column style={{ width: "40%", verticalAlign: "top" }}>
            <Text style={{ color: "#737373", fontSize: 14, margin: "10px 0" }}>{label}</Text>
          </Column>
          <Column style={{ verticalAlign: "top" }}>
            <Text style={{ fontSize: 14, fontWeight: 600, margin: "10px 0" }}>{value}</Text>
          </Column>
        </Row>
      ))}
      <Text style={{ color: "#737373", fontSize: 12, margin: "4px 0 10px" }}>{b.estimateNote}</Text>
    </Section>
  );
}
