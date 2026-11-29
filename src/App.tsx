import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { LocateFixed, Minus, Plus, Search, X, Play } from "lucide-react";
import { useMissionClock } from "./components/useMission";
import SearchDialog from "./components/SearchDialog";
import { deriveMission, formatCityTime, getCityStatus, LAUNCH_TIME, type City } from "./core/mission";
import { parseLocationHash, clearRehearsalFromHash } from "./core/navigation";
import { clampMapZoom, MAP_ZOOM_STEP, MIN_MAP_ZOOM, MAX_MAP_ZOOM } from "./renderers/zoom";

const Globe = lazy(() => import("./renderers/Globe"));

function countdown(now: number) {
  const minutes = Math.max(0, Math.ceil((LAUNCH_TIME - now) / 60_000));
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor(minutes / 60) % 24;
  return `${days}d ${hours}h ${minutes % 60}m`;
}

export default function App() {
  const clock = useMissionClock();
  const clockRef = useRef(clock);
  clockRef.current = clock;
  const [city, setCity] = useState<City | null>(() => parseLocationHash(window.location.hash).city);
  const [searchOpen, setSearchOpen] = useState(false);
  const [follow, setFollow] = useState(!city);
  const [zoom, setZoom] = useState(1);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const mission = useMemo(() => deriveMission(clock.epoch), [clock.epoch]);
  const preview = clock.mode === "rehearsal";
  const flying = mission.phase === "flight";
  const before = clock.epoch < LAUNCH_TIME;
  const location = flying
    ? mission.current
      ? `Santa is in ${mission.current.name}`
      : `Flying to ${mission.next?.name ?? "the North Pole"}`
    : before ? "Santa is at the North Pole" : "Santa is back home";
  const cityStatus = city ? getCityStatus(city.id, clock.epoch) : null;

  useEffect(() => {
    const apply = () => {
      const route = parseLocationHash(window.location.hash);
      setCity(route.city);
      setFollow(!route.city);
      if (route.rehearsalTime !== null) {
        clockRef.current.changeSpeed(600);
        clockRef.current.startRehearsal(route.rehearsalTime);
      } else {
        clockRef.current.returnToCurrent();
      }
      // Old activity URLs now resolve to the tracker, including their query.
      const hash = window.location.hash;
      const query = hash.indexOf("?");
      if (hash && hash.split("?")[0] !== "#/track") {
        window.history.replaceState(null, "", window.location.pathname + window.location.search + "#/track" + (query < 0 ? "" : hash.slice(query)));
      }
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey ||
          (event.target instanceof Element && event.target.closest("input, textarea, select, dialog, [contenteditable]"))) return;
      event.preventDefault();
      setSearchOpen(true);
    };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, []);

  const findSanta = () => {
    setCity(null);
    setFollow(true);
  };
  const selectCity = (selected: City) => {
    setFollow(false);
    setCity(selected);
    setSearchOpen(false);
  };
  const togglePreview = () => {
    findSanta();
    if (preview) {
      clock.returnToCurrent();
      window.history.replaceState(null, "", window.location.pathname + window.location.search + clearRehearsalFromHash(window.location.hash));
    } else {
      clock.changeSpeed(600);
      clock.startRehearsal(LAUNCH_TIME);
    }
  };

  return (
    <main className="tracker" aria-label="Santa tracker">
      <div className="globe-stage">
        <Suspense fallback={<div className="globe-loading" role="status">Loading globe…</div>}>
          <Globe
            mission={mission}
            epoch={clock.epoch}
            selectedCity={city}
            onSelectCity={selectCity}
            mode="3d"
            follow={follow}
            onFollowChange={setFollow}
            reducedMotion={reducedMotion}
            showRoute={false}
            zoom={zoom}
            onZoomChange={setZoom}
            playbackRate={preview ? (clock.playing ? clock.speed : 0) : 1}
          />
        </Suspense>
      </div>
      <header className="tracker-status">
        <h1>{location}</h1>
        {before && <p className="countdown">Departs in <strong>{countdown(clock.now)}</strong></p>}
        {preview ? (
          <button className="preview-button active" onClick={togglePreview}><X size={16} /> End preview</button>
        ) : (
          <>
            {flying && <p className="mission-note">Simulated flight</p>}
            {!flying && <button className="preview-button" onClick={togglePreview}><Play size={16} fill="currentColor" /> {before ? "Preview flight" : "Replay flight"}</button>}
          </>
        )}
      </header>
      <button className="world-search" onClick={() => setSearchOpen(true)} aria-haspopup="dialog" title="Find a city (/)">
        <Search size={20} /> Find a city
      </button>
      {city && cityStatus && (
        <aside className="city-panel" aria-label="Selected city">
          <button className="icon-button city-close" onClick={() => setCity(null)} aria-label="Close city"><X size={19} /></button>
          <h2>{city.name}</h2>
          <p>{city.country}</p>
          {cityStatus.state === "current" ? <strong>Santa is here</strong> : cityStatus.arrival !== null ? (
            <div className="city-arrival">
              <span>{cityStatus.state === "visited" ? "Visited" : "Planned arrival"}</span>
              <strong>{formatCityTime(cityStatus.arrival, city, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", hour12: true })}</strong>
              <small>Local time · simulated</small>
            </div>
          ) : <p>Not on the route.</p>}
        </aside>
      )}
      <div className="map-controls" aria-label="Map controls">
        <button className="locate-button" onClick={findSanta} aria-pressed={follow}><LocateFixed size={20} /> Find Santa</button>
        <div className="zoom-controls" role="group" aria-label="Zoom">
          <button className="icon-button" title="Zoom out" aria-label="Zoom out" disabled={zoom <= MIN_MAP_ZOOM} onClick={() => setZoom(v => clampMapZoom(v - MAP_ZOOM_STEP))}><Minus size={21} /></button>
          <button className="icon-button" title="Zoom in" aria-label="Zoom in" disabled={zoom >= MAX_MAP_ZOOM} onClick={() => setZoom(v => clampMapZoom(v + MAP_ZOOM_STEP))}><Plus size={21} /></button>
        </div>
      </div>
      {searchOpen && <SearchDialog onClose={() => setSearchOpen(false)} onSelect={selectCity} epoch={clock.epoch} />}
    </main>
  );
}
