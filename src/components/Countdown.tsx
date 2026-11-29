import { LAUNCH_TIME } from "../core/mission";

export default function Countdown({ now }: { now: number }) {
  if (now >= LAUNCH_TIME) return null;
  const remaining = LAUNCH_TIME - now;
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor(remaining / 3600000) % 24;
  return (
    <p
      className="countdown"
      role="timer"
      aria-label={`Lift-off in ${days} days and ${hours} hours`}
    >
      <strong>
        {days}d {hours}h
      </strong>{" "}
      until lift-off
    </p>
  );
}
