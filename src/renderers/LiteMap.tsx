import { useEffect, useMemo, useRef, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { CITIES, NORTH_POLE, WAYPOINTS } from "../core/mission";
import { GRATICULE, LAND } from "./geography";
import type { GlobeProps } from "./types";

export default function LiteMap(props: GlobeProps) {
  const {
    mission,
    selectedCity,
    epoch,
    follow,
    zoom,
    showRoute,
    onSelectCity,
    onFollowChange,
    theme,
  } = props;
  const [center, setCenter] = useState(0);
  const [vertical, setVertical] = useState(0);
  const previousResetKey = useRef(props.resetKey);
  const start = useRef<{
    x: number;
    y: number;
    center: number;
    vertical: number;
    moved: boolean;
  } | null>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (selectedCity) {
      setCenter(selectedCity.lon);
      setVertical(0);
    }
  }, [selectedCity]);

  useEffect(() => {
    if (follow) {
      setCenter(mission.position.lon);
      setVertical(0);
    }
  }, [follow, mission.position.lon, mission.phase]);

  useEffect(() => {
    if (props.resetKey === previousResetKey.current) return;
    previousResetKey.current = props.resetKey;
    setCenter(0);
    setVertical(0);
  }, [props.resetKey]);

  const projection = useMemo(
    () =>
      geoNaturalEarth1()
        .rotate([-center, 0])
        .translate([480, 265 + vertical])
        .scale(165 * zoom),
    [center, vertical, zoom],
  );
  const path = useMemo(() => geoPath(projection), [projection]);
  const globePath = path({ type: "Sphere" });
  const allRoute = useMemo(
    () => ({
      type: "LineString" as const,
      coordinates: [NORTH_POLE, ...WAYPOINTS, NORTH_POLE].map((city) => [
        city.lon,
        city.lat,
      ]),
    }),
    [],
  );
  const completed = useMemo(
    () => ({
      type: "LineString" as const,
      coordinates: [
        NORTH_POLE,
        ...WAYPOINTS.filter((stop) => stop.departure <= epoch),
        mission.position,
      ].map((point) => [point.lon, point.lat]),
    }),
    [epoch, mission.position],
  );
  const santa = projection([mission.position.lon, mission.position.lat]);

  return (
    <div className={`lite-map ${theme === "radar" ? "lite-map--radar" : ""}`}>
      <svg
        ref={svg}
        viewBox="0 0 960 540"
        aria-label="World route map. Drag or use left and right arrows to explore. Use the destination list to select a city."
        role="img"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            onFollowChange(false);
            setCenter(
              (value) => value + (event.key === "ArrowLeft" ? -15 : 15),
            );
          }
        }}
        onPointerDown={(event) => {
          if ((event.target as SVGElement).closest("[data-city]")) return;
          start.current = {
            x: event.clientX,
            y: event.clientY,
            center,
            vertical,
            moved: false,
          };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (!start.current) return;
          const dx = event.clientX - start.current.x;
          const dy = event.clientY - start.current.y;
          if (Math.hypot(dx, dy) > 4) {
            start.current.moved = true;
            onFollowChange(false);
            setCenter(start.current.center - (dx * 0.3) / zoom);
            setVertical(
              Math.max(-100, Math.min(100, start.current.vertical + dy)),
            );
          }
        }}
        onPointerUp={(event) => {
          start.current = null;
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            event.currentTarget.releasePointerCapture(event.pointerId);
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
      >
        <defs>
          <radialGradient id="lite-ocean">
            <stop offset="0" stopColor="#163446" />
            <stop offset="1" stopColor="#091d2b" />
          </radialGradient>
          <linearGradient id="lite-land" x1="0" y1="0" x2="0.5" y2="1">
            <stop offset="0" stopColor="#526b66" />
            <stop offset="1" stopColor="#294b4b" />
          </linearGradient>
          <clipPath id="map-clip">
            <path d={globePath ?? ""} />
          </clipPath>
        </defs>
        <path
          d={globePath ?? ""}
          fill="url(#lite-ocean)"
          stroke="#46626d"
          strokeOpacity="0.4"
        />
        <g clipPath="url(#map-clip)">
          <path
            d={path(LAND) ?? ""}
            fill="url(#lite-land)"
            stroke="#73928b"
            strokeWidth="0.65"
            strokeOpacity="0.65"
          />
          <path
            d={path(GRATICULE) ?? ""}
            fill="none"
            stroke="#9ab7bd"
            strokeOpacity="0.12"
            strokeWidth="0.6"
          />
          {showRoute && (
            <>
              <path
                d={path(allRoute) ?? ""}
                fill="none"
                stroke="#9ad8bc"
                strokeOpacity="0.3"
                strokeWidth="1.1"
                strokeDasharray="3 5"
              />
              <path
                d={path(completed) ?? ""}
                fill="none"
                stroke="#c8a675"
                strokeOpacity="0.85"
                strokeWidth="1.8"
              />
            </>
          )}
          {CITIES.map((city) => {
            const point = projection([city.lon, city.lat]);
            if (!point) return null;
            const selected = city.id === selectedCity?.id;
            return (
              <g
                key={city.id}
                data-city={city.id}
                className="lite-city"
                transform={`translate(${point[0]},${point[1]})`}
                onClick={() => onSelectCity(city)}
              >
                <title>
                  {city.name}, {city.country}
                </title>
                <circle r={selected ? 9 : 6} fill="transparent" />
                {selected && (
                  <circle r="7" stroke="#9ce8c4" strokeWidth="1" fill="none" />
                )}
                <circle
                  r={selected ? 3 : 1.8}
                  fill={selected ? "#a2f8d6" : "#d2b98a"}
                  opacity={selected ? 1 : 0.65}
                />
                {selected && (
                  <text className="lite-label" x="12" y="4">
                    {city.name}
                  </text>
                )}
              </g>
            );
          })}
          {santa && (
            <g
              transform={`translate(${santa[0]},${santa[1]})`}
              className="lite-santa"
            >
              <circle
                r="15"
                fill="#f7d8a5"
                fillOpacity="0.1"
                stroke="#f7d8a5"
                strokeOpacity="0.45"
              />
              <circle r="5" fill="#ffdfa6" stroke="#fff6df" strokeWidth="1" />
              <text x="22" y="4">
                SANTA–01
              </text>
            </g>
          )}
        </g>
      </svg>
      {theme === "radar" && <div className="radar-sweep" aria-hidden="true" />}
      <span className="map-projection-label">NATURAL EARTH · GLOBAL VIEW</span>
    </div>
  );
}
