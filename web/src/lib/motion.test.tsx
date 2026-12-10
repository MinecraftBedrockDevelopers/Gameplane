import { describe, it, expect, vi, afterEach } from "vitest";
import { render, renderHook, act } from "@testing-library/react";
import {
  EASE_OUT,
  FADE_UP,
  SPRING_SNAPPY,
  SPRING_SOFT,
  useInView,
  usePrefersReducedMotion,
  type UseInViewOptions,
} from "./motion";

// --- matchMedia stub -----------------------------------------------------

interface FakeMq {
  matches: boolean;
  listeners: Set<(event: { matches: boolean }) => void>;
  setMatches: (value: boolean) => void;
}

function stubMatchMedia(initial: boolean): FakeMq {
  const listeners = new Set<(event: { matches: boolean }) => void>();
  const mq: FakeMq = {
    matches: initial,
    listeners,
    setMatches: (value: boolean) => {
      mq.matches = value;
      for (const cb of listeners) cb({ matches: value });
    },
  };
  const query = {
    get matches() {
      return mq.matches;
    },
    addEventListener: (_type: string, cb: (event: { matches: boolean }) => void) => {
      listeners.add(cb);
    },
    removeEventListener: (_type: string, cb: (event: { matches: boolean }) => void) => {
      listeners.delete(cb);
    },
  };
  vi.stubGlobal("matchMedia", vi.fn(() => query));
  return mq;
}

// --- IntersectionObserver stub -------------------------------------------

class FakeIntersectionObserver {
  static instances: FakeIntersectionObserver[] = [];
  callback: IntersectionObserverCallback;
  options: IntersectionObserverInit | undefined;
  observed: Element | null = null;
  disconnected = false;

  constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
    this.callback = callback;
    this.options = options;
    FakeIntersectionObserver.instances.push(this);
  }

  observe(element: Element): void {
    this.observed = element;
  }

  disconnect(): void {
    this.disconnected = true;
  }

  unobserve(): void {}

  trigger(isIntersecting: boolean): void {
    this.callback([{ isIntersecting } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
  }
}

function lastObserver(): FakeIntersectionObserver {
  const instance = FakeIntersectionObserver.instances.at(-1);
  if (!instance) throw new Error("no IntersectionObserver instance created");
  return instance;
}

function Probe({ options }: { options?: UseInViewOptions }) {
  const { ref, inView } = useInView(options);
  return (
    <div>
      <div data-testid="target" ref={ref} data-inview={inView ? "yes" : "no"} />
    </div>
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  FakeIntersectionObserver.instances = [];
});

describe("motion tokens", () => {
  it("exposes spring and easing tokens", () => {
    expect(SPRING_SOFT.type).toBe("spring");
    expect(SPRING_SNAPPY.type).toBe("spring");
    expect(SPRING_SNAPPY.stiffness).toBeGreaterThan(SPRING_SOFT.stiffness ?? 0);
    expect(EASE_OUT.duration).toBeGreaterThan(0);
  });

  it("has a hidden/visible fade-up variant pair", () => {
    expect(FADE_UP.hidden).toEqual({ opacity: 0, y: 8 });
    expect(FADE_UP.visible).toEqual({ opacity: 1, y: 0 });
  });
});

describe("usePrefersReducedMotion", () => {
  it("defaults to false when matchMedia is unavailable", () => {
    const { result } = renderHook(() => usePrefersReducedMotion());
    expect(result.current).toBe(false);
  });

  it("reports the OS reduce preference", () => {
    stubMatchMedia(true);
    const { result } = renderHook(() => usePrefersReducedMotion());
    expect(result.current).toBe(true);
  });

  it("reacts to preference changes while mounted", () => {
    const mq = stubMatchMedia(false);
    const { result } = renderHook(() => usePrefersReducedMotion());
    expect(result.current).toBe(false);

    act(() => mq.setMatches(true));
    expect(result.current).toBe(true);

    act(() => mq.setMatches(false));
    expect(result.current).toBe(false);
  });
});

describe("useInView", () => {
  it("starts not-in-view and flips on intersection", () => {
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    const { getByTestId } = render(<Probe />);
    const target = getByTestId("target");
    expect(target.dataset.inview).toBe("no");
    expect(lastObserver().observed).toBe(target);

    act(() => lastObserver().trigger(true));
    expect(target.dataset.inview).toBe("yes");
  });

  it("disconnects after the first intersection with once (default)", () => {
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    render(<Probe />);
    const observer = lastObserver();
    expect(observer.disconnected).toBe(false);

    act(() => observer.trigger(true));
    expect(observer.disconnected).toBe(true);
  });

  it("keeps observing without once, mirroring leave/enter", () => {
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    const { getByTestId } = render(<Probe options={{ once: false }} />);
    const target = getByTestId("target");

    act(() => lastObserver().trigger(true));
    expect(target.dataset.inview).toBe("yes");

    act(() => lastObserver().trigger(false));
    expect(target.dataset.inview).toBe("no");

    act(() => lastObserver().trigger(true));
    expect(target.dataset.inview).toBe("yes");
    expect(lastObserver().disconnected).toBe(false);
  });

  it("forwards rootMargin and amount as observer options", () => {
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    render(<Probe options={{ rootMargin: "100px", amount: 0.5 }} />);
    expect(lastObserver().options).toEqual({ rootMargin: "100px", threshold: 0.5 });
  });

  it("degrades to always-in-view without IntersectionObserver", () => {
    // jsdom has no IntersectionObserver — the hook must not hide content.
    const { getByTestId } = render(<Probe />);
    expect(getByTestId("target").dataset.inview).toBe("yes");
  });
});
