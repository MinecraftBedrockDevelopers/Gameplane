import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { ChartSkeleton } from "./ChartSkeleton";

describe("ChartSkeleton", () => {
  it("renders a shimmer block at the chart height", () => {
    const { container } = render(<ChartSkeleton height={48} />);
    const block = container.firstElementChild!;
    expect(block.className).toContain("gp-shimmer");
    expect(block.className).toContain("bg-surface/secondary");
    expect((block as HTMLElement).style.height).toBe("48px");
  });

  it("defaults to the standard chart height and stays decorative", () => {
    const { container } = render(<ChartSkeleton />);
    const block = container.firstElementChild! as HTMLElement;
    expect(block.style.height).toBe("48px");
    expect(block.getAttribute("aria-hidden")).toBe("true");
  });

  it("forwards extra classes", () => {
    const { container } = render(<ChartSkeleton className="h-6" />);
    expect(container.firstElementChild!.className).toContain("h-6");
  });
});
