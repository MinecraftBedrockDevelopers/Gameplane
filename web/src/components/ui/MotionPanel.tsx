import type { ReactNode } from "react";
import { motion } from "motion/react";
import { SPRING_SOFT, usePrefersReducedMotion } from "@/lib/motion";

export interface MotionPanelProps {
  children: ReactNode;
  className?: string;
}

/**
 * Subtle enter transition for overlay contents (dialogs, popovers, menus):
 * fades and lifts in on the soft spring. HeroUI owns mount/unmount of the
 * overlay itself, so this animates the enter only — exit stays instant
 * rather than patching HeroUI's overlay primitives. Reduced motion renders
 * the final state immediately.
 */
export function MotionPanel({ children, className }: MotionPanelProps) {
  const reduced = usePrefersReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={SPRING_SOFT}
    >
      {children}
    </motion.div>
  );
}
