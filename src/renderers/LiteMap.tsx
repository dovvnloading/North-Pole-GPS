import { useEffect, useMemo, useRef, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { CITIES, NORTH_POLE, WAYPOINTS } from "../core/mission";
import { GRATICULE, LAND } from "./geography";
import type { GlobeProps } from "./types";
import { clampMapZoom, MAP_ZOOM_STEP } from "./zoom";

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
    onZoomChange,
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
        aria-label="Santa's paper atlas. Drag or use the left and right arrows to explore; use plus and minus to zoom. Choose a city from the destination list to find its Christmas visit."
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
          if (["+", "=", "-", "_"].includes(event.key)) {
            event.preventDefault();
            onFollowChange(false);
            const direction = event.key === "+" || event.key === "=" ? 1 : -1;
            onZoomChange(clampMapZoom(zoom + direction * MAP_ZOOM_STEP));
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
            <stop offset="0" stopColor="#f5ecd7" />
            <stop offset="1" stopColor="#e8d9bb" />
          </radialGradient>
          <linearGradient id="lite-land" x1="0" y1="0" x2="0.5" y2="1">
            <stop offset="0" stopColor="#acbc93" />
            <stop offset="1" stopColor="#789b7c" />
          </linearGradient>
          <pattern
            id="atlas-paper"
            patternUnits="userSpaceOnUse"
            width="7"
            height="7"
          >
            <circle cx="1" cy="2" r=".45" fill="#7b6b48" opacity=".1" />
            <path d="M4 5h1.5" stroke="#fff9e8" strokeWidth=".8" opacity=".5" />
          </pattern>
          <clipPath id="map-clip">
            <path d={globePath ?? ""} />
          </clipPath>
        </defs>
        <path
          d={globePath ?? ""}
          fill="url(#lite-ocean)"
          stroke="#bba67f"
          strokeOpacity="0.7"
          strokeWidth="1.5"
        />
        <g clipPath="url(#map-clip)">
          <path
            d={path(LAND) ?? ""}
            fill="url(#lite-land)"
            stroke="#6f8967"
            strokeWidth="0.9"
            strokeOpacity="0.65"
          />
          <path
            d={path(GRATICULE) ?? ""}
            fill="none"
            stroke="#8c784f"
            strokeOpacity="0.12"
            strokeWidth="0.6"
          />
          <path d={globePath ?? ""} fill="url(#atlas-paper)" />
          {showRoute && (
            <>
              <path
                d={path(allRoute) ?? ""}
                fill="none"
                stroke="#997a53"
                strokeOpacity="0.35"
                strokeWidth="1.3"
                strokeDasharray="1 5"
                strokeLinecap="round"
              />
              <path
                d={path(completed) ?? ""}
                fill="none"
                stroke="#b65342"
                strokeOpacity="0.8"
                strokeWidth="2"
                strokeDasharray="2 4"
                strokeLinecap="round"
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
                  <circle
                    r="8"
                    stroke="#a44937"
                    strokeWidth="1.5"
                    fill="#fff8e2"
                  />
                )}
                <circle
                  r={selected ? 3 : 1.8}
                  fill={selected ? "#ad4938" : "#826848"}
                  opacity={selected ? 1 : 0.7}
                />
                {selected && (
                  <text className="lite-label" x="13" y="6">
                    {city.name}
                  </text>
                )}
              </g>
            );
          })}
        </g>
        {santa && (
          <g
            transform={`translate(${santa[0]},${santa[1]})`}
            className="lite-santa"
          >
            <circle r="21" fill="#fff8e5" stroke="#cfb78d" strokeWidth="1.5" />
            <rect x="-12" y="-6" width="24" height="21" rx="2" fill="#b94b39" />
            <path d="M-14-8H14V-1H-14Z" fill="#c45b46" />
            <path d="M-2-8H2V15H-2Z" fill="#edd092" />
            <path
              d="M0-8C-17-8-10-20-3-14L0-8C17-8 10-20 3-14Z"
              fill="none"
              stroke="#c19b53"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <text x="29" y="7">
              {mission.phase === "flight" ? "Santa’s here!" : "North Pole"}
            </text>
          </g>
        )}
      </svg>
      <span className="map-projection-label">
        A little atlas. A whole world of Christmas.
      </span>
    </div>
  );
}
