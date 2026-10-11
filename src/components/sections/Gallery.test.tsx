import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { config } from "@/config";
import { GalleryGrid } from "./GalleryGrid";

const { items } = config.gallery;

describe("GalleryGrid", () => {
  it("lightbox navigates with arrow keys and closes on Escape", () => {
    render(<GalleryGrid gallery={config.gallery} copy={config.copy.gallery} />);
    const firstTile = screen.getByRole("button", { name: items[0].caption ?? items[0].alt });
    fireEvent.click(firstTile);

    expect(screen.getByRole("dialog")).toHaveAccessibleName(items[0].caption ?? items[0].alt);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: config.copy.gallery.close }));

    fireEvent.keyDown(document, { key: "ArrowRight" });
    expect(screen.getByRole("dialog")).toHaveAccessibleName(items[1].caption ?? items[1].alt);

    fireEvent.keyDown(document, { key: "ArrowLeft" });
    fireEvent.keyDown(document, { key: "ArrowLeft" });
    const last = items[items.length - 1];
    expect(screen.getByRole("dialog")).toHaveAccessibleName(last.caption ?? last.alt);

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.activeElement).toBe(firstTile);
  });

  it("more button opens the photos not shown in the grid when no moreHref", () => {
    render(<GalleryGrid gallery={{ ...config.gallery, moreHref: undefined }} copy={config.copy.gallery} />);
    fireEvent.click(screen.getByRole("button", { name: config.copy.gallery.more }));
    expect(screen.getByRole("dialog")).toHaveAccessibleName(items[4].caption ?? items[4].alt);
  });
});
