import { useEffect, useRef, useState } from "react";
import LiteMap from "./LiteMap";
import type { GlobeProps } from "./types";
import "./globe.css";

export default function Globe(props: GlobeProps) {
  const container = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  latest.current = props;
  const [unavailable, setUnavailable] = useState(false);
  const flat = props.mode === "2d" || unavailable;

  useEffect(() => {
    if (flat || !container.current || !label.current) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    // A 2D visit never needs to download the 3D engine. Ignore late imports
    // after view changes, including React's development effect replay.
    void import("./earth-scene")
      .then(({ createEarthScene }) => {
        if (cancelled || !container.current || !label.current) return;
        cleanup = createEarthScene(
          container.current,
          label.current,
          () => latest.current,
          () => setUnavailable(true),
        );
      })
      .catch(() => {
        if (!cancelled) setUnavailable(true);
      });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [flat]);

  return (
    <div
      className={`earth-view ${flat ? "earth-view--flat" : ""} ${props.reducedMotion ? "earth-view--still" : ""}`}
    >
      <div className="earth-ambience" aria-hidden="true" />
      {flat ? (
        <LiteMap {...props} />
      ) : (
        <>
          <div className="earth-orbit earth-orbit--outer" aria-hidden="true">
            <span>N</span>
            <i />
          </div>
          <div className="earth-canvas" ref={container} />
          <div className="earth-sleigh-label" ref={label} aria-hidden="true">
            <span className="earth-sleigh-callsign">
              <i /> SANTA–01
            </span>
            <span>
              {props.mission.phase === "flight"
                ? "A little magic in motion"
                : props.mission.phase === "complete" ||
                    props.mission.phase === "archive"
                  ? "Home at the North Pole"
                  : "All good things are on their way"}
            </span>
          </div>
        </>
      )}
      {unavailable && props.mode === "3d" && (
        <span className="map-fallback-note" role="status">
          Lightweight map · 3D is unavailable on this device
        </span>
      )}
    </div>
  );
}
