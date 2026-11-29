import { describe, expect, it } from "vitest";
import { fitGlobeDistance } from "../src/renderers/camera-fit";
import {
  clampMapZoom,
  distanceForZoom,
  MAP_ZOOM_STEP,
  MAX_MAP_ZOOM,
  MIN_MAP_ZOOM,
  zoomForDistance,
} from "../src/renderers/zoom";

describe("shared map and globe zoom", () => {
  it("retains the same zoom when moving between desktop and mobile camera fits", () => {
    const desktop = fitGlobeDistance(900, 500);
    const mobile = fitGlobeDistance(330, 350);
    for (const zoom of [MIN_MAP_ZOOM, 0.85, 1, 1.4, MAX_MAP_ZOOM]) {
      const resizedDistance =
        distanceForZoom(desktop, zoom) * (mobile / desktop);
      expect(zoomForDistance(mobile, resizedDistance)).toBeCloseTo(zoom, 10);
    }
  });

  it("continues button zoom from a manually chosen camera scale", () => {
    const base = fitGlobeDistance(800, 500);
    const manualDistance = distanceForZoom(base, 1.35);
    const reported = zoomForDistance(base, manualDistance);
    const closer = distanceForZoom(base, reported + MAP_ZOOM_STEP);
    const farther = distanceForZoom(base, reported - MAP_ZOOM_STEP);
    expect(closer).toBeLessThan(manualDistance);
    expect(farther).toBeGreaterThan(manualDistance);
    expect(zoomForDistance(base, closer)).toBeCloseTo(1.5, 10);
    expect(zoomForDistance(base, farther)).toBeCloseTo(1.2, 10);
  });

  it("keeps every input method within the published zoom limits", () => {
    expect(clampMapZoom(MIN_MAP_ZOOM - MAP_ZOOM_STEP)).toBe(MIN_MAP_ZOOM);
    expect(clampMapZoom(MAX_MAP_ZOOM + MAP_ZOOM_STEP)).toBe(MAX_MAP_ZOOM);
    for (const invalid of [NaN, Infinity, -Infinity])
      expect(clampMapZoom(invalid)).toBe(1);
    expect(zoomForDistance(4, 100)).toBe(MIN_MAP_ZOOM);
    expect(zoomForDistance(4, 0.5)).toBe(MAX_MAP_ZOOM);
  });
});
