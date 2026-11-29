import { describe, expect, it } from "vitest";
import { CITIES, LAUNCH_TIME, RETURN_TIME } from "../src/core/mission";
import {
  clearRehearsalFromHash,
  parseLocationHash,
} from "../src/core/navigation";

describe("shared navigation routes", () => {
  it("recognizes every app view and falls back safely for unknown routes", () => {
    for (const view of ["track", "village", "passport", "arcade"])
      expect(parseLocationHash(`#/${view}`).view).toBe(view);
    for (const hash of ["", "#", "#/", "#/unknown", "#/village/extra"])
      expect(parseLocationHash(hash).view).toBe("track");
    expect(parseLocationHash("#passport").view).toBe("passport");
  });

  it("resolves known city IDs and ignores unknown or absent cities", () => {
    const city = CITIES.find((item) => item.id === "copenhagen")!;
    expect(parseLocationHash("#/track?city=copenhagen").city).toBe(city);
    expect(parseLocationHash("#/passport?city=not-a-city").city).toBeNull();
    expect(parseLocationHash("#/track").city).toBeNull();
    expect(parseLocationHash("#/track?city=").city).toBeNull();
  });

  it("accepts rehearsal timestamps at both mission boundaries and in between", () => {
    for (const timestamp of [LAUNCH_TIME, LAUNCH_TIME + 3_600_000, RETURN_TIME])
      expect(
        parseLocationHash(`#/track?mode=rehearsal&t=${timestamp}`)
          .rehearsalTime,
      ).toBe(timestamp);
  });

  it("requires explicit rehearsal mode before activating a timestamp", () => {
    for (const suffix of ["", "&mode=current", "&mode=", "&mode=Rehearsal"])
      expect(
        parseLocationHash(`#/track?t=${LAUNCH_TIME}${suffix}`).rehearsalTime,
      ).toBeNull();
  });

  it("rejects malformed, missing and out-of-season replay timestamps", () => {
    const invalid = [
      "",
      "NaN",
      "Infinity",
      "9007199254740992",
      String(LAUNCH_TIME - 1),
      String(RETURN_TIME + 1),
      String(LAUNCH_TIME / 1000),
      `${LAUNCH_TIME}.0`,
      `${LAUNCH_TIME}e0`,
      `+${LAUNCH_TIME}`,
      `-${LAUNCH_TIME}`,
      ` ${LAUNCH_TIME}`,
      `${LAUNCH_TIME} `,
      `0${LAUNCH_TIME}`,
      "0000000000000",
    ];
    for (const timestamp of invalid)
      expect(
        parseLocationHash(
          `#/track?mode=rehearsal&t=${encodeURIComponent(timestamp)}`,
        ).rehearsalTime,
        timestamp,
      ).toBeNull();
    expect(
      parseLocationHash("#/track?mode=rehearsal").rehearsalTime,
    ).toBeNull();
  });
});

describe("returning from a shared practice flight", () => {
  it("preserves the route and selected city while removing replay parameters", () => {
    const hash = `#/passport?city=copenhagen&mode=rehearsal&t=${LAUNCH_TIME}`;
    expect(clearRehearsalFromHash(hash)).toBe("#/passport?city=copenhagen");
  });

  it("preserves unrelated parameters, duplicate values and embedded question marks", () => {
    const hash = `#/village?note=where?next&tag=one&mode=rehearsal&tag=two&t=${RETURN_TIME}&city=copenhagen`;
    const result = clearRehearsalFromHash(hash);
    expect(result.startsWith("#/village?")).toBe(true);
    const params = new URLSearchParams(result.slice(result.indexOf("?") + 1));
    expect(params.get("note")).toBe("where?next");
    expect(params.getAll("tag")).toEqual(["one", "two"]);
    expect(params.get("city")).toBe("copenhagen");
    expect(params.has("mode")).toBe(false);
    expect(params.has("t")).toBe(false);
  });

  it("removes all duplicate replay fields and leaves no dangling query delimiter", () => {
    const hash = `#/arcade?mode=rehearsal&t=${LAUNCH_TIME}&mode=rehearsal&t=${RETURN_TIME}`;
    expect(clearRehearsalFromHash(hash)).toBe("#/arcade");
    expect(clearRehearsalFromHash("")).toBe("#/track");
    expect(clearRehearsalFromHash("#/unknown?mode=rehearsal")).toBe(
      "#/unknown",
    );
  });

  it("does not resume practice when the cleaned URL is parsed after a reload", () => {
    const shared = `#/track?city=copenhagen&mode=rehearsal&t=${LAUNCH_TIME}`;
    expect(parseLocationHash(shared).rehearsalTime).toBe(LAUNCH_TIME);
    const returned = clearRehearsalFromHash(shared);
    const reloaded = parseLocationHash(returned);
    expect(reloaded.rehearsalTime).toBeNull();
    expect(reloaded.view).toBe("track");
    expect(reloaded.city?.id).toBe("copenhagen");
    expect(clearRehearsalFromHash(returned)).toBe(returned);
  });
});
