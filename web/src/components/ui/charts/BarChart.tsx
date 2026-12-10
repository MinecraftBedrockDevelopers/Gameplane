import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { barLayout, roundedTopBar } from "./geometry";

export interface BarChartProps {
  /** Non-negative values, one bar each. Renders nothing for an empty series. */
  values: number[];
  /** Pixel height of the plot. */
  height?: number;
  /** text-* class providing the bar color via currentColor (theme tokens). */
  accentClass?: string;
  /** Rounded value labels above the bars; defaults to on. */
  showValueLabels?: boolean;
  /** Category labels rendered under each bar (caller supplies i18n'd text). */
  labels?: string[];
  /** Formats the labels; defaults to the rounded integer. */
  formatValue?: (value: number) => string;
  /** Accessible name for the plot. */
  ariaLabel?: string;
  /** Fixed top of the value domain (e.g. 100 for percentages). */
  yMax?: number;
  className?: string;
}

/**
 * Responsive bar chart with rounded caps (d3-scale geometry, bklit-ui style).
 * Hovering a bar dims the others; labels are HTML overlays so they never
 * stretch with the viewBox. Bars take their color from `currentColor`.
 */
export function BarChart({
  values,
  height = 48,
  accentClass = "text-accent",
  showValueLabels = true,
  labels,
  formatValue,
  ariaLabel,
  yMax,
  className,
}: BarChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const rects = useMemo(() => barLayout(values, 100, height, 4, yMax !== undefined ? { yMax } : {}), [values, height, yMax]);

  if (values.length === 0) return null;

  const format = formatValue ?? ((value: number) => String(Math.round(value)));

  return (
    <div className={cn("relative", className)}>
      <svg
        viewBox={`0 0 100 ${height}`}
        preserveAspectRatio="none"
        style={{ height }}
        className={cn("block w-full", accentClass)}
        role="img"
        aria-label={ariaLabel}
      >
        {rects.map((rect, i) => (
          <path
            key={i}
            d={roundedTopBar(rect)}
            fill="currentColor"
            opacity={hover === null || hover === i ? 1 : 0.45}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          />
        ))}
      </svg>
      {showValueLabels && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-full">
          {rects.map((rect, i) => (
            <span
              key={i}
              className="absolute -translate-x-1/2 font-mono text-[10px] text-muted"
              style={{ left: `${rect.x + rect.width / 2}%`, top: -16 }}
            >
              {format(values[i])}
            </span>
          ))}
        </div>
      )}
      {labels && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-full flex">
          {rects.map((rect, i) => (
            <span
              key={i}
              className="absolute -translate-x-1/2 whitespace-nowrap text-[10px] text-muted"
              style={{ left: `${rect.x + rect.width / 2}%`, top: 4 }}
            >
              {labels[i] ?? ""}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
