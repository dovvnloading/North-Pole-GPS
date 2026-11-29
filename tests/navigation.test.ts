import { describe, expect, it } from "vitest";
import { CITIES, LAUNCH_TIME, RETURN_TIME } from "../src/core/mission";
import { clearRehearsalFromHash, parseLocationHash } from "../src/core/navigation";

describe("tracker deep links", () => {
  it("resolves cities even from retired activity routes", () => {
    const city = CITIES.find(item => item.id === "copenhagen");
    for (const path of ["track", "village", "arcade", "passport", "unknown"])
      expect(parseLocationHash(`#/${path}?city=copenhagen`)).toEqual({ city, rehearsalTime: null });
    expect(parseLocationHash("#/track?city=invalid").city).toBeNull();
    expect(parseLocationHash("").city).toBeNull();
  });
  it("accepts explicit preview timestamps within the mission", () => {
    for (const timestamp of [LAUNCH_TIME, LAUNCH_TIME + 3_600_000, RETURN_TIME])
      expect(parseLocationHash(`#/track?mode=rehearsal&t=${timestamp}`).rehearsalTime).toBe(timestamp);
    expect(parseLocationHash(`#/track?t=${LAUNCH_TIME}`).rehearsalTime).toBeNull();
  });
  it("rejects malformed and out-of-season timestamps", () => {
    for (const timestamp of ["", "NaN", "Infinity", String(LAUNCH_TIME - 1), String(RETURN_TIME + 1), `${LAUNCH_TIME}.0`, `+${LAUNCH_TIME}`, `0${LAUNCH_TIME}`])
      expect(parseLocationHash(`#/track?mode=rehearsal&t=${encodeURIComponent(timestamp)}`).rehearsalTime).toBeNull();
  });
  it("returns legacy routes to the tracker and removes all preview parameters", () => {
    const clean = clearRehearsalFromHash(`#/passport?city=copenhagen&mode=rehearsal&t=${LAUNCH_TIME}&mode=rehearsal&tag=one&tag=two`);
    expect(clean).toBe("#/track?city=copenhagen&tag=one&tag=two");
    expect(parseLocationHash(clean).rehearsalTime).toBeNull();
    expect(parseLocationHash(clean).city?.id).toBe("copenhagen");
    expect(clearRehearsalFromHash(clean)).toBe(clean);
  });
});
