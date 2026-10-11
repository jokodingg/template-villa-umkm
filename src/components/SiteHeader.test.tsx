import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { config } from "@/config";
import { SiteHeader } from "./SiteHeader";

describe("SiteHeader", () => {
  it("mobile menu opens, focuses first item and closes on Escape", () => {
    render(<SiteHeader brand={config.brand} nav={config.nav} copy={config.copy.nav} />);
    const toggle = screen.getByRole("button", { name: config.copy.nav.menu });
    fireEvent.click(toggle);
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: config.copy.nav.close }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.activeElement).toBe(toggle);
  });
});
