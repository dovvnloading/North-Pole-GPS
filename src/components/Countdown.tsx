import { LAUNCH_TIME } from "../core/mission";

export default function Countdown({ now }: { now: number }) {
  const remaining = Math.max(0, LAUNCH_TIME - now);
  const values = [
    Math.floor(remaining / 86400000),
    Math.floor(remaining / 3600000) % 24,
    Math.floor(remaining / 60000) % 60,
    Math.floor(remaining / 1000) % 60,
  ];
  return (
    <div
      className="countdown"
      role="timer"
      aria-label={`Launch in ${values[0]} days, ${values[1]} hours and ${values[2]} minutes`}
    >
      <span className="countdown-label">
        <span className="status-dot" />
        {remaining > 0 ? "COUNTDOWN TO LIFT-OFF" : "THE CHRISTMAS FLIGHT"}
      </span>
      <div className="countdown-values">
        {values.map((value, i) => (
          <div key={i} className="countdown-unit">
            <strong>{String(value).padStart(2, "0")}</strong>
            <span>{["DAYS", "HRS", "MIN", "SEC"][i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
