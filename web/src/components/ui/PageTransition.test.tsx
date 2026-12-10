import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { act } from "@testing-library/react";
import { PageTransition } from "./PageTransition";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("PageTransition", () => {
  it("renders its children", () => {
    render(
      <PageTransition locationKey="/">
        <p>page body</p>
      </PageTransition>,
    );
    expect(screen.getByText("page body")).toBeInTheDocument();
  });

  it("remounts the transition when the location key changes", () => {
    let mounts = 0;
    function Probe({ locationKey }: { locationKey: string }) {
      return (
        <PageTransition locationKey={locationKey}>
          <p
            ref={() => {
              mounts += 1;
            }}
          >
            page body
          </p>
        </PageTransition>
      );
    }
    const { rerender } = render(<Probe locationKey="/" />);
    expect(mounts).toBe(1);
    rerender(<Probe locationKey="/servers" />);
    expect(mounts).toBe(2);
  });

  it("starts hidden and animates in when motion is allowed", () => {
    render(
      <PageTransition locationKey="/">
        <p>page body</p>
      </PageTransition>,
    );
    expect(screen.getByText("page body").parentElement!.style.opacity).toBe("0");
  });

  it("renders the final state immediately under reduced motion", () => {
    const query = {
      get matches() {
        return true;
      },
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    };
    vi.stubGlobal("matchMedia", vi.fn(() => query));

    render(
      <PageTransition locationKey="/">
        <p>page body</p>
      </PageTransition>,
    );
    act(() => undefined);
    expect(screen.getByText("page body").parentElement!.style.opacity).not.toBe("0");
  });
});
