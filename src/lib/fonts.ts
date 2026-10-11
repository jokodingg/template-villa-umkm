import { Cormorant_Garamond, DM_Sans, Inter, Playfair_Display, Plus_Jakarta_Sans, Urbanist } from "next/font/google";
import type { FontKey } from "@/config/font-keys";

// next/font needs literal options, so every supported font is declared here.
// Preload is off because only the two fonts picked in the config are actually used.
const urbanist = Urbanist({ subsets: ["latin"], variable: "--font-urbanist", display: "swap", preload: false });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap", preload: false });
const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
  preload: false,
});
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap", preload: false });
const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair-display",
  display: "swap",
  preload: false,
});
const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant-garamond",
  display: "swap",
  preload: false,
});

type LoadedFont = { variable: string; cssVar: string };

export const FONTS: Record<FontKey, LoadedFont> = {
  urbanist: { variable: urbanist.variable, cssVar: "--font-urbanist" },
  inter: { variable: inter.variable, cssVar: "--font-inter" },
  "plus-jakarta-sans": { variable: plusJakartaSans.variable, cssVar: "--font-plus-jakarta-sans" },
  "dm-sans": { variable: dmSans.variable, cssVar: "--font-dm-sans" },
  "playfair-display": { variable: playfairDisplay.variable, cssVar: "--font-playfair-display" },
  "cormorant-garamond": { variable: cormorantGaramond.variable, cssVar: "--font-cormorant-garamond" },
};

/** Class names and CSS vars that expose the chosen fonts as `--brand-font-heading` / `--brand-font-body`. */
export function fontBindings(heading: FontKey, body: FontKey) {
  return {
    className: [...new Set([FONTS[heading].variable, FONTS[body].variable])].join(" "),
    style: {
      "--brand-font-heading": `var(${FONTS[heading].cssVar})`,
      "--brand-font-body": `var(${FONTS[body].cssVar})`,
    } as Record<string, string>,
  };
}
