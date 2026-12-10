import { useRef, type PointerEvent, type ReactNode } from "react";
import { Card } from "@heroui/react";
import { cn } from "@/lib/utils";

export type SpotlightVariant = "spotlight" | "glare" | "none";

export interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  /** Visual treatment: pointer spotlight (default), glare band, or none. */
  variant?: SpotlightVariant;
}

/**
 * HeroUI Card with a react-bits-style pointer spotlight and border glow.
 * Pure CSS: the pointer position is written to --spot-x/--spot-y and the
 * gradients in globals.css (.gp-spotlight) do the rest, tinted through the
 * theme's --accent token so light and dark modes both read correctly.
 * Pointer effects are hover-driven (no animation loop), so they also comply
 * with prefers-reduced-motion.
 */
export function SpotlightCard({ children, className, variant = "spotlight" }: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || variant === "none") return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    el.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    el.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  };

  return (
    <Card
      ref={ref}
      data-glare={variant === "glare" ? "true" : undefined}
      onPointerMove={onPointerMove}
      className={cn(variant !== "none" && "gp-spotlight", className)}
    >
      {variant === "glare" && <span aria-hidden="true" className="gp-glare-band" data-testid="glare-band" />}
      {children}
    </Card>
  );
}
