import type { Viewport } from "next";
import { config } from "@/config";
import { fontBindings } from "@/lib/fonts";
import { buildLodgingJsonLd, buildMetadata } from "@/lib/seo";
import { toCssVars } from "@/lib/theme";
import "./globals.css";

export const metadata = buildMetadata(config);

export const viewport: Viewport = {
  themeColor: config.theme.background,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const fonts = fontBindings(config.theme.fontHeading, config.theme.fontBody);
  const jsonLd = JSON.stringify(buildLodgingJsonLd(config)).replace(/</g, "\\u003c");

  return (
    <html lang={config.locale} className={fonts.className} style={{ ...toCssVars(config.theme), ...fonts.style }}>
      <body className="min-h-dvh">
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      </body>
    </html>
  );
}
