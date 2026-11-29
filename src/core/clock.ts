import { LAUNCH_TIME, PREVIEW_TIME, RETURN_TIME } from "./mission";

export const REHEARSAL_SPEEDS = [1, 60, 600] as const;
export type RehearsalSpeed = (typeof REHEARSAL_SPEEDS)[number];
/** A virtual-time anchor sampled with a monotonic clock, never by tick count. */
export interface RehearsalClock {
  epoch: number;
  monotonicAt: number;
  speed: RehearsalSpeed;
  playing: boolean;
}

export function clampMissionTime(
  value: number,
  fallback = PREVIEW_TIME,
): number {
  return Math.min(
    RETURN_TIME,
    Math.max(LAUNCH_TIME, Number.isFinite(value) ? value : fallback),
  );
}

export function sampleRehearsal(
  clock: RehearsalClock,
  monotonicNow: number,
): number {
  const elapsed = Number.isFinite(monotonicNow)
    ? Math.max(0, monotonicNow - clock.monotonicAt)
    : 0;
  return clampMissionTime(
    clock.epoch + (clock.playing ? elapsed * clock.speed : 0),
  );
}

export function startRehearsalAt(
  epoch: number,
  monotonicNow: number,
  speed: RehearsalSpeed = 60,
): RehearsalClock {
  const clamped = clampMissionTime(epoch);
  return {
    epoch: clamped,
    monotonicAt: monotonicNow,
    speed,
    playing: clamped < RETURN_TIME,
  };
}

export function seekRehearsal(
  clock: RehearsalClock,
  epoch: number,
  monotonicNow: number,
): RehearsalClock {
  const clamped = clampMissionTime(epoch, sampleRehearsal(clock, monotonicNow));
  return {
    ...clock,
    epoch: clamped,
    monotonicAt: monotonicNow,
    playing: clock.playing && clamped < RETURN_TIME,
  };
}

export function toggleRehearsal(
  clock: RehearsalClock,
  monotonicNow: number,
): RehearsalClock {
  const sampled = sampleRehearsal(clock, monotonicNow);
  // A finished mission has a meaningful Play action: replay from take-off.
  if (!clock.playing && sampled >= RETURN_TIME)
    return startRehearsalAt(LAUNCH_TIME, monotonicNow, clock.speed);
  return {
    ...clock,
    epoch: sampled,
    monotonicAt: monotonicNow,
    playing: !clock.playing && sampled < RETURN_TIME,
  };
}

export function changeRehearsalSpeed(
  clock: RehearsalClock,
  speed: number,
  monotonicNow: number,
): RehearsalClock {
  if (!REHEARSAL_SPEEDS.includes(speed as RehearsalSpeed)) return clock;
  const epoch = sampleRehearsal(clock, monotonicNow);
  return {
    ...clock,
    epoch,
    monotonicAt: monotonicNow,
    speed: speed as RehearsalSpeed,
    playing: clock.playing && epoch < RETURN_TIME,
  };
}
