export const MIN_MAP_ZOOM = 0.7;
export const MAX_MAP_ZOOM = 1.65;
export const MAP_ZOOM_STEP = 0.15;

export function clampMapZoom(value: number) {
  return Math.min(
    MAX_MAP_ZOOM,
    Math.max(MIN_MAP_ZOOM, Number.isFinite(value) ? value : 1),
  );
}

/** The same normalized zoom is retained when the responsive camera fit changes. */
export function distanceForZoom(baseDistance: number, zoom: number) {
  return baseDistance / clampMapZoom(zoom);
}

export function zoomForDistance(baseDistance: number, distance: number) {
  return clampMapZoom(baseDistance / distance);
}
