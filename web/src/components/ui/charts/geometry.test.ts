import { describe, it, expect } from "vitest";
import { areaPath, barLayout, linePath, roundedTopBar, scalePoints, type BarRect } from "./geometry";

describe("scalePoints", () => {
  it("maps a 0..100 series onto the full height", () => {
    const points = scalePoints([0, 100], 100, 100);
    expect(points).toEqual([
      { x: 0, y: 100 },
      { x: 100, y: 0 },
    ]);
  });

  it("spreads points evenly across the width", () => {
    const points = scalePoints([1, 1, 1], 90, 10);
    expect(points.map((p) => p.x)).toEqual([0, 45, 90]);
  });

  it("fits the domain to the data with 10% headroom", () => {
    const points = scalePoints([10, 20], 100, 100);
    // max 20 + 10% headroom → 22 is the top of the domain.
    expect(points[1].y).toBeCloseTo(100 - (20 / 22) * 100, 5);
  });

  it("honors a fixed yMax", () => {
    const points = scalePoints([50], 100, 100, { yMax: 100 });
    expect(points[0].y).toBe(50);
  });

  it("uses the data min as the domain floor when negative", () => {
    const points = scalePoints([-10, 10], 100, 100);
    expect(points[0].y).toBe(100);
    expect(points[1].y).toBe(0);
  });

  it("returns no points for empty data or zero bounds", () => {
    expect(scalePoints([], 100, 100)).toEqual([]);
    expect(scalePoints([1], 0, 100)).toEqual([]);
    expect(scalePoints([1], 100, 0)).toEqual([]);
  });

  it("places a single point at x=0", () => {
    expect(scalePoints([5], 100, 10)[0].x).toBe(0);
  });
});

describe("areaPath", () => {
  it("builds a smooth closed area path", () => {
    const points = scalePoints([0, 50, 100], 100, 100);
    const path = areaPath(points, 100);
    expect(path.startsWith("M")).toBe(true);
    expect(path).toContain("C");
    expect(path.endsWith("Z")).toBe(true);
  });

  it("falls back to straight segments without smoothing", () => {
    const points = scalePoints([0, 50, 100], 100, 100);
    expect(areaPath(points, 100, false)).not.toContain("C");
  });

  it("returns an empty path without points", () => {
    expect(areaPath([], 100)).toBe("");
  });
});

describe("linePath", () => {
  it("builds a smooth open path", () => {
    const points = scalePoints([0, 50, 100], 100, 100);
    const path = linePath(points);
    expect(path.startsWith("M")).toBe(true);
    expect(path).toContain("C");
    expect(path.endsWith("Z")).toBe(false);
  });

  it("returns an empty path without points", () => {
    expect(linePath([])).toBe("");
  });
});

describe("barLayout", () => {
  it("lays out evenly spaced bars with gaps", () => {
    const rects = barLayout([10, 20], 100, 50, 4);
    expect(rects).toEqual([
      { x: 2, y: 25, width: 46, height: 25 },
      { x: 52, y: 0, width: 46, height: 50 },
    ]);
  });

  it("scales against a fixed yMax", () => {
    const rects = barLayout([25], 100, 100, 0, { yMax: 100 });
    expect(rects[0].y).toBe(75);
    expect(rects[0].height).toBe(25);
  });

  it("returns no bars for empty data or zero bounds", () => {
    expect(barLayout([], 100, 50)).toEqual([]);
    expect(barLayout([1], 0, 50)).toEqual([]);
    expect(barLayout([1], 100, 0)).toEqual([]);
  });
});

describe("roundedTopBar", () => {
  const rect: BarRect = { x: 10, y: 20, width: 30, height: 40 };

  it("draws a closed path with rounded top corners", () => {
    const path = roundedTopBar(rect, 3);
    expect(path.startsWith("M 10 60")).toBe(true);
    expect(path).toContain("Q 10 20 13 20");
    expect(path).toContain("Q 40 20 40 23");
    expect(path.endsWith("Z")).toBe(true);
  });

  it("clamps the radius to half the bar width", () => {
    const narrow = roundedTopBar({ x: 0, y: 0, width: 4, height: 40 }, 3);
    expect(narrow).toContain("Q 0 0 2 0");
    expect(narrow).toContain("Q 4 0 4 3");
  });

  it("clamps the radius to the bar height for flat bars", () => {
    const flat = roundedTopBar({ x: 0, y: 38, width: 30, height: 2 }, 3);
    expect(flat).toContain("Q 0 38 2 38");
  });
});
