import type { Config } from "@/config/schema";
import { Container } from "./ui/Container";

export function Footer({ config }: { config: Config }) {
  const { brand, contact, location, copy, nav } = config;

  const contactLinks = [
    { label: copy.footer.whatsapp, href: `https://wa.me/${contact.whatsapp}`, text: `+${contact.whatsapp}` },
    ...(contact.email ? [{ label: "Email", href: `mailto:${contact.email}`, text: contact.email }] : []),
    ...(contact.instagram ? [{ label: "Instagram", href: contact.instagram, text: contact.instagram.replace(/^https?:\/\/(www\.)?/, "") }] : []),
  ];

  return (
    <footer className="mt-8 border-t border-line">
      <Container className="grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="text-2xl font-semibold tracking-tight" style={{ fontFamily: "var(--font-heading)" }}>
            {brand.name}
          </p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">{location.address}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="space-y-2.5 text-sm">
            {nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="text-fg/80 hover:text-fg">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="text-sm font-semibold">{copy.footer.contact}</p>
          <ul className="mt-3 space-y-2.5 text-sm">
            {contactLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-fg/80 hover:text-fg"
                  {...(link.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                >
                  <span className="text-muted">{link.label}: </span>
                  {link.text}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>
      <Container className="border-t border-line py-6 text-xs text-muted">
        © <CurrentYear /> {brand.name}. {copy.footer.rights}
      </Container>
    </footer>
  );
}

/** Cached so the footer stays in the static shell; refreshes whenever the page is rebuilt. */
async function CurrentYear() {
  "use cache";
  return new Date().getFullYear();
}
