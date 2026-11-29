import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronRight,
  Expand,
  Globe2,
  Map,
  MapPin,
  Minus,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  SkipForward,
  X,
} from "lucide-react";
import {
  deriveMission,
  formatCityTime,
  getCityStatus,
  LAUNCH_TIME,
  normalizeSearch,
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
  onTv: () => void;
  tv: boolean;
};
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
  onTv,
  tv,
}: Props) {
  const mission = useMemo(() => deriveMission(clock.epoch), [clock.epoch]);
  const [follow, setFollow] = useState(clock.mode === "rehearsal");
  const [zoom, setZoom] = useState(1);
  const [resetKey, setResetKey] = useState(0);
  const [showRoute, setShowRoute] = useState(false);
  const [flightPlan, setFlightPlan] = useState(false);
  const [planFilter, setPlanFilter] = useState("");
  const optionsRef = useRef<HTMLDetailsElement>(null);
  const previousMode = useRef(clock.mode);
  const practice = clock.mode === "rehearsal";
  const flying = mission.phase === "flight";
  const completed = mission.phase === "complete" || mission.phase === "archive";
  const cityStatus = selectedCity
    ? getCityStatus(selectedCity.id, clock.epoch)
    : null;
  const totalDuration = RETURN_TIME - LAUNCH_TIME;
  const progress = Math.max(
    0,
    Math.min(1, (clock.epoch - LAUNCH_TIME) / totalDuration),
  );
  const nextStop = WAYPOINTS.find((city) => city.arrival > clock.epoch + 1000);
  const routeList = useMemo(
    () =>
      WAYPOINTS.filter((city) =>
        normalizeSearch(`${city.name} ${city.country}`).includes(
          normalizeSearch(planFilter),
        ),
      ),
    [planFilter],
  );
  const locationLabel = flying
    ? mission.current
      ? `Santa’s in ${mission.current.name}`
      : `Next: ${mission.next?.name ?? "North Pole"}`
    : completed
      ? "Santa’s home"
      : "Santa’s at the North Pole";

  const selectCity = (city: City | null) => {
    onSelectCity(city);
    if (city) setFollow(false);
  };
  const start = (time?: number) => {
    clock.startRehearsal(time);
    setFollow(true);
    onSelectCity(null);
  };
  const findSanta = () => {
    onSelectCity(null);
    setFollow(true);
  };
  const closeOptions = () => {
    if (optionsRef.current) {
      optionsRef.current.open = false;
      optionsRef.current.querySelector("summary")?.focus();
    }
  };
  useEffect(() => {
    if (selectedCity) setFollow(false);
  }, [selectedCity?.id]);
  useEffect(() => {
    if (previousMode.current === clock.mode) return;
    previousMode.current = clock.mode;
    if (clock.mode === "rehearsal" && !selectedCity) setFollow(true);
  }, [clock.mode, selectedCity?.id]);

  return (
    <section
      className={`tracker${tv ? " tv-view" : ""}`}
      aria-label="Santa tracker"
    >
      <div className={`tracker-world${selectedCity ? " has-city" : ""}`}>
        <div className="tracker-status">
          <span className="mission-mode">
            {practice ? "Practice flight" : "Christmas story"}
          </span>
          <h1>{locationLabel}</h1>
          {!practice && !flying && <Countdown now={clock.now} />}
          {!practice && (
            <button className="button primary" onClick={() => start()}>
              <Play size={17} fill="currentColor" />
              {completed ? "Replay flight" : "Practice flight"}
            </button>
          )}
          {practice && (
            <button className="quiet-button" onClick={clock.returnToCurrent}>
              <X size={15} /> End practice
            </button>
          )}
        </div>

        <button
          className="world-search"
          onClick={onSearch}
          aria-haspopup="dialog"
        >
          <Search size={19} /> Find a city <kbd>/</kbd>
        </button>

        <div className="globe-stage">
          <Suspense
            fallback={
              <div className="globe-loading" role="status">
                <Globe2 size={30} />
                <span>Loading map…</span>
              </div>
            }
          >
            <Globe
              mission={mission}
              epoch={clock.epoch}
              selectedCity={selectedCity}
              onSelectCity={selectCity}
              mode={graphics}
              follow={follow}
              onFollowChange={setFollow}
              reducedMotion={reducedMotion}
              showRoute={showRoute}
              zoom={zoom}
              onZoomChange={setZoom}
              playbackRate={practice ? (clock.playing ? clock.speed : 0) : 1}
              resetKey={resetKey}
              theme="normal"
            />
          </Suspense>
        </div>

        {selectedCity && cityStatus && (
          <aside className="city-panel" aria-label="Selected city">
            <button
              className="icon-button city-close"
              onClick={() => onSelectCity(null)}
              aria-label="Close city"
            >
              <X size={18} />
            </button>
            <MapPin className="city-panel-pin" size={24} />
            <h2>{selectedCity.name}</h2>
            <p>{selectedCity.country}</p>
            {cityStatus.arrival !== null && (
              <div className="city-arrival">
                <span>
                  {cityStatus.state === "visited"
                    ? "Santa visited"
                    : cityStatus.state === "current"
                      ? "Santa is here"
                      : "Story arrival"}
                </span>
                <strong>{fullDate(cityStatus.arrival, selectedCity)}</strong>
                <small>Local time · fictional schedule</small>
              </div>
            )}
            {cityStatus.arrival !== null ? (
              <button
                className="button primary full-width"
                onClick={() => start(cityStatus.arrival!)}
              >
                <Play size={16} fill="currentColor" /> Fly here
              </button>
            ) : (
              <p className="city-unavailable">Not on this year’s route.</p>
            )}
          </aside>
        )}
      </div>

      <div className="tracker-toolbar" aria-label="Map controls">
        <button
          className={`button compact ${follow ? "selected" : "secondary"}`}
          onClick={findSanta}
          aria-pressed={follow}
        >
          <MapPin size={17} /> Find Santa
        </button>
        <div className="map-switch" role="group" aria-label="Map view">
          <button
            aria-pressed={graphics === "3d"}
            onClick={() => onGraphicsChange("3d")}
          >
            <Globe2 size={17} /> Globe
          </button>
          <button
            aria-pressed={graphics === "2d"}
            onClick={() => onGraphicsChange("2d")}
          >
            <Map size={17} /> Map
          </button>
        </div>
        {practice ? (
          <div className="flight-controls">
            <button
              className="icon-button play-control"
              onClick={clock.togglePlay}
              aria-label={
                clock.playing
                  ? "Pause practice flight"
                  : progress >= 1
                    ? "Replay practice flight"
                    : "Play practice flight"
              }
              title={clock.playing ? "Pause" : "Play"}
            >
              {clock.playing ? (
                <Pause size={18} fill="currentColor" />
              ) : (
                <Play size={18} fill="currentColor" />
              )}
            </button>
            <button
              className="icon-button"
              onClick={() => {
                clock.seek(nextStop?.arrival ?? RETURN_TIME);
                setFollow(true);
                onSelectCity(null);
              }}
              disabled={!nextStop}
              aria-label="Next stop"
              title="Next stop"
            >
              <SkipForward size={19} />
            </button>
            <input
              className="flight-timeline"
              aria-label="Flight timeline"
              type="range"
              min={0}
              max={1000}
              value={Math.round(progress * 1000)}
              aria-valuetext={`${Math.round(progress * 100)} percent of the flight`}
              onChange={(e) =>
                clock.seek(
                  LAUNCH_TIME + (+e.target.value / 1000) * totalDuration,
                )
              }
            />
            <select
              aria-label="Practice flight speed"
              value={clock.speed}
              onChange={(e) => clock.changeSpeed(+e.target.value)}
            >
              <option value={1}>1×</option>
              <option value={60}>60×</option>
              <option value={600}>600×</option>
            </select>
          </div>
        ) : (
          <span className="map-gesture-hint">Drag to explore</span>
        )}
        <div className="map-tools">
          <div className="map-zoom" role="group" aria-label="Zoom">
            <button
              className="icon-button"
              aria-label="Zoom out"
              disabled={zoom <= 0.7}
              onClick={() => setZoom((v) => Math.max(0.7, v - 0.15))}
            >
              <Minus size={19} />
            </button>
            <button
              className="icon-button"
              aria-label="Zoom in"
              disabled={zoom >= 1.65}
              onClick={() => setZoom((v) => Math.min(1.65, v + 0.15))}
            >
              <Plus size={19} />
            </button>
          </div>
          <details
            className="map-options"
            ref={optionsRef}
            onKeyDown={(event) => {
              if (event.key === "Escape" && optionsRef.current?.open) {
                event.stopPropagation();
                closeOptions();
              }
            }}
          >
            <summary
              className="icon-button"
              aria-label="More map options"
              title="More map options"
            >
              <MoreHorizontal size={22} />
            </summary>
            <div>
              <label>
                <input
                  type="checkbox"
                  checked={showRoute}
                  onChange={(e) => setShowRoute(e.target.checked)}
                />{" "}
                Show route
              </label>
              <button
                onClick={() => {
                  closeOptions();
                  setFlightPlan(true);
                }}
              >
                <Map size={17} /> All stops
              </button>
              <button
                onClick={() => {
                  setZoom(1);
                  setFollow(false);
                  onSelectCity(null);
                  setResetKey((v) => v + 1);
                  closeOptions();
                }}
              >
                <RotateCcw size={17} /> Reset view
              </button>
              <button
                onClick={() => {
                  onTv();
                  closeOptions();
                }}
              >
                <Expand size={17} /> {tv ? "Exit full screen" : "Full screen"}
              </button>
            </div>
          </details>
        </div>
      </div>
      {tv && (
        <button className="button secondary exit-tv" onClick={onTv}>
          <X size={18} /> Exit full screen
        </button>
      )}
      {flightPlan && (
        <Modal title="Santa’s stops" wide onClose={() => setFlightPlan(false)}>
          <div className="search-input-wrap">
            <Search size={20} />
            <input
              data-dialog-initial-focus
              aria-label="Filter Santa’s stops"
              placeholder="City or country"
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
            />
          </div>
          <ul className="journey-list">
            {routeList.map((city) => (
              <li key={city.id}>
                <button
                  className="journey-place"
                  onClick={() => {
                    selectCity(city);
                    setFlightPlan(false);
                  }}
                >
                  <MapPin size={19} />
                  <span>
                    <strong>{city.name}</strong>
                    <small>{city.country}</small>
                  </span>
                  {clock.epoch >= city.departure ? (
                    <Check size={18} aria-label="Visited" />
                  ) : (
                    <ChevronRight size={18} />
                  )}
                </button>
                <button
                  className="button secondary compact"
                  aria-label={`Practice flight to ${city.name}`}
                  onClick={() => {
                    start(city.arrival);
                    setFlightPlan(false);
                  }}
                >
                  <Play size={14} /> Fly here
                </button>
              </li>
            ))}
          </ul>
          {!routeList.length && (
            <p className="empty-state">No matches. Try a nearby city.</p>
          )}
        </Modal>
      )}
    </section>
  );
}
