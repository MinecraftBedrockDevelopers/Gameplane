import { cn } from "@/lib/utils";

export interface ChartSkeletonProps {
  /** Pixel height; match the chart it stands in for. */
  height?: number;
  className?: string;
}

/** Shimmering loading placeholder matching a chart's footprint (.gp-shimmer). */
export function ChartSkeleton({ height = 48, className }: ChartSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("gp-shimmer rounded-md bg-surface/secondary", className)}
      style={{ height }}
    />
  );
}
