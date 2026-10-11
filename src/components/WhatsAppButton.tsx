import { MessageCircle } from "lucide-react";

export function WhatsAppButton({ whatsapp, label }: { whatsapp: string; label: string }) {
  return (
    <a
      href={`https://wa.me/${whatsapp}`}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="fixed right-4 bottom-4 z-30 inline-flex size-14 items-center justify-center rounded-pill bg-primary text-on-primary shadow-lg transition-transform hover:scale-105 sm:right-6 sm:bottom-6"
    >
      <MessageCircle aria-hidden className="size-6" />
    </a>
  );
}
