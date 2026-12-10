import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AreaChart } from "./AreaChart";

afterEach(() => {
  vi.restoreAllMocks();
});

function getSvg(container: HTMLElement): SVGSVGElement {
  const svg = container.querySelector("svg");
  if (!svg) throw new Error("no svg rendered");
  return svg as SVGSVGElement;
}

describe("AreaChart", () => {
  it("renders an area path, line path, and gradient", () => {
    const { container } = render(<AreaChart data={[10, 40, 20, 60]} />);
    expect(container.querySelectorAll("path")).toHaveLength(2);
    expect(container.querySelector("linearGradient")).not.toBeNull();
    const line = container.querySelectorAll("path")[1];
    expect(line.getAttribute("class")).toContain("gp-chart-line");
  });

  it("renders nothing under two points (Sparkline contract)", () => {
    const { container } = render(<AreaChart data={[5]} />);
    expect(container.querySelector("svg")).toBeNull();
  });

  it("stays decorative without interaction: aria-hidden, no crosshair on hover", () => {
    const { container } = render(<AreaChart data={[10, 40, 20, 60]} interactive={false} />);
    const svg = getSvg(container);
    expect(svg.getAttribute("aria-hidden")).toBe("true");

    vi.spyOn(svg, "getBoundingClientRect").mockReturnValue({
      left: 0,
      width: 100,
      height: 48,
      top: 0,
      right: 100,
      bottom: 48,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
    fireEvent.mouseMove(svg, { clientX: 50, clientY: 10 });

    expect(container.querySelector("line")).toBeNull();
    expect(screen.queryByTestId("chart-readout")).not.toBeInTheDocument();
  });

  it("shows a crosshair and value readout at the nearest point on hover", () => {
    const { container } = render(
      <AreaChart data={[0, 25, 50, 75, 100]} height={48} ariaLabel="CPU trend" />,
    );
    const svg = getSvg(container);
    expect(svg.getAttribute("role")).toBe("img");
    expect(svg.getAttribute("aria-label")).toBe("CPU trend");

    vi.spyOn(svg, "getBoundingClientRect").mockReturnValue({
      left: 0,
      width: 100,
      height: 48,
      top: 0,
      right: 100,
      bottom: 48,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    fireEvent.mouseMove(svg, { clientX: 50, clientY: 10 });

    expect(container.querySelector("line")).not.toBeNull();
    expect(screen.getByTestId("chart-readout")).toHaveTextContent("50");
  });

  it("clears the crosshair on leave and clamps at the edges", () => {
    const { container } = render(<AreaChart data={[0, 50, 100]} />);
    const svg = getSvg(container);
    vi.spyOn(svg, "getBoundingClientRect").mockReturnValue({
      left: 0,
      width: 100,
      height: 48,
      top: 0,
      right: 100,
      bottom: 48,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    fireEvent.mouseMove(svg, { clientX: 1000, clientY: 10 });
    expect(screen.getByTestId("chart-readout")).toHaveTextContent("100");

    fireEvent.mouseLeave(svg);
    expect(screen.queryByTestId("chart-readout")).not.toBeInTheDocument();
  });

  it("formats the readout through the injected formatter", () => {
    const { container } = render(
      <AreaChart data={[0, 50, 100]} formatValue={(v) => `${Math.round(v)}%`} />,
    );
    const svg = getSvg(container);
    vi.spyOn(svg, "getBoundingClientRect").mockReturnValue({
      left: 0,
      width: 100,
      height: 48,
      top: 0,
      right: 100,
      bottom: 48,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    fireEvent.mouseMove(svg, { clientX: 0, clientY: 10 });
    expect(screen.getByTestId("chart-readout")).toHaveTextContent("0%");
  });
});
