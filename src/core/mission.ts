import { CATALOG } from "./catalog";

/** All telemetry in this module belongs to an authored fictional mission. */
export const SEASON = 2026;
export const SEASON_REVISION = "2026.1";
export const LAUNCH_TIME = Date.parse("2026-12-24T04:00:00Z");
export const RETURN_TIME = Date.parse("2026-12-25T15:00:00Z");
export const PREFLIGHT_TIME = LAUNCH_TIME - 30 * 60_000;
export const ARCHIVE_TIME = Date.parse("2027-01-01T00:00:00Z");
export const ETA_WINDOW_MINUTES = 15;
const CHRISTMAS_EVE = Date.parse("2026-12-24T00:00:00Z");
const DWELL = 2 * 60_000;
const MINIMUM_TRANSIT = 2 * 60_000;
const EARTH_RADIUS_KM = 6371.0088;
const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

export interface Position {
  lat: number;
  lon: number;
}
export interface City extends Position {
  id: string;
  name: string;
  country: string;
  timeZone: string;
  region: string;
  story: string;
  landmark?: string;
}
export interface Waypoint extends City {
  arrival: number;
  departure: number;
  /** Authored gift count, not population or observed delivery data. */
  gifts: number;
}
export interface Mission {
  phase: "preparation" | "preflight" | "flight" | "complete" | "archive";
  position: Position;
  current: Waypoint | null;
  previous: Waypoint | null;
  next: Waypoint | null;
  /** Fraction of fictional gifts delivered (0–1); not elapsed-time fraction. */
  progress: number;
  elapsed: number;
  giftsDelivered: number;
  totalGifts: number;
  /** Stops whose delivery dwell has completed. */
  visitedCount: number;
  speedKmh: number;
  distanceKm: number;
  bearing: number;
}
export interface CityStatus {
  state: "upcoming" | "current" | "visited" | "unsupported";
  arrival: number | null;
  departure: number | null;
  waypoint: Waypoint | null;
}

export const NORTH_POLE: City = {
  id: "north-pole",
  name: "North Pole",
  country: "Santa’s workshop",
  lat: 90,
  lon: 0,
  timeZone: "UTC",
  region: "Arctic",
  landmark: "North Pole Mission Control",
  story:
    "Where the story begins, and where the crew returns. The workshop lights stay on until every last waypoint is a little brighter.",
};

function hash(value: string): number {
  let result = 2166136261;
  for (let i = 0; i < value.length; i++)
    result = Math.imul(result ^ value.charCodeAt(i), 16777619);
  return result >>> 0;
}
const scheduled = CATALOG.map(({ utcOffset, arrivalHour, ...city }) => ({
  city,
  desired: CHRISTMAS_EVE + ((arrivalHour ?? 20) - utcOffset) * 3_600_000,
})).sort(
  (a, b) =>
    a.desired - b.desired ||
    b.city.lat - a.city.lat ||
    b.city.lon - a.city.lon ||
    a.city.id.localeCompare(b.city.id, "en"),
);

// Deterministic, frozen UTC times. Local display formatting never changes this route.
let previousDeparture = LAUNCH_TIME;
export const WAYPOINTS: Waypoint[] = scheduled.map(({ city, desired }) => {
  const arrival = Math.max(desired, previousDeparture + MINIMUM_TRANSIT);
  const departure = arrival + DWELL;
  previousDeparture = departure;
  return Object.freeze({
    ...city,
    arrival,
    departure,
    gifts: (50 + (hash(city.id) % 151)) * 100_000,
  });
});
Object.freeze(WAYPOINTS);
export const CITIES: City[] = WAYPOINTS;
const waypointById = new Map(WAYPOINTS.map((city) => [city.id, city]));
const previewCity = waypointById.get("copenhagen")!;
const previewIndex = WAYPOINTS.indexOf(previewCity);
export const PREVIEW_TIME = Math.floor(
  (WAYPOINTS[previewIndex - 1].departure + previewCity.arrival) / 2,
);
export const TOTAL_GIFTS = WAYPOINTS.reduce((sum, city) => sum + city.gifts, 0);
const giftPrefix = [0];
const distancePrefix = [0];
for (let i = 0; i < WAYPOINTS.length; i++) {
  giftPrefix.push(giftPrefix[i] + WAYPOINTS[i].gifts);
  distancePrefix.push(
    distancePrefix[i] +
      distanceKm(i === 0 ? NORTH_POLE : WAYPOINTS[i - 1], WAYPOINTS[i]),
  );
}
export const TOTAL_DISTANCE_KM =
  distancePrefix[WAYPOINTS.length] + distanceKm(WAYPOINTS.at(-1)!, NORTH_POLE);

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
function normalizeLon(lon: number): number {
  return ((((lon + 180) % 360) + 360) % 360) - 180;
}
type Vector = [number, number, number];
function vector(p: Position): Vector {
  const lat = p.lat * RAD,
    lon = p.lon * RAD,
    cos = Math.cos(lat);
  return [cos * Math.cos(lon), Math.sin(lat), cos * Math.sin(lon)];
}
function normalize(v: Vector): Vector {
  const length = Math.hypot(...v);
  return [v[0] / length, v[1] / length, v[2] / length];
}
function coordinate(v: Vector): Position {
  const [x, y, z] = normalize(v);
  return {
    lat: Math.asin(clamp(y, -1, 1)) * DEG,
    lon: normalizeLon(Math.atan2(z, x) * DEG),
  };
}
function dot(a: Vector, b: Vector): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
function cross(a: Vector, b: Vector): Vector {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}
function mix(a: Vector, b: Vector, t: number): Vector {
  return [
    a[0] * (1 - t) + b[0] * t,
    a[1] * (1 - t) + b[1] * t,
    a[2] * (1 - t) + b[2] * t,
  ];
}

/** Shortest great-circle interpolation, including a deterministic antipodal arc. */
export function interpolatePosition(
  a: Position,
  b: Position,
  fraction: number,
): Position {
  const t = Number.isFinite(fraction) ? clamp(fraction, 0, 1) : 0;
  if (t === 0) return { lat: a.lat, lon: normalizeLon(a.lon) };
  if (t === 1) return { lat: b.lat, lon: normalizeLon(b.lon) };
  const va = vector(a),
    vb = vector(b),
    cosine = clamp(dot(va, vb), -1, 1);
  if (cosine > 0.999999) return coordinate(mix(va, vb, t));
  const angle = Math.acos(cosine);
  if (cosine < -0.999999) {
    // No unique shortest arc exists for antipodes. Pick a reproducible orthogonal
    // direction and go through it; exact endpoints are retained above.
    const axis: Vector = Math.abs(va[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0];
    const tangent = normalize(cross(axis, va));
    return coordinate([
      va[0] * Math.cos(Math.PI * t) + tangent[0] * Math.sin(Math.PI * t),
      va[1] * Math.cos(Math.PI * t) + tangent[1] * Math.sin(Math.PI * t),
      va[2] * Math.cos(Math.PI * t) + tangent[2] * Math.sin(Math.PI * t),
    ]);
  }
  const sin = Math.sin(angle),
    s1 = Math.sin((1 - t) * angle) / sin,
    s2 = Math.sin(t * angle) / sin;
  return coordinate([
    va[0] * s1 + vb[0] * s2,
    va[1] * s1 + vb[1] * s2,
    va[2] * s1 + vb[2] * s2,
  ]);
}

export function distanceKm(a: Position, b: Position): number {
  const dLat = (b.lat - a.lat) * RAD,
    dLon = (b.lon - a.lon) * RAD;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(clamp(h, 0, 1)));
}

export function bearingDegrees(a: Position, b: Position): number {
  if (distanceKm(a, b) < 0.000001 || Math.abs(a.lat) > 89.99999) return 0;
  const latA = a.lat * RAD,
    latB = b.lat * RAD,
    lon = (b.lon - a.lon) * RAD;
  return (
    (Math.atan2(
      Math.sin(lon) * Math.cos(latB),
      Math.cos(latA) * Math.sin(latB) -
        Math.sin(latA) * Math.cos(latB) * Math.cos(lon),
    ) *
      DEG +
      360) %
    360
  );
}

/** Index of the first stop whose departure is later than the supplied time. */
function nextIncompleteIndex(time: number): number {
  let low = 0,
    high = WAYPOINTS.length;
  while (low < high) {
    const middle = (low + high) >>> 1;
    if (WAYPOINTS[middle].departure <= time) low = middle + 1;
    else high = middle;
  }
  return low;
}

/** Pure, seek-safe snapshot: no timers, accumulated counters, random or I/O. */
export function deriveMission(epochMs: number): Mission {
  const time = Number.isFinite(epochMs) ? epochMs : LAUNCH_TIME - 1;
  const phase: Mission["phase"] =
    time >= ARCHIVE_TIME
      ? "archive"
      : time >= RETURN_TIME
        ? "complete"
        : time >= LAUNCH_TIME
          ? "flight"
          : time >= PREFLIGHT_TIME
            ? "preflight"
            : "preparation";
  const before = time < LAUNCH_TIME,
    after = time >= RETURN_TIME;
  const index = nextIncompleteIndex(time);
  const stop = WAYPOINTS[index] ?? null;
  const current =
    !before && !after && stop && time >= stop.arrival ? stop : null;
  const previous = index > 0 ? WAYPOINTS[index - 1] : null;
  const next = before
    ? WAYPOINTS[0]
    : after
      ? null
      : current
        ? (WAYPOINTS[index + 1] ?? null)
        : stop;
  let position: Position = NORTH_POLE;
  let travelled = 0,
    speedKmh = 0,
    bearing = 0;
  let giftsDelivered = before ? 0 : after ? TOTAL_GIFTS : giftPrefix[index];
  if (current) {
    position = { lat: current.lat, lon: current.lon };
    travelled = distancePrefix[index + 1];
    const fraction = clamp(
      (time - current.arrival) / (current.departure - current.arrival),
      0,
      1,
    );
    giftsDelivered += Math.floor(current.gifts * fraction);
  } else if (!before && !after) {
    const from = previous ?? NORTH_POLE,
      to = stop ?? NORTH_POLE;
    const start = previous?.departure ?? LAUNCH_TIME,
      end = stop?.arrival ?? RETURN_TIME;
    const fraction = clamp((time - start) / (end - start), 0, 1);
    position = interpolatePosition(from, to, fraction);
    const legDistance = distanceKm(from, to);
    travelled = distancePrefix[index] + legDistance * fraction;
    speedKmh = legDistance / ((end - start) / 3_600_000);
    bearing = bearingDegrees(position, to);
  } else if (after) travelled = TOTAL_DISTANCE_KM;
  return {
    phase,
    position: { lat: position.lat, lon: position.lon },
    current,
    previous: before ? null : previous,
    next,
    progress: giftsDelivered / TOTAL_GIFTS,
    elapsed: clamp(time - LAUNCH_TIME, 0, RETURN_TIME - LAUNCH_TIME),
    giftsDelivered,
    totalGifts: TOTAL_GIFTS,
    visitedCount: before ? 0 : after ? WAYPOINTS.length : index,
    speedKmh,
    distanceKm: travelled,
    bearing,
  };
}

/** A city's planned stop, not a precise address ETA or promise of delivery. */
export function getCityStatus(cityId: string, epochMs: number): CityStatus {
  const waypoint = waypointById.get(cityId);
  if (!waypoint)
    return {
      state: "unsupported",
      arrival: null,
      departure: null,
      waypoint: null,
    };
  const time = Number.isFinite(epochMs) ? epochMs : LAUNCH_TIME - 1;
  return {
    state:
      time < waypoint.arrival
        ? "upcoming"
        : time < waypoint.departure
          ? "current"
          : "visited",
    arrival: waypoint.arrival,
    departure: waypoint.departure,
    waypoint,
  };
}

const formatters = new Map<string, Intl.DateTimeFormat>();
const seasonOffsets = new Map(
  CATALOG.map((city) => [city.timeZone, city.utcOffset]),
);
const PINNED_TIME_START = Date.parse("2026-12-23T00:00:00Z");
const PINNED_TIME_END = Date.parse("2026-12-28T00:00:00Z");
export function formatCityTime(
  epochMs: number,
  city: Pick<City, "timeZone">,
  options: Intl.DateTimeFormatOptions = {},
): string {
  if (!Number.isFinite(epochMs)) return "—";
  // Old browser tz databases can predate the 2026 changes in Morocco and Canada.
  // During this published mission, the same frozen offsets that define its UTC
  // schedule also define local display; Intl still handles locale and date rollovers.
  // Outside that narrow season window, ordinary IANA browser formatting applies.
  const pinnedOffset =
    epochMs >= PINNED_TIME_START && epochMs < PINNED_TIME_END
      ? seasonOffsets.get(city.timeZone)
      : undefined;
  const displayedEpoch =
    pinnedOffset === undefined ? epochMs : epochMs + pinnedOffset * 3_600_000;
  const format: Intl.DateTimeFormatOptions = {
    ...(!options.dateStyle && !options.timeStyle
      ? { hour: "2-digit", minute: "2-digit", hourCycle: "h23" as const }
      : {}),
    ...options,
    timeZone: pinnedOffset === undefined ? city.timeZone : "UTC",
  };
  if (pinnedOffset !== undefined) delete format.timeZoneName;
  const key = JSON.stringify(format);
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-GB", format);
    if (formatters.size >= 256) formatters.clear();
    formatters.set(key, formatter);
  }
  const formatted = formatter.format(displayedEpoch);
  if (pinnedOffset === undefined || !options.timeZoneName) return formatted;
  const hours = Math.floor(Math.abs(pinnedOffset)),
    minutes = Math.round((Math.abs(pinnedOffset) - hours) * 60);
  return `${formatted} UTC${pinnedOffset < 0 ? "−" : "+"}${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function normalizeSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’ʻ']/g, "")
    .trim();
}
const searchable = WAYPOINTS.map((city) => ({
  city,
  key: normalizeSearch(
    `${city.name} ${city.country} ${city.region} ${city.id} ${city.landmark ?? ""}`,
  ),
}));
export function searchCities(query: string, limit = 12): Waypoint[] {
  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean);
  return searchable
    .filter(({ key }) => terms.every((term) => key.includes(term)))
    .slice(0, Math.max(0, limit))
    .map(({ city }) => city);
}

export function formatDuration(milliseconds: number): string {
  const seconds = Math.max(
    0,
    Math.floor((Number.isFinite(milliseconds) ? milliseconds : 0) / 1000),
  );
  const hours = Math.floor(seconds / 3600),
    minutes = Math.floor(seconds / 60) % 60,
    rest = seconds % 60;
  return hours > 0
    ? `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`
    : `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

export interface Dispatch {
  id: string;
  at: number;
  title: string;
  text: string;
  cityId?: string;
}
/** Recent authored mission events. Calling this does not play or replay sounds. */
export function getDispatches(epochMs: number, limit = 4): Dispatch[] {
  const time = Number.isFinite(epochMs) ? epochMs : LAUNCH_TIME - 1;
  const entries: Dispatch[] = [
    {
      id: "preparation",
      at: PREFLIGHT_TIME - 23 * 3_600_000,
      title: "A little wonder is on its way",
      text: "The 2026 route is plotted. All that is left is a little patience, a little starlight, and Christmas Eve.",
    },
    {
      id: "preflight",
      at: PREFLIGHT_TIME,
      title: "The final checklist",
      text: "Ribbons tied. Runners polished. Reindeer ready. North Pole Mission Control is counting down.",
    },
    {
      id: "launch",
      at: LAUNCH_TIME,
      title: "We have lift-off",
      text: "Santa-01 is clear of the workshop. Our Christmas journey begins with a heading for the Pacific.",
    },
  ];
  const end = nextIncompleteIndex(time);
  // Bound work to the visible history; the complete world list is not walked per tick.
  for (
    let i = Math.max(0, end - Math.max(limit, 1) - 1);
    i <= Math.min(end, WAYPOINTS.length - 1);
    i++
  ) {
    const city = WAYPOINTS[i];
    entries.push({
      id: `arrival-${city.id}`,
      at: city.arrival,
      cityId: city.id,
      title: `A little brighter in ${city.name}`,
      text: city.story,
    });
  }
  entries.push({
    id: "return",
    at: RETURN_TIME,
    title: "Home for Christmas",
    text: "Every planned stop is complete. The crew is back at the North Pole. Thank you for following the magic.",
  });
  const available = entries
    .filter((entry) => entry.at <= time)
    .sort((a, b) => b.at - a.at);
  // An honest preparation message is available even before the planned preflight day.
  if (!available.length)
    return [{ ...entries[0], at: time }].slice(0, Math.max(0, limit));
  return available.slice(0, Math.max(0, limit));
}
