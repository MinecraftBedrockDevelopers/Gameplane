import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { MotionPanel } from "./MotionPanel";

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

describe("MotionPanel", () => {
  it("renders its children", () => {
    render(
      <MotionPanel>
        <p>panel content</p>
      </MotionPanel>,
    );
    expect(screen.getByText("panel content")).toBeInTheDocument();
  });

  it("starts hidden and animates in when motion is allowed", () => {
    render(
      <MotionPanel>
        <p>panel content</p>
      </MotionPanel>,
    );
    // motion applies the initial state synchronously on mount.
    const panel = screen.getByText("panel content").parentElement!;
    expect(panel.style.opacity).toBe("0");
  });

  it("renders the final state immediately under reduced motion", () => {
    stubReducedMotion(true);
    render(
      <MotionPanel>
        <p>panel content</p>
      </MotionPanel>,
    );
    act(() => undefined);
    const panel = screen.getByText("panel content").parentElement!;
    expect(panel.style.opacity).not.toBe("0");
  });

  it("forwards className to the panel element", () => {
    render(
      <MotionPanel className="w-72 p-0">
        <p>panel content</p>
      </MotionPanel>,
    );
    expect(screen.getByText("panel content").parentElement!.className).toContain("w-72");
  });
});
