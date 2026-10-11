import { render } from "@react-email/render";
import { Resend } from "resend";
import type { Config } from "@/config/schema";
import { GuestConfirmation } from "@/emails/GuestConfirmation";
import { OwnerNotification } from "@/emails/OwnerNotification";
import { fillTemplate, type BookingEmailData } from "@/emails/types";

export type { BookingEmailData };

/** Sends the owner notification and the guest confirmation. Throws on any failure. */
export async function sendBookingEmails(data: BookingEmailData, config: Config): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is not set");
  const resend = new Resend(apiKey);
  const values = { code: data.code, room: data.roomName, name: data.guestName };

  const owner = <OwnerNotification data={data} config={config} />;
  const guest = <GuestConfirmation data={data} config={config} />;

  const results = await Promise.all([
    resend.emails.send({
      from: config.booking.fromEmail,
      to: config.contact.ownerEmail,
      replyTo: data.guestEmail,
      subject: fillTemplate(config.copy.email.ownerSubject, values),
      html: await render(owner),
      text: await render(owner, { plainText: true }),
    }),
    resend.emails.send({
      from: config.booking.fromEmail,
      to: data.guestEmail,
      replyTo: config.contact.ownerEmail,
      subject: fillTemplate(config.copy.email.guestSubject, values),
      html: await render(guest),
      text: await render(guest, { plainText: true }),
    }),
  ]);

  const failed = results.filter((r) => r.error);
  if (failed.length > 0) {
    throw new Error(`Resend failed: ${failed.map((r) => r.error?.message).join("; ")}`);
  }
}
