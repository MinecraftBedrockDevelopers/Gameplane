import { describe, it, expect } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { BarChart } from "./BarChart";

describe("BarChart", () => {
  it("renders one rounded bar per value", () => {
    const { container } = render(<BarChart values={[10, 30, 20]} ariaLabel="Backups" />);
    const bars = container.querySelectorAll("path");
    expect(bars).toHaveLength(3);
    for (const bar of bars) {
      expect(bar.getAttribute("d")).toContain("Q");
      expect(bar.getAttribute("d") ?? "").toMatch(/Z$/);
    }
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-label", "Backups");
  });

  it("renders value labels above the bars by default", () => {
    const { container } = render(<BarChart values={[4, 8]} />);
    expect(container.textContent).toContain("4");
    expect(container.textContent).toContain("8");
  });

  it("hides value labels on request", () => {
    const { container } = render(<BarChart values={[4, 8]} showValueLabels={false} />);
    expect(container.querySelectorAll("span")).toHaveLength(0);
  });

  it("formats labels through the injected formatter", () => {
    const { container } = render(
      <BarChart values={[1024, 2048]} formatValue={(v) => `${Math.round(v / 1024)} GiB`} />,
    );
    expect(container.textContent).toContain("1 GiB");
    expect(container.textContent).toContain("2 GiB");
  });

  it("dims the other bars while one is hovered", () => {
    const { container } = render(<BarChart values={[10, 20, 30]} showValueLabels={false} />);
    const bars = container.querySelectorAll("path");
    for (const bar of bars) expect(bar.getAttribute("opacity")).toBe("1");

    fireEvent.mouseEnter(bars[1]);
    expect(bars[0].getAttribute("opacity")).toBe("0.45");
    expect(bars[1].getAttribute("opacity")).toBe("1");
    expect(bars[2].getAttribute("opacity")).toBe("0.45");

    fireEvent.mouseLeave(bars[1]);
    expect(bars[0].getAttribute("opacity")).toBe("1");
  });

  it("renders nothing for an empty series", () => {
    const { container } = render(<BarChart values={[]} />);
    expect(container.querySelector("svg")).toBeNull();
  });

  it("renders category labels under the bars", () => {
    const { container } = render(<BarChart values={[2, 4]} labels={"a b".split(" ")} />);
    const labels = Array.from(container.querySelectorAll(".absolute.top-full span"));
    expect(labels).toHaveLength(2);
    expect(labels[0].textContent).toBe("a");
    expect(labels[1].textContent).toBe("b");
  });

  it("honors a fixed yMax for percentage series", () => {
    const { container } = render(<BarChart values={[50]} height={100} yMax={100} showValueLabels={false} />);
    const bar = container.querySelector("path")!;
    // 50 of 100 → bar top at half the height.
    expect(bar.getAttribute("d")).toContain("50");
  });
});
