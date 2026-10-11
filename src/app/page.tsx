import { SiteHeader } from "@/components/SiteHeader";
import { renderSections } from "@/components/sections/registry";
import { config } from "@/config";

export default function Page() {
  return (
    <>
      <SiteHeader brand={config.brand} nav={config.nav} copy={config.copy.nav} />
      <main>{renderSections(config)}</main>
    </>
  );
}
