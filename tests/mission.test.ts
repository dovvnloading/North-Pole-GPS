import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/core/catalog";
import {
  changeRehearsalSpeed,
  clampMissionTime,
  sampleRehearsal,
  seekRehearsal,
  startRehearsalAt,
  toggleRehearsal,
} from "../src/core/clock";
import {
  ARCHIVE_TIME,
  CITIES,
  ETA_WINDOW_MINUTES,
  LAUNCH_TIME,
  NORTH_POLE,
  PREFLIGHT_TIME,
  PREVIEW_TIME,
  RETURN_TIME,
  TOTAL_DISTANCE_KM,
  TOTAL_GIFTS,
  WAYPOINTS,
  bearingDegrees,
  deriveMission,
  distanceKm,
  formatCityTime,
  formatDuration,
  getCityStatus,
  getDispatches,
  interpolatePosition,
  normalizeSearch,
  searchCities,
} from "../src/core/mission";

const first = WAYPOINTS[0];
const last = WAYPOINTS.at(-1)!;

describe("2026 route data contract", () => {
  it("ships at least 150 distinct planned city visits across six geographic regions", () => {
    expect(WAYPOINTS.length).toBeGreaterThanOrEqual(150);
    expect(new Set(CITIES.map((city) => city.id)).size).toBe(CITIES.length);
    expect(
      new Set(CITIES.map((city) => city.region)).size,
    ).toBeGreaterThanOrEqual(6);
    expect(WAYPOINTS[0].id).toBe("kiritimati");
    expect(last.id).toBe("pago-pago");
  });
  it("has bounded coordinates, valid IANA zones and original descriptive copy", () => {
    for (const city of CITIES) {
      expect(city.lat, city.id).toBeGreaterThanOrEqual(-90);
      expect(city.lat, city.id).toBeLessThanOrEqual(90);
      expect(city.lon, city.id).toBeGreaterThanOrEqual(-180);
      expect(city.lon, city.id).toBeLessThan(180);
      expect(
        () =>
          new Intl.DateTimeFormat("en", { timeZone: city.timeZone }).format(
            LAUNCH_TIME,
          ),
        city.id,
      ).not.toThrow();
      expect(city.story.length, city.id).toBeGreaterThan(40);
    }
  });
  it("has strict non-overlapping UTC dwell and travel intervals within the flight", () => {
    let previous = LAUNCH_TIME;
    for (const city of WAYPOINTS) {
      expect(city.arrival, city.id).toBeGreaterThan(previous);
      expect(city.departure - city.arrival, city.id).toBe(120_000);
      expect(city.departure, city.id).toBeLessThan(RETURN_TIME);
      expect(Number.isSafeInteger(city.gifts) && city.gifts > 0, city.id).toBe(
        true,
      );
      previous = city.departure;
    }
    expect(RETURN_TIME - LAUNCH_TIME).toBe(35 * 3_600_000);
  });
  it("arrives in every city between local Dec 24 18:00 and Dec 25 06:00", () => {
    for (const city of WAYPOINTS) {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: city.timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).formatToParts(city.arrival);
      const get = (key: string) =>
        Number(parts.find((part) => part.type === key)!.value);
      const day = get("day"),
        hour = get("hour");
      expect(get("year"), city.id).toBe(2026);
      expect(get("month"), city.id).toBe(12);
      expect(
        (day === 24 && hour >= 18) || (day === 25 && hour < 6),
        `${city.id}: ${day} December, ${hour}:${get("minute")}`,
      ).toBe(true);
    }
  });
  it("pins UTC offsets matching IANA on the planned season date", () => {
    const reference = Date.parse("2026-12-24T12:00:00Z");
    for (const city of CATALOG) {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: city.timeZone,
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        hourCycle: "h23",
      }).formatToParts(reference);
      const get = (key: string) =>
        Number(parts.find((part) => part.type === key)!.value);
      const localAsUtc = Date.UTC(
        get("year"),
        get("month") - 1,
        get("day"),
        get("hour"),
        get("minute"),
      );
      expect((localAsUtc - reference) / 3_600_000, city.id).toBe(
        city.utcOffset,
      );
    }
  });
  it("has a safe integer planned total and immutable schedule objects", () => {
    expect(TOTAL_GIFTS).toBe(
      WAYPOINTS.reduce((sum, city) => sum + city.gifts, 0),
    );
    expect(Number.isSafeInteger(TOTAL_GIFTS)).toBe(true);
    expect(Object.isFrozen(WAYPOINTS)).toBe(true);
    expect(Object.isFrozen(first)).toBe(true);
  });
});

describe("seasonal state and deterministic telemetry", () => {
  it("shows preparation before the UTC preflight boundary", () => {
    const result = deriveMission(PREFLIGHT_TIME - 1);
    expect(result.phase).toBe("preparation");
    expect(result.position).toEqual({ lat: 90, lon: 0 });
    expect(result.giftsDelivered).toBe(0);
    expect(result.previous).toBeNull();
    expect(result.next).toBe(first);
  });
  it("enters preflight at the exact threshold and flight at launch", () => {
    expect(deriveMission(PREFLIGHT_TIME).phase).toBe("preflight");
    expect(deriveMission(LAUNCH_TIME - 1).phase).toBe("preflight");
    expect(deriveMission(LAUNCH_TIME).phase).toBe("flight");
    expect(deriveMission(LAUNCH_TIME).position).toEqual({ lat: 90, lon: 0 });
  });
  it("gives an en-route rehearsal snapshot aimed at Copenhagen", () => {
    const result = deriveMission(PREVIEW_TIME);
    expect(result.phase).toBe("flight");
    expect(result.current).toBeNull();
    expect(result.next?.id).toBe("copenhagen");
    expect(result.speedKmh).toBeGreaterThan(0);
    expect(result.giftsDelivered).toBeGreaterThan(0);
  });
  it("enters every arrival exactly and leaves every departure exactly", () => {
    for (const city of WAYPOINTS) {
      expect(deriveMission(city.arrival - 1).current, city.id).toBeNull();
      expect(deriveMission(city.arrival).current, city.id).toBe(city);
      expect(deriveMission(city.departure - 1).current, city.id).toBe(city);
      expect(deriveMission(city.departure).current, city.id).toBeNull();
    }
  });
  it("delivers gifts during a stop and holds them steady during transit", () => {
    expect(deriveMission(first.arrival).giftsDelivered).toBe(0);
    expect(deriveMission(first.arrival + 60_000).giftsDelivered).toBe(
      Math.floor(first.gifts / 2),
    );
    expect(deriveMission(first.departure).giftsDelivered).toBe(first.gifts);
    expect(deriveMission(first.departure + 1000).giftsDelivered).toBe(
      first.gifts,
    );
    expect(deriveMission(first.arrival + 1000).speedKmh).toBe(0);
  });
  it("is monotonic, bounded and finite throughout the complete flight", () => {
    let gifts = 0,
      distance = 0;
    for (let time = LAUNCH_TIME; time <= RETURN_TIME; time += 30_000) {
      const result = deriveMission(time);
      expect(result.giftsDelivered).toBeGreaterThanOrEqual(gifts);
      expect(result.giftsDelivered).toBeLessThanOrEqual(TOTAL_GIFTS);
      expect(result.distanceKm).toBeGreaterThanOrEqual(distance - 0.000001);
      expect(result.distanceKm).toBeLessThanOrEqual(
        TOTAL_DISTANCE_KM + 0.000001,
      );
      expect(result.progress).toBeGreaterThanOrEqual(0);
      expect(result.progress).toBeLessThanOrEqual(1);
      for (const value of [
        result.position.lat,
        result.position.lon,
        result.speedKmh,
        result.bearing,
      ])
        expect(Number.isFinite(value)).toBe(true);
      gifts = result.giftsDelivered;
      distance = result.distanceKm;
    }
  });
  it("distinguishes gift completion from returning home", () => {
    const result = deriveMission(last.departure);
    expect(result.phase).toBe("flight");
    expect(result.progress).toBe(1);
    expect(result.visitedCount).toBe(WAYPOINTS.length);
    expect(result.next).toBeNull();
    expect(result.position.lat).not.toBe(90);
  });
  it("clamps at mission completion, then archives without starting a new season", () => {
    const complete = deriveMission(RETURN_TIME);
    expect(complete.phase).toBe("complete");
    expect(complete.position).toEqual({ lat: 90, lon: 0 });
    expect(complete.giftsDelivered).toBe(TOTAL_GIFTS);
    expect(complete.visitedCount).toBe(WAYPOINTS.length);
    expect(complete.distanceKm).toBe(TOTAL_DISTANCE_KM);
    expect(complete.next).toBeNull();
    expect(deriveMission(ARCHIVE_TIME - 1).phase).toBe("complete");
    expect(deriveMission(ARCHIVE_TIME).phase).toBe("archive");
    expect(deriveMission(Date.parse("2028-12-24T20:00:00Z")).phase).toBe(
      "archive",
    );
  });
  it("does not accumulate counter changes when seeking, reloading or changing display zones", () => {
    const original = deriveMission(PREVIEW_TIME);
    deriveMission(RETURN_TIME);
    deriveMission(LAUNCH_TIME);
    formatCityTime(
      PREVIEW_TIME,
      CITIES.find((city) => city.id === "tokyo")!,
    );
    formatCityTime(
      PREVIEW_TIME,
      CITIES.find((city) => city.id === "new-york")!,
    );
    expect(deriveMission(PREVIEW_TIME)).toEqual(original);
    expect(deriveMission(LAUNCH_TIME).giftsDelivered).toBe(0);
  });
  it("handles invalid external timestamps with a finite safe snapshot", () => {
    for (const value of [NaN, Infinity, -Infinity]) {
      const result = deriveMission(value);
      expect(result.giftsDelivered).toBe(0);
      expect(Number.isFinite(result.position.lat)).toBe(true);
      expect(Number.isFinite(result.elapsed)).toBe(true);
    }
  });
});

describe("spherical geometry", () => {
  it("takes the short path over the international date line", () => {
    const midpoint = interpolatePosition(
      { lat: 0, lon: 179 },
      { lat: 0, lon: -179 },
      0.5,
    );
    expect(midpoint.lat).toBeCloseTo(0, 8);
    expect(Math.abs(midpoint.lon)).toBeCloseTo(180, 8);
    expect(distanceKm({ lat: 0, lon: 179 }, { lat: 0, lon: -179 })).toBeCloseTo(
      222.39,
      1,
    );
  });
  it("handles coincident points without NaN", () => {
    expect(
      interpolatePosition({ lat: 30, lon: 40 }, { lat: 30, lon: 40 }, 0.5),
    ).toEqual({ lat: expect.closeTo(30, 8), lon: expect.closeTo(40, 8) });
    expect(distanceKm(NORTH_POLE, NORTH_POLE)).toBe(0);
  });
  it("handles antipodal arcs deterministically and keeps exact endpoints", () => {
    const a = { lat: 0, lon: 0 },
      b = { lat: 0, lon: -180 };
    for (const fraction of [0, 0.01, 0.25, 0.5, 0.99, 1]) {
      const point = interpolatePosition(a, b, fraction);
      expect(Number.isFinite(point.lat) && Number.isFinite(point.lon)).toBe(
        true,
      );
      expect(interpolatePosition(a, b, fraction)).toEqual(point);
    }
    expect(interpolatePosition(a, b, 0)).toEqual(a);
    expect(interpolatePosition(a, b, 1)).toEqual(b);
  });
  it("handles polar and near-antipodal coordinates", () => {
    const cases = [
      [NORTH_POLE, { lat: -90, lon: 0 }],
      [
        { lat: 42, lon: 10 },
        { lat: -41.999999, lon: -169.999999 },
      ],
    ];
    for (const [a, b] of cases) {
      const point = interpolatePosition(a, b, 0.5);
      expect(Math.abs(point.lat)).toBeLessThanOrEqual(90);
      expect(Math.abs(point.lon)).toBeLessThanOrEqual(180);
    }
  });
  it("clamps interpolation and returns bounded headings", () => {
    const a = { lat: 0, lon: 0 },
      b = { lat: 0, lon: 90 };
    expect(interpolatePosition(a, b, -2)).toEqual(a);
    expect(interpolatePosition(a, b, 2)).toEqual(b);
    expect(interpolatePosition(a, b, NaN)).toEqual(a);
    expect(bearingDegrees(a, b)).toBeCloseTo(90, 6);
    expect(bearingDegrees(NORTH_POLE, b)).toBe(0);
    expect(bearingDegrees(a, a)).toBe(0);
  });
});

describe("arrival, formatting and dispatch helpers", () => {
  it("labels upcoming, current and visited cities at exact boundaries", () => {
    expect(getCityStatus(first.id, first.arrival - 1).state).toBe("upcoming");
    expect(getCityStatus(first.id, first.arrival).state).toBe("current");
    expect(getCityStatus(first.id, first.departure).state).toBe("visited");
    expect(getCityStatus("an-unsupported-town", PREVIEW_TIME)).toEqual({
      state: "unsupported",
      arrival: null,
      departure: null,
      waypoint: null,
    });
    expect(ETA_WINDOW_MINUTES).toBe(15);
  });
  it("formats half- and quarter-hour timezones without browser-local leakage", () => {
    const time = Date.parse("2026-12-24T00:00:00Z");
    expect(formatCityTime(time, { timeZone: "Asia/Kathmandu" })).toBe("05:45");
    expect(formatCityTime(time, { timeZone: "Asia/Kolkata" })).toBe("05:30");
    expect(formatCityTime(time, { timeZone: "Pacific/Chatham" })).toBe("13:45");
    expect(formatCityTime(time, { timeZone: "America/St_Johns" })).toBe(
      "20:30",
    );
    expect(formatCityTime(NaN, NORTH_POLE)).toBe("—");
  });
  it("searches diacritics, country names and multiple terms with bounded results", () => {
    expect(normalizeSearch("  Reykjavík ")).toBe("reykjavik");
    expect(searchCities("reykjavik")[0]?.id).toBe("reykjavik");
    expect(searchCities("tokyo japan")[0]?.id).toBe("tokyo");
    expect(searchCities("united states", 3)).toHaveLength(3);
    expect(searchCities("zzzzzz")).toEqual([]);
    expect(searchCities("", 0)).toEqual([]);
  });
  it("formats the pinned 2026 timezone changes with correct local dates and offset labels", () => {
    const time = Date.parse("2026-12-24T00:00:00Z");
    expect(formatCityTime(time, { timeZone: "Africa/Casablanca" })).toBe(
      "00:00",
    );
    expect(formatCityTime(time, { timeZone: "America/Vancouver" })).toBe(
      "17:00",
    );
    expect(
      formatCityTime(
        time,
        { timeZone: "America/Edmonton" },
        { timeZoneName: "short" },
      ),
    ).toBe("18:00 UTC−06:00");
    expect(formatCityTime(time, { timeZone: "America/Winnipeg" })).toBe(
      "19:00",
    );
    expect(
      formatCityTime(
        time,
        { timeZone: "America/Vancouver" },
        { dateStyle: "medium" },
      ),
    ).toBe("23 Dec 2026");
  });
  it("formats countdown durations and clamps negatives", () => {
    expect(formatDuration(-1000)).toBe("00:00");
    expect(formatDuration(65_000)).toBe("01:05");
    expect(formatDuration(3_665_000)).toBe("01:01:05");
    expect(formatDuration(NaN)).toBe("00:00");
  });
  it("keeps a bounded deterministic dispatch history without future events", () => {
    const entries = getDispatches(PREVIEW_TIME, 4);
    expect(entries).toHaveLength(4);
    expect(new Set(entries.map((entry) => entry.id)).size).toBe(entries.length);
    expect(entries.every((entry) => entry.at <= PREVIEW_TIME)).toBe(true);
    expect(
      entries.every(
        (entry, index) => !index || entry.at <= entries[index - 1].at,
      ),
    ).toBe(true);
    getDispatches(RETURN_TIME);
    expect(getDispatches(PREVIEW_TIME)).toEqual(entries);
    expect(getDispatches(RETURN_TIME)[0].id).toBe("return");
    expect(getDispatches(LAUNCH_TIME - 60 * 86_400_000)).toHaveLength(1);
    expect(getDispatches(PREVIEW_TIME, 0)).toEqual([]);
  });
});

describe("rehearsal clock transitions", () => {
  it("derives progress from the monotonic anchor, independent of UI tick frequency", () => {
    const clock = startRehearsalAt(PREVIEW_TIME, 1000, 60);
    for (let tick = 1000; tick <= 9000; tick += 250)
      sampleRehearsal(clock, tick);
    expect(sampleRehearsal(clock, 10_000)).toBe(PREVIEW_TIME + 9000 * 60);
    expect(sampleRehearsal(clock, 10_000)).toBe(sampleRehearsal(clock, 10_000));
  });
  it("captures the exact current virtual time when pausing between visible ticks", () => {
    const playing = startRehearsalAt(PREVIEW_TIME, 1000, 60);
    const paused = toggleRehearsal(playing, 1875);
    expect(paused.epoch).toBe(PREVIEW_TIME + 52_500);
    expect(paused.playing).toBe(false);
    expect(sampleRehearsal(paused, 50_000)).toBe(paused.epoch);
    const resumed = toggleRehearsal(paused, 50_000);
    expect(sampleRehearsal(resumed, 50_500)).toBe(paused.epoch + 30_000);
  });
  it("changes speed without skipping or losing the partial interval", () => {
    const old = startRehearsalAt(PREVIEW_TIME, 1000, 60);
    const faster = changeRehearsalSpeed(old, 600, 1500);
    expect(faster.epoch).toBe(PREVIEW_TIME + 30_000);
    expect(sampleRehearsal(faster, 2000)).toBe(PREVIEW_TIME + 330_000);
    const slower = changeRehearsalSpeed(faster, 1, 2000);
    expect(sampleRehearsal(slower, 3000)).toBe(PREVIEW_TIME + 331_000);
  });
  it("keeps a paused clock paused when seeking or changing speed", () => {
    const paused = toggleRehearsal(startRehearsalAt(PREVIEW_TIME, 1000), 1000);
    const changed = changeRehearsalSpeed(paused, 600, 5000);
    expect(changed.playing).toBe(false);
    const sought = seekRehearsal(changed, LAUNCH_TIME, 10_000);
    expect(sampleRehearsal(sought, 40_000)).toBe(LAUNCH_TIME);
  });
  it("clamps completed playback and makes Play restart from take-off", () => {
    const playing = startRehearsalAt(RETURN_TIME - 1000, 1000, 60);
    expect(sampleRehearsal(playing, 9000)).toBe(RETURN_TIME);
    const finished = seekRehearsal(playing, RETURN_TIME, 9000);
    expect(finished.playing).toBe(false);
    const restarted = toggleRehearsal(finished, 10_000);
    expect(restarted.epoch).toBe(LAUNCH_TIME);
    expect(restarted.playing).toBe(true);
    expect(sampleRehearsal(restarted, 11_000)).toBe(LAUNCH_TIME + 60_000);
  });
  it("rejects unsupported speeds and repairs invalid seek input without poisoning time", () => {
    const clock = startRehearsalAt(PREVIEW_TIME, 1000, 60);
    for (const speed of [0, -1, Infinity, NaN, 20])
      expect(changeRehearsalSpeed(clock, speed, 2000)).toBe(clock);
    const sought = seekRehearsal(clock, NaN, 2000);
    expect(sought.epoch).toBe(PREVIEW_TIME + 60_000);
    expect(clampMissionTime(Infinity)).toBe(PREVIEW_TIME);
    expect(startRehearsalAt(RETURN_TIME + 1000, 0).playing).toBe(false);
    expect(startRehearsalAt(LAUNCH_TIME - 1000, 0).epoch).toBe(LAUNCH_TIME);
  });
  it("never runs backward when a monotonic sample is stale or unavailable", () => {
    const clock = startRehearsalAt(PREVIEW_TIME, 5000, 600);
    expect(sampleRehearsal(clock, 4000)).toBe(PREVIEW_TIME);
    expect(sampleRehearsal(clock, NaN)).toBe(PREVIEW_TIME);
  });
});
