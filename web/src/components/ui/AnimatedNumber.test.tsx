import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { act } from "@testing-library/react";
import { AnimatedNumber } from "./AnimatedNumber";

function stubReducedMotion(reduced: boolean): void {
  const query = {
    get matches() {
      return reduced;
    },
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  };
  vi.stubGlobal("matchMedia", vi.fn(() => query));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("AnimatedNumber", () => {
  it("renders the value immediately on mount (no mount count-up)", () => {
    render(<AnimatedNumber value={42} />);
    expect(screen.getByText("42")).toBeInTheDocument();
  });

  it("counts up from zero on mount with countUpOnMount", () => {
    render(<AnimatedNumber value={42} countUpOnMount />);
    expect(screen.getByText("0")).toBeInTheDocument();
  });

  it("renders the final value instantly on mount under reduced motion even with countUpOnMount", () => {
    stubReducedMotion(true);
    render(<AnimatedNumber value={42} countUpOnMount />);
    expect(screen.getByText("42")).toBeInTheDocument();
  });

  it("renders the final value instantly under reduced motion, even on updates", () => {
    stubReducedMotion(true);
    const { rerender } = render(<AnimatedNumber value={10} />);
    expect(screen.getByText("10")).toBeInTheDocument();

    rerender(<AnimatedNumber value={25} />);
    act(() => undefined);
    expect(screen.getByText("25")).toBeInTheDocument();
    expect(screen.queryByText("10")).not.toBeInTheDocument();
  });

  it("formats values through the optional formatter", () => {
    render(<AnimatedNumber value={1532} format={(v) => `${Math.round(v / 100) / 10} kB`} />);
    expect(screen.getByText("1.5 kB")).toBeInTheDocument();
  });

  it("rounds fractional values by default", () => {
    render(<AnimatedNumber value={7.6} />);
    expect(screen.getByText("8")).toBeInTheDocument();
  });
});
