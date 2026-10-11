import type { Config } from "@/config/schema";

const RADIUS: Record<Config["theme"]["radius"], string> = {
  none: "0px",
  sm: "4px",
  md: "8px",
  lg: "16px",
  full: "9999px",
};

export function toCssVars(theme: Config["theme"]): Record<string, string> {
  return {
    "--brand-primary": theme.primary,
    "--brand-accent": theme.accent,
    "--brand-bg": theme.background,
    "--brand-fg": theme.foreground,
    "--brand-radius": RADIUS[theme.radius],
  };
}
