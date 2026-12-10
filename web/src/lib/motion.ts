// Shared motion foundation for the UI overhaul (Phase 1): spring/easing
// tokens for `motion`, a reduced-motion hook, and an IntersectionObserver
// in-view hook (motion-primitives-style logic, reimplemented for the
// HeroUI-first stack — the repo bans @radix-ui and class-variance-authority).
// Every animated surface must degrade to no motion when the user prefers
// reduced motion.

import { useEffect, useRef, useState, type RefObject } from "react";
import type { Transition, Variants } from "motion/react";

/** Soft spring for enters and expands (drawers, sheets, large surfaces). */
export const SPRING_SOFT: Transition = { type: "spring", stiffness: 170, damping: 26, mass: 1 };

/** Raw spring params matching SPRING_SOFT, for useSpring(config) call sites. */
export const SPRING_SOFT_PARAMS = { stiffness: 170, damping: 26, mass: 1 } as const;

/** Snappy spring for small controls (menus, chips, buttons). */
export const SPRING_SNAPPY: Transition = { type: "spring", stiffness: 420, damping: 32 };

/** Quick deceleration for non-spring fades. */
export const EASE_OUT: Transition = { duration: 0.2, ease: [0.16, 1, 0.3, 1] };

/** Standard enter variant pair for reveal-on-scroll containers. */
export const FADE_UP: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0 },
};

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Tracks the OS/browser reduced-motion preference. Defaults to false when
 * matchMedia is unavailable (older engines, some test environments).
 */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia(REDUCED_MOTION_QUERY).matches
      : false,
  );

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

export interface UseInViewOptions {
  /** Margin around the viewport root, as in IntersectionObserver.rootMargin. */
  rootMargin?: string;
  /** Fraction of the element that must be visible (0–1). */
  amount?: number;
  /** When true (the default), the element stays "in view" after the first intersection. */
  once?: boolean;
}

export interface UseInViewResult<T extends Element> {
  ref: RefObject<T | null>;
  inView: boolean;
}

/**
 * IntersectionObserver in-view hook (motion-primitives useInView, without the
 * Radix/motion dependency). Attach `ref` to the element to observe. Degrades
 * to always-in-view where IntersectionObserver is unavailable so content is
 * never hidden.
 */
export function useInView<T extends Element = HTMLDivElement>(options: UseInViewOptions = {}): UseInViewResult<T> {
  const { rootMargin, amount = 0, once = true } = options;
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver !== "function") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        if (visible) {
          setInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin, threshold: amount },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [rootMargin, amount, once]);

  return { ref, inView };
}
