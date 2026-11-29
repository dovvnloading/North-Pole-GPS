import { lazy, Suspense, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Compass,
  Crosshair,
  Expand,
  Gift,
  Globe2,
  Map,
  MapPin,
  Minus,
  Navigation,
  Pause,
  Play,
  Plus,
  Radio,
  RotateCcw,
  Route,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  CITIES,
  deriveMission,
  formatCityTime,
  getCityStatus,
  LAUNCH_TIME,
  normalizeSearch,
  NORTH_POLE,
  RETURN_TIME,
  WAYPOINTS,
  type City,
} from "../core/mission";
import type { useMissionClock } from "./useMission";
import Countdown from "./Countdown";
import Modal from "./Modal";

const Globe = lazy(() => import("../renderers/Globe"));
type Clock = ReturnType<typeof useMissionClock>;
type Props = {
  clock: Clock;
  selectedCity: City | null;
  onSelectCity: (city: City | null) => void;
  onSearch: () => void;
  reducedMotion: boolean;
  graphics: "3d" | "2d";
  onGraphicsChange: (value: "3d" | "2d") => void;
  onVillage: () => void;
  onPassport: () => void;
  onTv: () => void;
  tv: boolean;
  units: "km" | "mi";
};
const compact = (n: number) =>
  Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);
const duration = (ms: number) => {
  const secs = Math.max(0, Math.floor(ms / 1000));
  return secs >= 86400
    ? `${Math.floor(secs / 86400)}d ${Math.floor(secs / 3600) % 24}h`
    : `${String(Math.floor(secs / 3600)).padStart(2, "0")}:${String(Math.floor(secs / 60) % 60).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
};
const utcTime = (epoch: number) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    hour: "2-digit",
    minute: "2-digit",
  }).format(epoch);
const fullDate = (epoch: number, city: City) =>
  formatCityTime(epoch, city, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

export default function Tracker({
  clock,
  selectedCity,
  onSelectCity,
  onSearch,
  reducedMotion,
  graphics,
  onGraphicsChange,
  onVillage,
  onPassport,
  onTv,
  tv,
  units,
}: Props) {
  const mission = useMemo(() => deriveMission(clock.epoch), [clock.epoch]);
  const [follow, setFollow] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [resetKey, setResetKey] = useState(0);
  const [showRoute, setShowRoute] = useState(true);
  const [radar, setRadar] = useState(false);
  const [flightPlan, setFlightPlan] = useState(false);
  const [planFilter, setPlanFilter] = useState("");
  const flying = mission.phase === "flight";
  const completed = mission.phase === "complete" || mission.phase === "archive";
  const location =
    mission.current ?? (flying ? mission.next : NORTH_POLE) ?? NORTH_POLE;
  const next = mission.next ?? NORTH_POLE;
  const status = selectedCity
    ? getCityStatus(selectedCity.id, clock.epoch)
    : null;
  const nextStops = WAYPOINTS.filter((p) => p.arrival > clock.epoch).slice(
    0,
    3,
  );
  const totalDuration = RETURN_TIME - LAUNCH_TIME;
  const timelineProgress = Math.max(
    0,
    Math.min(1, (clock.epoch - LAUNCH_TIME) / totalDuration),
  );
  const routeList = WAYPOINTS.filter((p) =>
    normalizeSearch(`${p.name} ${p.country}`).includes(
      normalizeSearch(planFilter),
    ),
  );
  const start = (time?: number) => {
    clock.startRehearsal(time);
    setFollow(false);
    onSelectCity(null);
  };
  const distance = mission.distanceKm * (units === "mi" ? 0.621371 : 1);
  const markerCities = ["Sydney", "Tokyo", "Cape Town", "London", "New York"]
    .map((name) => WAYPOINTS.find((c) => c.name === name))
    .filter((c): c is (typeof WAYPOINTS)[number] => !!c);

  return (
    <section
      className={`tracker ${tv ? "tv-view" : ""}`}
      aria-label="Mission control"
    >
      {!tv && (
        <div className="page-heading">
          <div>
            <div className="eyebrow">
              <span className="little-star">✦</span> NORTH POLE FLIGHT
              OPERATIONS · {new Date(LAUNCH_TIME).getUTCFullYear()}
            </div>
            <h1>
              The world is <em>waiting.</em>
            </h1>
            <p>A front-row seat to the most magical night of the year.</p>
          </div>
          <Countdown now={clock.now} />
        </div>
      )}
      {clock.mode === "rehearsal" && (
        <div className="rehearsal-notice">
          <span>
            <span className="status-dot gold" />
            <strong>Flight rehearsal</strong>
            <span className="notice-detail">
              A little Christmas Eve, whenever you need it.
            </span>
          </span>
          <button onClick={clock.returnToCurrent}>
            Return to now <X size={15} />
          </button>
        </div>
      )}
      <div className="tracker-grid">
        <div className="mission-world">
          <div className="globe-stage">
            <div className="map-topline">
              <div className="map-location">
                <div className="eyebrow">
                  <span
                    className={`status-dot ${clock.mode === "rehearsal" ? "gold" : ""}`}
                  />
                  {clock.mode === "rehearsal"
                    ? "REHEARSAL IN PROGRESS"
                    : flying
                      ? "CHRISTMAS FLIGHT · SIMULATION"
                      : completed
                        ? "MISSION COMPLETE"
                        : "AWAITING THE BIG NIGHT"}
                </div>
                <h2>
                  {flying
                    ? mission.current
                      ? `Hello, ${mission.current.name}.`
                      : `Next, ${next.name}.`
                    : completed
                      ? "Home for Christmas."
                      : "All roads lead to wonder."}
                </h2>
                <span className="map-subtitle">
                  {flying
                    ? `${location.country} · ${formatCityTime(clock.epoch, location)} local time`
                    : completed
                      ? "The journey lives on. Explore every stop."
                      : "North Pole · 90° N · Imagination knows no bounds"}
                </span>
              </div>
              <div className="map-mode-switch" aria-label="Map view">
                <button
                  className={graphics === "3d" && !radar ? "active" : ""}
                  aria-pressed={graphics === "3d" && !radar}
                  onClick={() => {
                    onGraphicsChange("3d");
                    setRadar(false);
                  }}
                >
                  <Globe2 size={14} />
                  3D Earth
                </button>
                <button
                  className={graphics === "2d" && !radar ? "active" : ""}
                  aria-pressed={graphics === "2d" && !radar}
                  onClick={() => {
                    onGraphicsChange("2d");
                    setRadar(false);
                  }}
                >
                  <Map size={14} />
                  2D Map
                </button>
                <button
                  className={radar ? "active" : ""}
                  aria-pressed={radar}
                  onClick={() => {
                    setRadar((v) => !v);
                  }}
                >
                  <Radio size={14} />
                  <span>Radar</span>
                </button>
              </div>
            </div>
            <div className="globe-frame">
              <Suspense
                fallback={
                  <div className="globe-loading">
                    <div className="loading-orbit" />
                    <span>Bringing the world into view…</span>
                  </div>
                }
              >
                <Globe
                  mission={mission}
                  epoch={clock.epoch}
                  selectedCity={selectedCity}
                  onSelectCity={onSelectCity}
                  mode={radar ? "2d" : graphics}
                  follow={follow}
                  onFollowChange={setFollow}
                  reducedMotion={reducedMotion}
                  showRoute={showRoute}
                  zoom={zoom}
                  playbackRate={
                    clock.mode === "current"
                      ? 1
                      : clock.playing
                        ? clock.speed
                        : 0
                  }
                  resetKey={resetKey}
                  theme={radar ? "radar" : "normal"}
                />
              </Suspense>
            </div>
            <div className="map-coordinate mono">
              <Compass size={14} />
              <span>
                {Math.abs(mission.position.lat).toFixed(2)}°{" "}
                {mission.position.lat >= 0 ? "N" : "S"}
                <span className="coordinate-divider"> / </span>
                {Math.abs(mission.position.lon).toFixed(2)}°{" "}
                {mission.position.lon >= 0 ? "E" : "W"}
              </span>
            </div>
            <div className="map-zoom">
              <button
                aria-label="Zoom in"
                title="Zoom in"
                onClick={() => setZoom((v) => Math.min(1.65, v + 0.15))}
                disabled={zoom >= 1.65}
              >
                <Plus size={19} />
              </button>
              <button
                aria-label="Zoom out"
                title="Zoom out"
                onClick={() => setZoom((v) => Math.max(0.7, v - 0.15))}
                disabled={zoom <= 0.7}
              >
                <Minus size={19} />
              </button>
              <span />
              <button
                aria-label="Reset map view"
                title="Reset map view"
                onClick={() => {
                  setZoom(1);
                  setFollow(false);
                  onSelectCity(null);
                  setResetKey((value) => value + 1);
                }}
              >
                <RotateCcw size={16} />
              </button>
              <button
                aria-label="Open television view"
                title="Television view"
                onClick={onTv}
              >
                <Expand size={16} />
              </button>
            </div>
            <div className="map-bottom">
              <div className="map-legend">
                <span>
                  <i className="legend-dot mint" />
                  Journey so far
                </span>
                <span>
                  <i className="legend-line" />
                  Still to come
                </span>
              </div>
              <div className="map-actions">
                <button
                  className={`map-button ${showRoute ? "selected" : ""}`}
                  aria-pressed={showRoute}
                  onClick={() => setShowRoute((v) => !v)}
                >
                  <Route size={15} />
                  <span>Flight path</span>
                </button>
                <button
                  className={`map-button ${follow ? "follow-active" : ""}`}
                  aria-pressed={follow}
                  onClick={() => {
                    onSelectCity(null);
                    setFollow((v) => !v);
                  }}
                >
                  <Crosshair size={15} />
                  {follow ? "Following Santa" : "Follow Santa"}
                </button>
              </div>
            </div>
            {!flying && !completed && (
              <div className="preflight-card">
                <span className="preflight-icon">
                  <Sparkles size={21} />
                </span>
                <div>
                  <strong>Why wait for Christmas Eve?</strong>
                  <span>Take the sleigh for a little rehearsal.</span>
                </div>
                <button
                  className="icon-button"
                  aria-label="Start flight rehearsal"
                  onClick={() => start()}
                >
                  <ArrowUpRight size={21} />
                </button>
              </div>
            )}
          </div>
          <div className="mission-metrics">
            <div>
              <span className="metric-label">
                <MapPin size={14} />
                DESTINATIONS VISITED
              </span>
              <strong>
                {mission.visitedCount}
                <small> / {WAYPOINTS.length}</small>
              </strong>
              <span className="metric-note">A world of little moments</span>
            </div>
            <div>
              <span className="metric-label">
                <Gift size={14} />
                GIFTS DELIVERED
              </span>
              <strong>
                {compact(mission.giftsDelivered)}
                <span className="metric-spark">✧</span>
              </strong>
              <span className="metric-note">Simulated Christmas magic</span>
            </div>
            <div>
              <span className="metric-label">
                <Navigation size={14} />
                DISTANCE TRAVELED
              </span>
              <strong>
                {Math.round(distance).toLocaleString()}
                <small> {units}</small>
              </strong>
              <span className="metric-note">
                Every mile, a little more wonder
              </span>
            </div>
            <div className="metric-magic">
              <span className="metric-label">
                <Sparkles size={14} />
                CHRISTMAS SPIRIT
              </span>
              <strong>
                Limitless<span className="metric-spark">∞</span>
              </strong>
              <span className="metric-note">Some things can’t be measured</span>
            </div>
          </div>
        </div>
        <aside className="mission-sidebar" aria-label="Flight information">
          <div className="santa-card">
            <div className="card-topline">
              <span className="eyebrow">
                {flying
                  ? "SANTA-01 · IN FLIGHT"
                  : completed
                    ? "SANTA-01 · BACK HOME"
                    : "THE MAN. THE MYTH. THE MISSION."}
              </span>
              <span className="call-sign">01</span>
            </div>
            <div className="santa-illustration" aria-hidden="true">
              <svg viewBox="0 0 300 115">
                <defs>
                  <linearGradient id="sleighShine" x1="0" y1="0" x2="1" y2="1">
                    <stop stopColor="#edcd8b" />
                    <stop offset="1" stopColor="#ad7d45" />
                  </linearGradient>
                </defs>
                <path
                  d="M18 93 Q100 23 274 57M24 103Q145 71 273 27"
                  fill="none"
                  stroke="#6db7a2"
                  strokeWidth=".5"
                  opacity=".3"
                />
                <circle
                  cx="246"
                  cy="31"
                  r="22"
                  fill="none"
                  stroke="#8bb7ad"
                  strokeDasharray="2 6"
                  opacity=".3"
                />
                <path
                  d="M106 81q34 15 81-2l5-22q-4-2-9 8l-4 2-10-27-28 5-9 20-18-2Z"
                  fill="#b95555"
                />
                <path d="m139 43 6-15 15-1 10 14-3 23-27 1Z" fill="#c45d58" />
                <path d="M148 24q3-8 13-4l4 13-8 5-12-6Z" fill="#edd8b6" />
                <path d="m145 21 2-13 19 12-10-2-10 5" fill="#d3605e" />
                <circle cx="167" cy="20" r="3" fill="#f3e6d1" />
                <path d="M147 28q2 17 15 4" fill="#f3e6d1" />
                <path
                  d="m109 85 5 13m58-11-4 10M101 97q44 12 93-5q7-3 5-8"
                  fill="none"
                  stroke="url(#sleighShine)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M184 62q24 1 40-7"
                  fill="none"
                  stroke="#d1b477"
                  strokeWidth="1.2"
                />
                <path
                  d="m222 48 15-6 11 4 2 9-9 3-12-6-7 2-8-6 8-1"
                  fill="#a58063"
                />
                <path
                  d="m231 51-3 15 4 3m8-17 7 12 7-1m-6-18 7-14 5 3-3 11-8 6m6-18-2-10m3 7 6-7m-6 5 7 1"
                  fill="none"
                  stroke="#b49673"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx="260" cy="33" r="2.5" fill="#dd7770" />
                <path d="m119 54-9-20-18 5 5 18Z" fill="#7cae98" />
                <path
                  d="m99 36 8 22m-13-11 21-5"
                  stroke="#f2d299"
                  strokeWidth="2"
                />
                <path
                  d="m41 49 2 5 5 2-5 2-2 5-2-5-5-2 5-2Zm231 28 1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z"
                  fill="#cfb16e"
                />
              </svg>
            </div>
            <h3>
              {flying
                ? "Making spirits bright."
                : completed
                  ? "A night to remember."
                  : "A little magic is on its way."}
            </h3>
            <p>
              {flying
                ? `Santa is ${mission.current ? "spreading a little joy in" : "on his way to"} ${location.name}. The night is just getting brighter.`
                : completed
                  ? "Every destination, a new memory. Revisit the journey and find your favorite moment."
                  : "The gifts are wrapped. The reindeer are ready. All that’s missing is Christmas Eve."}
            </p>
            <button
              className="text-button"
              onClick={() => (flying ? setFollow(true) : start())}
            >
              {flying
                ? "Get closer to the magic"
                : completed
                  ? "Relive the journey"
                  : "Preview the journey"}
              <ArrowRight size={15} />
            </button>
          </div>
          <div className="city-card">
            {selectedCity && status ? (
              <>
                <div className="card-topline">
                  <span className="eyebrow">
                    <MapPin size={13} />
                    YOUR CORNER OF THE WORLD
                  </span>
                  <button
                    className="tiny-button"
                    aria-label="Clear selected city"
                    onClick={() => onSelectCity(null)}
                  >
                    <X size={15} />
                  </button>
                </div>
                <h3>{selectedCity.name}</h3>
                <div className="city-country">
                  {selectedCity.country}
                  <span>{formatCityTime(clock.epoch, selectedCity)} local</span>
                </div>
                <div className="eta-display">
                  <span>
                    {status.state === "visited"
                      ? "SANTA STOPPED BY"
                      : status.state === "current"
                        ? "A LITTLE MAGIC, RIGHT NOW"
                        : "ESTIMATED ARRIVAL"}
                  </span>
                  <strong>
                    {status.arrival
                      ? fullDate(status.arrival, selectedCity)
                      : "No estimate yet"}
                  </strong>
                  <small>
                    {status.arrival
                      ? "Arrival window ±15 minutes · simulated"
                      : "Try another nearby destination."}
                  </small>
                </div>
                <button className="text-button" onClick={onSearch}>
                  Choose another city <Search size={14} />
                </button>
              </>
            ) : (
              <>
                <div className="eyebrow">
                  <MapPin size={14} />
                  YOUR CORNER OF THE WORLD
                </div>
                <h3>When’s Santa near you?</h3>
                <p>Every place has a little Christmas magic. Find yours.</p>
                <button
                  className="button city-search-button"
                  onClick={onSearch}
                >
                  <Search size={16} />
                  Find my city
                  <ArrowUpRight size={16} />
                </button>
              </>
            )}
          </div>
          <div className="dispatch-card">
            <div className="card-topline">
              <span className="eyebrow">
                <Radio size={14} />
                NORTH POLE RADIO
              </span>
              <span className="radio-wave" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
            </div>
            <div className="dispatch-message">
              <span className="dispatch-avatar">NP</span>
              <div>
                <span className="dispatch-source">
                  ELF DISPATCH <span>{utcTime(clock.epoch)} UTC</span>
                </span>
                <p>
                  {flying
                    ? mission.current
                      ? `“Touchdown in ${mission.current.name}. A little more wonder delivered. Next stop, another smile.”`
                      : `“Clear skies of imagination ahead. ${next.name}, you’re next on the nice list.”`
                    : completed
                      ? "“Sleigh safely home. Thank you for following the wonder with us. Until next Christmas.”"
                      : "“Final preparations are underway. Rudolph’s nose is glowing. We think he’s excited.”"}
                </p>
              </div>
            </div>
            <span className="dispatch-caption">
              A fictional dispatch from our favorite place.
            </span>
          </div>
        </aside>
      </div>
      <div className="timeline-panel">
        <div className="timeline-heading">
          <div>
            <Route size={17} />
            <strong>One night. A whole world.</strong>
            <span>THE CHRISTMAS FLIGHT</span>
          </div>
          <button
            className="text-button muted"
            onClick={() => setFlightPlan(true)}
          >
            View flight plan <ArrowUpRight size={15} />
          </button>
        </div>
        <div className="timeline-controls">
          <button
            className="play-button"
            aria-label={
              clock.mode === "current"
                ? "Explore flight rehearsal"
                : clock.playing
                  ? "Pause rehearsal"
                  : "Play rehearsal"
            }
            onClick={() =>
              clock.mode === "current" ? start() : clock.togglePlay()
            }
          >
            {clock.mode === "rehearsal" && clock.playing ? (
              <Pause size={18} fill="currentColor" />
            ) : (
              <Play size={18} fill="currentColor" />
            )}
          </button>
          <div className="timeline-track">
            <div className="timeline-range">
              <input
                aria-label="Flight timeline"
                type="range"
                min={0}
                max={1000}
                step={1}
                value={Math.round(timelineProgress * 1000)}
                onChange={(e) => {
                  const time =
                    LAUNCH_TIME + (+e.target.value / 1000) * totalDuration;
                  if (clock.mode === "current") start(time);
                  else clock.seek(time);
                }}
                style={
                  {
                    "--progress": `${timelineProgress * 100}%`,
                  } as React.CSSProperties
                }
              />
              <div className="timeline-stops">
                {markerCities.map((city) => (
                  <button
                    key={city.id}
                    title={`Rehearse arrival in ${city.name}`}
                    style={{
                      left: `${((city.arrival - LAUNCH_TIME) / totalDuration) * 100}%`,
                    }}
                    onClick={() => start(city.arrival)}
                  >
                    <i />
                    {city.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="timeline-endpoints">
              <span>24 DEC · NORTH POLE</span>
              <span>25 DEC · HOME AGAIN</span>
            </div>
          </div>
          <div className="timeline-time">
            <span className="mono">
              {utcTime(
                clock.mode === "current" && !flying && !completed
                  ? LAUNCH_TIME
                  : clock.epoch,
              )}
              <small> UTC</small>
            </span>
            <select
              aria-label="Rehearsal speed"
              value={clock.speed}
              onChange={(e) => clock.changeSpeed(+e.target.value)}
            >
              <option value={1}>1× speed</option>
              <option value={60}>60× speed</option>
              <option value={600}>600× speed</option>
            </select>
          </div>
        </div>
      </div>
      {!tv && (
        <>
          <div className="below-tracker">
            <div className="coming-up">
              <div className="section-row">
                <span className="eyebrow">
                  {completed ? "A FEW PLACES WE BROUGHT JOY" : "ON THE HORIZON"}
                </span>
                <span className="small-muted">
                  {clock.mode === "rehearsal"
                    ? "Rehearsal flight"
                    : "Scheduled route"}
                </span>
              </div>
              <div className="upcoming-cities">
                {(nextStops.length ? nextStops : WAYPOINTS.slice(-3)).map(
                  (city, i) => (
                    <button
                      className="upcoming-city"
                      key={city.id}
                      onClick={() => onSelectCity(city)}
                    >
                      <div className={`city-mini-art art-${i}`}>
                        <Skyline kind={i} />
                        <span>{String(i + 1).padStart(2, "0")}</span>
                      </div>
                      <div>
                        <strong>{city.name}</strong>
                        <span>{city.country}</span>
                        <small>
                          {clock.epoch < city.arrival
                            ? `${duration(city.arrival - clock.epoch)} away`
                            : "Wonder delivered"}
                          <ArrowUpRight size={13} />
                        </small>
                      </div>
                    </button>
                  ),
                )}
              </div>
            </div>
            <button className="village-teaser" onClick={onVillage}>
              <div className="teaser-trees" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((i) => (
                  <i key={i} style={{ "--tree": i } as React.CSSProperties} />
                ))}
                <span>✧</span>
              </div>
              <div>
                <span className="eyebrow">A LITTLE CLOSER TO HOME</span>
                <h3>
                  Meanwhile, at the <em>North Pole.</em>
                </h3>
                <p>There’s a whole world of wonder behind the journey.</p>
                <span className="text-button">
                  Step into the village <ArrowRight size={15} />
                </span>
              </div>
            </button>
          </div>
          <div className="tracker-footnote">
            <span>
              <Sparkles size={13} />
              Crafted with a little code and a lot of Christmas spirit.
            </span>
            <button onClick={onPassport}>
              Collect memories along the way <ArrowRight size={13} />
            </button>
          </div>
        </>
      )}
      {tv && (
        <button className="button secondary exit-tv" onClick={onTv}>
          Exit television view <X size={16} />
        </button>
      )}
      {flightPlan && (
        <Modal
          title="A flight plan full of wonder"
          wide
          onClose={() => setFlightPlan(false)}
        >
          <p className="dialog-intro">
            {WAYPOINTS.length} destinations. One extraordinary night. Choose a
            stop to find it on the map, or start a rehearsal at its arrival.
          </p>
          <div className="search-input-wrap">
            <Search size={18} />
            <input
              data-dialog-initial-focus
              aria-label="Filter flight plan"
              placeholder="Filter cities or countries…"
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
            />
          </div>
          <div className="flight-table-wrap">
            <table className="flight-table">
              <thead>
                <tr>
                  <th>Destination</th>
                  <th>Arrival · local time</th>
                  <th>Status</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {routeList.map((city) => (
                  <tr key={city.id}>
                    <td>
                      <button
                        className="table-city"
                        onClick={() => {
                          onSelectCity(city);
                          setFlightPlan(false);
                        }}
                      >
                        <MapPin size={14} />
                        <span>
                          {city.name}
                          <small>{city.country}</small>
                        </span>
                      </button>
                    </td>
                    <td>{fullDate(city.arrival, city)}</td>
                    <td>
                      <span
                        className={`route-status ${clock.epoch >= city.departure ? "visited" : ""}`}
                      >
                        {clock.epoch >= city.departure ? (
                          <>
                            <Check size={12} />
                            Visited
                          </>
                        ) : clock.epoch >= city.arrival ? (
                          "Here now"
                        ) : (
                          "On the route"
                        )}
                      </span>
                    </td>
                    <td>
                      <button
                        className="icon-button"
                        aria-label={`Rehearse ${city.name}`}
                        title={`Rehearse ${city.name}`}
                        onClick={() => {
                          start(city.arrival);
                          onSelectCity(city);
                          setFlightPlan(false);
                        }}
                      >
                        <Play size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {routeList.length === 0 && (
              <p className="empty-state">No destinations match your search.</p>
            )}
          </div>
          <div className="dialog-footnote">
            All times belong to our simulated 2026 Christmas journey. Device
            clock determines current progress.
          </div>
        </Modal>
      )}
    </section>
  );
}

function Skyline({ kind }: { kind: number }) {
  return (
    <svg viewBox="0 0 150 100" aria-hidden="true">
      <circle cx="117" cy="22" r="13" fill="#e9c98e" opacity=".55" />
      <path d="M0 77Q35 50 74 72T150 65V100H0" fill="#294f55" />
      <path
        d={
          kind === 0
            ? "M18 78V55H31V78M38 80V41H49V80M56 79V64H66V80M78 80V33H86V80M92 80V50H110V80M117 80V61H132V80"
            : kind === 1
              ? "M25 80V43H35V80M45 80V25H58V80M71 80V51H88V80M101 80V36H110V80M124 80V55H134V80"
              : "M18 80V59H36V80M45 80V36L53 28L61 36V80M72 80V51H92V80M106 80V28H119V80M126 80V65H140V80"
        }
        fill="#182d3d"
        stroke="#6a8a86"
        strokeWidth=".7"
      />
      {[27, 44, 82, 100, 123].map((x, i) => (
        <path
          key={x}
          d={`M${x} ${60 - i * 2}v3m0 4v3`}
          stroke="#e8c992"
          opacity=".7"
        />
      ))}
      <path d="M0 83H150" stroke="#90bca8" opacity=".4" />
      <path
        d="M7 89H32M40 93H72M93 88H132"
        stroke="#c8aa79"
        strokeWidth=".7"
        opacity=".5"
      />
    </svg>
  );
}
