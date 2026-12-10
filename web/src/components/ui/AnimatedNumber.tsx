import { useEffect } from "react";
import { motion, useSpring, useTransform } from "motion/react";
import { SPRING_SOFT_PARAMS, usePrefersReducedMotion } from "@/lib/motion";

export interface AnimatedNumberProps {
  value: number;
  /** Animate from zero on first mount (visible count-up); reduced motion renders instantly. */
  countUpOnMount?: boolean;
  /** Optional formatter; defaults to the rounded integer. */
  format?: (value: number) => string;
  className?: string;
}

/**
 * Renders a number that glides to new values on the soft spring
 * (motion-primitives animated-number, without the Radix dependency).
 *
 * By default the first render shows the value as-is — no count-up on
 * mount — so the initial paint matches the data and screenshot tests stay
 * deterministic; later updates (e.g. the dashboard's 5s polling refresh)
 * animate between values. With countUpOnMount the first paint starts at
 * zero and springs up to the value. Reduced motion renders every change
 * instantly.
 */
export function AnimatedNumber({ value, countUpOnMount = false, format, className }: AnimatedNumberProps) {
  const reduced = usePrefersReducedMotion();
  const spring = useSpring(countUpOnMount && !reduced ? 0 : value, SPRING_SOFT_PARAMS);
  const display = useTransform(spring, (current) => (format ? format(current) : String(Math.round(current))));

  useEffect(() => {
    if (reduced) {
      spring.jump(value);
    } else {
      spring.set(value);
    }
  }, [reduced, spring, value]);

  return <motion.span className={className}>{display}</motion.span>;
}
