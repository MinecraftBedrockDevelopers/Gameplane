import { useId, useMemo, useState, type MouseEvent } from "react";
import { cn } from "@/lib/utils";
import { areaPath, linePath, scalePoints } from "./geometry";

export interface AreaChartProps {
  /** Series values, oldest first. Renders nothing under two points. */
  data: number[];
  /** Pixel height of the plot. */
  height?: number;
  /** text-* class providing stroke/fill color via currentColor (theme tokens). */
  accentClass?: string;
  /** Crosshair + value readout on hover (off for compact sparklines). */
  interactive?: boolean;
  /** Formats the hovered value; defaults to the rounded integer. */
  formatValue?: (value: number) => string;
  /** Accessible name for the interactive variant (decorative when off). */
  ariaLabel?: string;
  className?: string;
}

/**
 * Responsive area + line chart (bklit-ui style, d3-scale/d3-shape geometry).
 * The gradient and stroke take their color from `currentColor` so callers
 * theme them with the regular text-* tokens, including dark mode.
 * The line traces itself once on mount (see .gp-chart-line in globals.css);
 * reduced motion disables the draw-in.
 */
export function AreaChart({
  data,
  height = 48,
  accentClass = "text-accent",
  interactive = true,
  formatValue,
  ariaLabel,
  className,
}: AreaChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const points = useMemo(() => scalePoints(data, 100, height), [data, height]);
  const area = useMemo(() => areaPath(points, height), [points, height]);
  const line = useMemo(() => linePath(points), [points, height]);

  if (data.length < 2) return null;

  const format = formatValue ?? ((value: number) => String(Math.round(value)));

  const onMove = (event: MouseEvent<SVGSVGElement>) => {
    if (!interactive) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = (event.clientX - rect.left) / rect.width;
    const index = Math.min(data.length - 1, Math.max(0, Math.round(ratio * (data.length - 1))));
    setHover(index);
  };

  const hovered = hover !== null ? points[hover] : null;

  return (
    <div className={cn("relative", className)}>
      <svg
        viewBox={`0 0 100 ${height}`}
        preserveAspectRatio="none"
        style={{ height }}
        className={cn("block w-full", accentClass)}
        role={interactive ? "img" : undefined}
        aria-label={interactive ? ariaLabel : undefined}
        aria-hidden={interactive ? undefined : true}
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity={0.35} />
            <stop offset="100%" stopColor="currentColor" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <path d={area} fill={`url(#${gradientId})`} />
        <path
          d={line}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          pathLength={1}
          className="gp-chart-line"
        />
        {hovered && (
          <g aria-hidden="true">
            <line
              x1={hovered.x}
              x2={hovered.x}
              y1={0}
              y2={height}
              stroke="currentColor"
              strokeWidth={1}
              strokeOpacity={0.35}
              vectorEffect="non-scaling-stroke"
            />
            <circle cx={hovered.x} cy={hovered.y} r={2.5} fill="currentColor" />
          </g>
        )}
      </svg>
      {hovered && hover !== null && (
        <div
          data-testid="chart-readout"
          className="pointer-events-none absolute -top-1 -translate-x-1/2 rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-fg shadow-sm"
          style={{ left: `${hovered.x}%` }}
        >
          {format(data[hover])}
        </div>
      )}
    </div>
  );
}
