import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { config } from "@/config";
import { Hero } from "./Hero";
import { renderSections } from "./registry";

describe("renderSections", () => {
  it("renders only listed sections in config order", () => {
    render(<>{renderSections({ ...config, sections: ["about", "hero"] })}</>);
    const ids = [...document.querySelectorAll("section[id]")].map((s) => s.id);
    expect(ids).toEqual(["about", "hero"]);
  });
});

describe("Hero", () => {
  it("shows every title line and the primary cta", () => {
    render(<Hero config={config} />);
    const heading = screen.getByRole("heading", { level: 1 });
    for (const line of config.hero.title) expect(heading).toHaveTextContent(line);
    expect(screen.getByRole("link", { name: config.hero.ctaPrimary.label })).toHaveAttribute("href", config.hero.ctaPrimary.href);
  });
});
