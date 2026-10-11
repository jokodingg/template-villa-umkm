// Kept free of `next/font` imports so Node scripts can read it.
export const FONT_KEYS = [
  "urbanist",
  "inter",
  "plus-jakarta-sans",
  "dm-sans",
  "playfair-display",
  "cormorant-garamond",
] as const;

export type FontKey = (typeof FONT_KEYS)[number];
