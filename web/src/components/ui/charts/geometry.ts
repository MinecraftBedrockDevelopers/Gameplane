// Pure chart geometry built on d3-scale/d3-shape (bklit-ui-style charts,
// reimplemented for the HeroUI-first stack). Kept free of React so the math
// is unit-testable and the components stay thin.

import { area as d3Area, line as d3Line, curveMonotoneX, curveLinear } from "d3-shape";
import { scaleLinear } from "d3-scale";

export interface ChartPoint {
  x: number;
  y: number;
}

export interface ScaleOptions {
  /** Fixed top of the y domain; defaults to the data max with headroom. */
  yMax?: number;
  /** Fixed bottom of the y domain; defaults to 0 (or the data min if negative). */
  yMin?: number;
}

/**
 * Maps a series onto chart coordinates: x spread evenly across the width, y
 * scaled through d3-scale. Like the legacy Sparkline, the default domain fits
 * the data (10% headroom above the max) so low-variance series stay legible.
 */
export function scalePoints(data: number[], width: number, height: number, options: ScaleOptions = {}): ChartPoint[] {
  if (data.length === 0 || width <= 0 || height <= 0) return [];
  const maxData = Math.max(...data);
  const yMax = options.yMax ?? (maxData > 0 ? maxData * 1.1 : 1);
  const yMin = options.yMin ?? Math.min(0, ...data);
  const y = scaleLinear().domain([yMin, yMax]).range([height, 0]);
  const step = data.length > 1 ? width / (data.length - 1) : 0;
  return data.map((value, i) => ({ x: i * step, y: y(value) }));
}

/** Filled area path from the points down to the baseline. */
export function areaPath(points: ChartPoint[], baseline: number, smooth = true): string {
  if (points.length === 0) return "";
  const path = d3Area<ChartPoint>()
    .x((p) => p.x)
    .y1((p) => p.y)
    .y0(baseline)
    .curve(smooth ? curveMonotoneX : curveLinear);
  return path(points) ?? "";
}

/** Stroke path through the points. */
export function linePath(points: ChartPoint[], smooth = true): string {
  if (points.length === 0) return "";
  const path = d3Line<ChartPoint>()
    .x((p) => p.x)
    .y((p) => p.y)
    .curve(smooth ? curveMonotoneX : curveLinear);
  return path(points) ?? "";
}

export interface BarRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Evenly spaced bars across the width with `gap` between neighbours. */
export function barLayout(values: number[], width: number, height: number, gap = 4, options: ScaleOptions = {}): BarRect[] {
  if (values.length === 0 || width <= 0 || height <= 0) return [];
  const maxData = Math.max(...values);
  const yMax = options.yMax ?? (maxData > 0 ? maxData : 1);
  const yMin = options.yMin ?? 0;
  const y = scaleLinear().domain([yMin, yMax]).range([height, 0]);
  const slot = width / values.length;
  const barWidth = Math.max(slot - gap, 1);
  return values.map((value, i) => {
    const top = y(value);
    return {
      x: i * slot + (slot - barWidth) / 2,
      y: top,
      width: barWidth,
      height: Math.max(height - top, 0),
    };
  });
}

/** SVG path for a bar with rounded top corners (rounded caps, square base). */
export function roundedTopBar(rect: BarRect, radius = 3): string {
  const r = Math.min(radius, rect.width / 2, rect.height);
  const { x, y, width, height } = rect;
  const bottom = y + height;
  return [
    `M ${x} ${bottom}`,
    `L ${x} ${y + r}`,
    `Q ${x} ${y} ${x + r} ${y}`,
    `L ${x + width - r} ${y}`,
    `Q ${x + width} ${y} ${x + width} ${y + r}`,
    `L ${x + width} ${bottom}`,
    "Z",
  ].join(" ");
}
