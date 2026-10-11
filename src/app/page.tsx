import { BookingSelectionProvider } from "@/components/booking/BookingSelection";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { renderSections } from "@/components/sections/registry";
import { config } from "@/config";

export default function Page() {
  return (
    <>
      <SiteHeader brand={config.brand} nav={config.nav} copy={config.copy.nav} />
      <BookingSelectionProvider>
        <main>{renderSections(config)}</main>
      </BookingSelectionProvider>
      <Footer config={config} />
      <WhatsAppButton whatsapp={config.contact.whatsapp} label={config.copy.footer.whatsapp} />
    </>
  );
}
