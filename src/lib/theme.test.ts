// @vitest-environment node
import { describe, expect, it } from "vitest";
import { config } from "@/config";
import { toCssVars } from "./theme";

describe("toCssVars", () => {
  it("maps theme to css vars", () => {
    expect(toCssVars({ ...config.theme, primary: "#111111", radius: "lg" })).toMatchObject({
      "--brand-primary": "#111111",
      "--brand-accent": config.theme.accent,
      "--brand-bg": config.theme.background,
      "--brand-fg": config.theme.foreground,
      "--brand-radius": "16px",
    });
  });

  it("maps every radius step", () => {
    const radius = (r: typeof config.theme.radius) => toCssVars({ ...config.theme, radius: r })["--brand-radius"];
    expect([radius("none"), radius("sm"), radius("md"), radius("full")]).toEqual(["0px", "4px", "8px", "9999px"]);
  });
});
