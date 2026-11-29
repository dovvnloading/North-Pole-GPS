import { LAUNCH_TIME, RETURN_TIME } from "../core/mission";
export default function Countdown({ now }: { now: number }) {
  if (now >= LAUNCH_TIME)
    return (
      <p className="season-note">
        {now < RETURN_TIME
          ? "The Christmas Eve adventure is underway!"
          : "The sleigh is home. The stories stay with us."}
      </p>
    );
  const remaining = Math.max(0, LAUNCH_TIME - now);
  const values = [
    Math.floor(remaining / 86400000),
    Math.floor(remaining / 3600000) % 24,
    Math.floor(remaining / 60000) % 60,
  ];
  return (
    <div
      className="countdown"
      role="timer"
      aria-label={
        "Santa sets off in " +
        values[0] +
        " days, " +
        values[1] +
        " hours and " +
        values[2] +
        " minutes"
      }
    >
      <span className="countdown-label">Santa sets off in</span>
      <div className="countdown-values">
        {values.map((value, i) => (
          <div className="countdown-unit" key={i}>
            <strong>{String(value).padStart(2, "0")}</strong>
            <span>{["days", "hours", "mins"][i]}</span>
          </div>
        ))}
      </div>
      <span className="countdown-doodle" aria-hidden="true">
        ✶
      </span>
    </div>
  );
}
