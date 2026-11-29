import { CITIES, LAUNCH_TIME, RETURN_TIME, type City } from "./mission";

export type AppView = "track" | "village" | "passport" | "arcade";

export interface NavigationState {
  view: AppView;
  city: City | null;
  rehearsalTime: number | null;
}

const views: readonly AppView[] = ["track", "village", "passport", "arcade"];

function splitHash(hash: string): [string, string] {
  const separator = hash.indexOf("?");
  return separator === -1
    ? [hash, ""]
    : [hash.slice(0, separator), hash.slice(separator + 1)];
}

/** Read a shared app route without consulting or mutating browser state. */
export function parseLocationHash(hash: string): NavigationState {
  const [route, query] = splitHash(hash);
  const path = route.replace(/^#\/?/, "");
  const view = views.find((item) => item === path) ?? "track";
  const params = new URLSearchParams(query);
  const city = CITIES.find((item) => item.id === params.get("city")) ?? null;
  const rawTime = params.get("t");
  const timestamp =
    rawTime !== null && /^\d{13}$/.test(rawTime) ? Number(rawTime) : NaN;
  const rehearsalTime =
    params.get("mode") === "rehearsal" &&
    Number.isSafeInteger(timestamp) &&
    timestamp >= LAUNCH_TIME &&
    timestamp <= RETURN_TIME
      ? timestamp
      : null;

  return { view, city, rehearsalTime };
}

/** Remove shared practice state so returning to today survives a reload. */
export function clearRehearsalFromHash(hash: string): string {
  const [route, query] = splitHash(hash);
  const params = new URLSearchParams(query);
  params.delete("mode");
  params.delete("t");
  return `${route || "#/track"}${params.size ? `?${params}` : ""}`;
}
