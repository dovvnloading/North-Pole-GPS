import { geoGraticule10, geoInterpolate } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import world from "world-atlas/land-110m.json";
import type { Position } from "../core/mission";

// Natural Earth 1:110m land geometry, distributed by world-atlas (ISC).
// Vendored through the lockfile; no third-party map request is made at runtime.
const topology = world as unknown as Topology<{ land: GeometryCollection }>;
export const LAND = feature(topology, topology.objects.land);
export const GRATICULE = geoGraticule10();

export function xyz(position: Position, radius = 1): [number, number, number] {
  const lat = (position.lat * Math.PI) / 180;
  const lon = (position.lon * Math.PI) / 180;
  return [
    radius * Math.cos(lat) * Math.cos(lon),
    radius * Math.sin(lat),
    -radius * Math.cos(lat) * Math.sin(lon),
  ];
}

export function arc(
  a: Position,
  b: Position,
  radius = 1.012,
  steps = 32,
): [number, number, number][] {
  const interpolate = geoInterpolate([a.lon, a.lat], [b.lon, b.lat]);
  return Array.from({ length: steps + 1 }, (_, index) => {
    const t = index / steps;
    const [lon, lat] = interpolate(t);
    return xyz({ lat, lon }, radius + Math.sin(t * Math.PI) * 0.006);
  });
}

export function seededRandom(seed = 7681) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function coordinates(position: Position) {
  return `${Math.abs(position.lat).toFixed(2)}° ${position.lat >= 0 ? "N" : "S"}  /  ${Math.abs(position.lon).toFixed(2)}° ${position.lon >= 0 ? "E" : "W"}`;
}
