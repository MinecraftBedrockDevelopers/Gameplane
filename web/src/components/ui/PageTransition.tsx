import type { ReactNode } from "react";
import { motion } from "motion/react";
import { EASE_OUT, usePrefersReducedMotion } from "@/lib/motion";

export interface PageTransitionProps {
  children: ReactNode;
  /** Change of this value (typically the router pathname) remounts the transition. */
  locationKey: string;
}

/**
 * Subtle fade + rise on route change (motion-primitives-style page
 * transition). Keyed remount by locationKey; reduced motion renders the
 * final state immediately with no transition.
 */
export function PageTransition({ children, locationKey }: PageTransitionProps) {
  const reduced = usePrefersReducedMotion();
  return (
    <motion.div
      key={locationKey}
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={EASE_OUT}
    >
      {children}
    </motion.div>
  );
}
