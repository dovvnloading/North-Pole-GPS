import { CITIES, LAUNCH_TIME, RETURN_TIME, type City } from "./mission";

export interface NavigationState {
  city: City | null;
  rehearsalTime: number | null;
}
function parameters(hash: string) {
  const separator = hash.indexOf("?");
  return new URLSearchParams(separator === -1 ? "" : hash.slice(separator + 1));
}
/** Every URL opens the tracker; retain old city and preview deep links. */
export function parseLocationHash(hash: string): NavigationState {
  const params = parameters(hash);
  const city = CITIES.find(item => item.id === params.get("city")) ?? null;
  const rawTime = params.get("t");
  const timestamp = rawTime !== null && /^\d{13}$/.test(rawTime) ? Number(rawTime) : NaN;
  const rehearsalTime = params.get("mode") === "rehearsal" &&
    Number.isSafeInteger(timestamp) && timestamp >= LAUNCH_TIME && timestamp <= RETURN_TIME
    ? timestamp : null;
  return { city, rehearsalTime };
}
export function clearRehearsalFromHash(hash: string): string {
  const params = parameters(hash);
  params.delete("mode");
  params.delete("t");
  return `#/track${params.size ? `?${params}` : ""}`;
}
