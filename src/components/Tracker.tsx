import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Expand,
  Gift,
  Globe2,
  Map,
  MapPin,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import {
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
import PaperIcon from "./PaperIcon";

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
  onArcade: () => void;
  onTv: () => void;
  tv: boolean;
  units: "km" | "mi";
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
  onVillage,
  onPassport,
  onArcade,
  onTv,
  tv,
  units,
}: Props) {
  const mission = useMemo(() => deriveMission(clock.epoch), [clock.epoch]);
  const atlas = useRef<HTMLElement>(null);
  const [follow, setFollow] = useState(false);
  const [atlasSeen, setAtlasSeen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [resetKey, setResetKey] = useState(0);
  const [showRoute, setShowRoute] = useState(false);
  const [flightPlan, setFlightPlan] = useState(false);
  const [planFilter, setPlanFilter] = useState("");
  const flying = mission.phase === "flight";
  const completed = mission.phase === "complete" || mission.phase === "archive";
  const practice = clock.mode === "rehearsal";
  const next = mission.next ?? NORTH_POLE;
  const location = mission.current ?? (flying ? next : NORTH_POLE);
  const cityStatus = selectedCity
    ? getCityStatus(selectedCity.id, clock.epoch)
    : null;
  const totalDuration = RETURN_TIME - LAUNCH_TIME;
  const progress = Math.max(
    0,
    Math.min(1, (clock.epoch - LAUNCH_TIME) / totalDuration),
  );
  const routeList = WAYPOINTS.filter((p) =>
    normalizeSearch(p.name + " " + p.country).includes(
      normalizeSearch(planFilter),
    ),
  );
  const distance = mission.distanceKm * (units === "mi" ? 0.621371 : 1);

  const revealAtlas = () => {
    window.requestAnimationFrame(() =>
      atlas.current?.scrollIntoView({
        behavior: reducedMotion ? "instant" : "smooth",
        block: "start",
      }),
    );
  };
  const start = (time?: number) => {
    clock.startRehearsal(time);
    setFollow(true);
    onSelectCity(null);
    revealAtlas();
  };
  useEffect(() => {
    if (!selectedCity) return;
    setFollow(false);
    const frame = window.requestAnimationFrame(() =>
      atlas.current?.scrollIntoView({
        behavior: reducedMotion ? "instant" : "smooth",
        block: "start",
      }),
    );
    return () => cancelAnimationFrame(frame);
  }, [selectedCity?.id, reducedMotion]);

  useEffect(() => {
    if (atlasSeen || !atlas.current) return;
    if (!("IntersectionObserver" in window)) {
      setAtlasSeen(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setAtlasSeen(true);
          observer.disconnect();
        }
      },
      { rootMargin: "240px" },
    );
    observer.observe(atlas.current);
    return () => observer.disconnect();
  }, [atlasSeen]);

  return (
    <section
      className={"tracker " + (tv ? "tv-view" : "")}
      aria-label="Follow Santa"
    >
      {!tv && (
        <>
          <div className="paper-hero">
            <div className="paper-hero-copy">
              <span className="paper-eyebrow">
                <span /> THE NORTH POLE IS CALLING
              </span>
              <h1>
                A little closer
                <br />
                to <em>Christmas.</em>
              </h1>
              <p>
                Somewhere, the sleigh bells are stirring.
                <br className="desktop-break" /> Follow Santa’s journey, find
                your little corner of the world, and let the wonder begin.
              </p>
              <div className="paper-hero-actions">
                <button
                  className="button primary"
                  onClick={() =>
                    flying && !practice
                      ? (setFollow(true), revealAtlas())
                      : start()
                  }
                >
                  <PaperIcon name="sleigh" size={25} />
                  {flying && !practice
                    ? "Follow Santa’s journey"
                    : completed && !practice
                      ? "Relive the journey"
                      : "Take a practice trip"}
                  <ArrowRight size={18} />
                </button>
                <button className="button paper" onClick={onSearch}>
                  <MapPin size={18} /> Find my town
                </button>
              </div>
              <span className="hero-smallprint">
                Made for curious hearts, big and small.
              </span>
            </div>
            <div className="paper-hero-art">
              <div className="hero-paper-arch" aria-hidden="true" />
              <div className="hero-postage" aria-hidden="true">
                <span>NORTH POLE</span>
                <PaperIcon name="star" size={31} />
                <span>SPECIAL DELIVERY</span>
              </div>
              <svg
                className="hero-flightline"
                viewBox="0 0 540 370"
                aria-hidden="true"
              >
                <path d="M70 61C129 8 201 18 183 68s-97 12-57-19 188-15 259 23" />
                <circle cx="385" cy="72" r="4" />
              </svg>
              <PaperIcon
                className="hero-spark hero-spark-one"
                name="star"
                size={25}
              />
              <PaperIcon
                className="hero-spark hero-spark-two"
                name="star"
                size={18}
              />
              <img
                className="hero-santa"
                src={
                  import.meta.env.BASE_URL + "art/paper-world/santa-sleigh.webp"
                }
                width={1200}
                height={800}
                fetchPriority="high"
                alt="Santa waves from a cranberry-red paper sleigh, with carefully wrapped presents and a bright-eyed reindeer by his side."
              />
              <div className="hero-paper-note">
                <PaperIcon name="letter" size={24} />
                <span>A little wonder, on its way.</span>
              </div>
              <span className="hero-art-caption">
                Handcrafted magic · North Pole,{" "}
                {new Date(LAUNCH_TIME).getUTCFullYear()}
              </span>
            </div>
          </div>
          <div className="departure-ticket">
            <div className="departure-status">
              <span className="ticket-icon">
                <PaperIcon
                  name={flying ? "sleigh" : completed ? "bell" : "gift"}
                  size={37}
                />
              </span>
              <div>
                <span className="ticket-eyebrow">
                  {practice
                    ? "YOUR PRACTICE ADVENTURE"
                    : "A NOTE FROM THE NORTH POLE"}
                </span>
                <strong>
                  {flying
                    ? "The sleigh is on its way."
                    : completed
                      ? "Home, with a heart full of stories."
                      : "A little busy making magic."}
                </strong>
              </div>
            </div>
            <Countdown now={clock.now} />
            <button className="ticket-link" onClick={onVillage}>
              <span>Meanwhile, at the workshop…</span>
              <span>
                Come on in <ArrowRight size={16} />
              </span>
            </button>
          </div>
        </>
      )}

      <section
        ref={atlas}
        className="atlas-section"
        id="santas-world"
        aria-labelledby="atlas-title"
      >
        {!tv && (
          <div className="atlas-section-heading">
            <div>
              <span className="paper-eyebrow">
                <span className="chapter-number">01</span> THE CHRISTMAS ATLAS
              </span>
              <h2 id="atlas-title">
                A world of wonder.
                <br />
                <em>One magical journey.</em>
              </h2>
            </div>
            <p>
              Give the world a gentle spin.
              <br />
              Somewhere down there, Christmas is coming.
            </p>
          </div>
        )}
        {tv && (
          <h2 id="atlas-title" className="sr-only">
            Santa’s Christmas journey
          </h2>
        )}
        <div className="atlas-board">
          <div className="atlas-main">
            <div className="atlas-maphead">
              <span className="place-label">
                <MapPin size={18} />
                {flying
                  ? mission.current
                    ? "Hello, " + mission.current.name + "!"
                    : "Next stop: " + next.name
                  : completed
                    ? "Back at the North Pole"
                    : "Santa’s at the North Pole"}
              </span>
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
            </div>
            <div className="globe-stage">
              <div className="globe-frame">
                {atlasSeen || tv ? (
                  <Suspense
                    fallback={
                      <div className="globe-loading" role="status">
                        <Gift size={30} />
                        <span>Unfolding the world…</span>
                      </div>
                    }
                  >
                    <Globe
                      mission={mission}
                      epoch={clock.epoch}
                      selectedCity={selectedCity}
                      onSelectCity={onSelectCity}
                      mode={graphics}
                      follow={follow}
                      onFollowChange={setFollow}
                      reducedMotion={reducedMotion}
                      showRoute={showRoute}
                      zoom={zoom}
                      onZoomChange={setZoom}
                      playbackRate={
                        practice ? (clock.playing ? clock.speed : 0) : 1
                      }
                      resetKey={resetKey}
                      theme="normal"
                    />
                  </Suspense>
                ) : (
                  <div className="globe-loading" aria-hidden="true">
                    <PaperIcon name="globe" size={64} />
                    <span>Your Christmas atlas awaits.</span>
                  </div>
                )}
              </div>
            </div>
            <div className="atlas-controls">
              <button
                className={"button small " + (follow ? "forest" : "paper")}
                aria-pressed={follow}
                onClick={() => {
                  onSelectCity(null);
                  setFollow(!follow);
                }}
              >
                <MapPin size={17} /> {follow ? "Following Santa" : "Find Santa"}
              </button>
              <div
                className="atlas-zoom"
                role="group"
                aria-label="Zoom the map"
              >
                <button
                  aria-label="Zoom out"
                  disabled={zoom <= 0.7}
                  onClick={() => setZoom((v) => Math.max(0.7, v - 0.15))}
                >
                  <Minus size={19} />
                </button>
                <button
                  aria-label="Zoom in"
                  disabled={zoom >= 1.65}
                  onClick={() => setZoom((v) => Math.min(1.65, v + 0.15))}
                >
                  <Plus size={19} />
                </button>
              </div>
              <details className="map-options">
                <summary>
                  Map options <ChevronDown size={15} />
                </summary>
                <div>
                  <label>
                    <input
                      type="checkbox"
                      checked={showRoute}
                      onChange={(e) => setShowRoute(e.target.checked)}
                    />{" "}
                    Show Santa’s route
                  </label>
                  <button
                    onClick={() => {
                      setZoom(1);
                      setFollow(false);
                      onSelectCity(null);
                      setResetKey((v) => v + 1);
                    }}
                  >
                    <RotateCcw size={17} /> Start the view over
                  </button>
                  <button onClick={onTv}>
                    <Expand size={17} />{" "}
                    {tv ? "Leave big-screen view" : "Big-screen view"}
                  </button>
                </div>
              </details>
            </div>
          </div>

          <aside
            className="santa-letter"
            aria-label={
              selectedCity ? "Your chosen place" : "A note from the North Pole"
            }
          >
            <div className="letter-top">
              <span className="letter-postmark">
                NORTH POLE
                <br />
                <span>✷ POST ✷</span>
              </span>
              <span className="letter-stamp" aria-hidden="true">
                <PaperIcon name="tree" size={32} />
                <small>WITH LOVE</small>
              </span>
            </div>
            {selectedCity && cityStatus ? (
              <>
                <button
                  className="letter-close icon-button"
                  aria-label="Clear selected city"
                  onClick={() => onSelectCity(null)}
                >
                  <X size={19} />
                </button>
                <span className="letter-label">A stop near you</span>
                <h3>{selectedCity.name}</h3>
                <p className="letter-country">
                  {selectedCity.country} ·{" "}
                  {formatCityTime(clock.epoch, selectedCity)} local time
                </p>
                {cityStatus.arrival !== null ? (
                  <div className="arrival-note">
                    <span>
                      {cityStatus.state === "visited"
                        ? "Santa stopped by at"
                        : cityStatus.state === "current"
                          ? "Santa’s here right now!"
                          : "Look out for the sleigh around"}
                    </span>
                    <strong>
                      {fullDate(cityStatus.arrival, selectedCity)}
                    </strong>
                    <small>
                      A make-believe arrival window, give or take 15 minutes.
                    </small>
                  </div>
                ) : (
                  <p>
                    This place isn’t on this year’s route yet. Try a nearby
                    city.
                  </p>
                )}
                <button className="button paper full-width" onClick={onSearch}>
                  <Search size={17} /> Choose another place
                </button>
                {cityStatus.arrival !== null && (
                  <button
                    className="letter-link"
                    onClick={() => {
                      const time = cityStatus.arrival;
                      if (time !== null) start(time);
                    }}
                  >
                    Take a practice trip here <ArrowRight size={17} />
                  </button>
                )}
              </>
            ) : (
              <>
                <img
                  className="letter-illustration"
                  src={
                    import.meta.env.BASE_URL + "art/paper-world/reindeer.webp"
                  }
                  width={900}
                  height={675}
                  loading="lazy"
                  alt="A reindeer waits in the warm paper-crafted stables."
                />
                <span className="letter-label">
                  {practice
                    ? "A postcard from our practice trip"
                    : "A note from Santa"}
                </span>
                <h3>
                  {flying
                    ? mission.current
                      ? "A merry hello from " + mission.current.name + "!"
                      : "On our way to " + next.name + "."
                    : completed
                      ? "Home in time for cocoa."
                      : "The best kind of busy."}
                </h3>
                <p>
                  {flying
                    ? "The sleigh is making its way around the world, one happy doorstep at a time. Come and see where we’re headed next."
                    : completed
                      ? "The last present is delivered, the reindeer are tucked in, and the kettle is on. Thank you for coming along."
                      : "The presents are wrapped and the sleigh is nearly ready. While we wait for Christmas Eve, there’s plenty to explore."}
                </p>
                {flying && (
                  <span className="letter-time">
                    {location.country} · {formatCityTime(clock.epoch, location)}{" "}
                    local time
                  </span>
                )}
                <p className="santa-signature">
                  With love, Santa <span aria-hidden="true">♡</span>
                </p>
                <button className="button forest full-width" onClick={onSearch}>
                  <MapPin size={18} /> When’s he near me?
                </button>
              </>
            )}
          </aside>
        </div>

        {practice ? (
          <div className="practice-strip">
            <div className="practice-heading">
              <div>
                <span className="practice-dot" />
                <strong>Practice trip</strong>
                <span>Christmas Eve, whenever you like.</span>
              </div>
              <button className="text-button" onClick={clock.returnToCurrent}>
                Back to today <X size={17} />
              </button>
            </div>
            <div className="practice-controls">
              <button
                className="button primary small"
                onClick={clock.togglePlay}
                aria-label={
                  clock.playing ? "Pause practice trip" : "Play practice trip"
                }
              >
                {clock.playing ? (
                  <Pause size={17} fill="currentColor" />
                ) : (
                  <Play size={17} fill="currentColor" />
                )}
                {clock.playing ? "Pause" : progress >= 1 ? "Go again" : "Play"}
              </button>
              <label className="practice-timeline">
                <span className="sr-only">
                  Choose a moment in the practice trip
                </span>
                <input
                  aria-label="Flight timeline"
                  type="range"
                  min={0}
                  max={1000}
                  value={Math.round(progress * 1000)}
                  onChange={(e) =>
                    clock.seek(
                      LAUNCH_TIME + (+e.target.value / 1000) * totalDuration,
                    )
                  }
                  style={
                    {
                      "--progress": progress * 100 + "%",
                    } as React.CSSProperties
                  }
                />
                <span>
                  <small>Off we go!</small>
                  <small>Home again</small>
                </span>
              </label>
              <select
                aria-label="Practice trip speed"
                value={clock.speed}
                onChange={(e) => clock.changeSpeed(+e.target.value)}
              >
                <option value={1}>Nice and slow · 1×</option>
                <option value={60}>A little faster · 60×</option>
                <option value={600}>Whiz around · 600×</option>
              </select>
            </div>
          </div>
        ) : (
          <div className="atlas-invitation">
            <span>
              {completed
                ? "Fancy another trip around the world?"
                : "No need to wait for Christmas Eve."}
            </span>
            <button className="text-button" onClick={() => start()}>
              Try a practice trip <ArrowRight size={18} />
            </button>
          </div>
        )}
        <div className="journey-links">
          <button className="text-button" onClick={() => setFlightPlan(true)}>
            <Map size={18} /> All the places on Santa’s list{" "}
            <ArrowRight size={17} />
          </button>
          <span>An imagined Christmas journey, made for a little fun.</span>
        </div>
      </section>

      {!tv && (
        <section
          className="christmas-discoveries"
          aria-labelledby="discover-title"
        >
          <div className="section-heading">
            <span className="paper-eyebrow">
              <span className="chapter-number">02</span> LITTLE DOORS TO MORE
              MAGIC
            </span>
            <h2 id="discover-title">
              Stay a little. <em>Wonder a lot.</em>
            </h2>
            <p>The journey is only the beginning.</p>
          </div>
          <div className="discovery-cards">
            <button className="discovery-card village" onClick={onVillage}>
              <img
                className="discovery-art"
                src={import.meta.env.BASE_URL + "art/paper-world/workshop.webp"}
                width={900}
                height={675}
                loading="lazy"
                alt="A cozy paper workshop filled with toys and warm lamplight."
              />
              <span className="discovery-number">
                <PaperIcon name="village" size={25} />
              </span>
              <h3>Peek into the North Pole</h3>
              <p>
                Cozy cabins, curious reindeer, and a workshop with very busy
                elves.
              </p>
              <span className="discovery-link">
                Let’s have a look <ArrowRight size={19} />
              </span>
            </button>
            <button className="discovery-card passport" onClick={onPassport}>
              <img
                className="discovery-art"
                src={import.meta.env.BASE_URL + "art/paper-world/passport.webp"}
                width={900}
                height={675}
                loading="lazy"
                alt="A forest-green passport and a collection of illustrated travel keepsakes."
              />
              <span className="discovery-number">
                <PaperIcon name="passport" size={25} />
              </span>
              <h3>A world to remember</h3>
              <p>
                Collect little stamps and stories from the places Santa visits.
              </p>
              <span className="discovery-link">
                Open your passport <ArrowRight size={19} />
              </span>
            </button>
            <button className="discovery-card games" onClick={onArcade}>
              <img
                className="discovery-art"
                src={
                  import.meta.env.BASE_URL + "art/paper-world/gift-sort.webp"
                }
                width={900}
                height={675}
                loading="lazy"
                alt="Handmade parcels and toys waiting for a helping mitten."
              />
              <span className="discovery-number">
                <PaperIcon name="mitten" size={25} />
              </span>
              <h3>Fancy lending a mitten?</h3>
              <p>Twelve presents need a home. The elves could use a hand!</p>
              <span className="discovery-link">
                Play in the workshop <ArrowRight size={19} />
              </span>
            </button>
          </div>
          <div className="home-closing-note">
            <PaperIcon name="star" size={25} />
            <span>
              No matter where you are, there’s a little Christmas here for you.
            </span>
            <PaperIcon name="star" size={25} />
          </div>
        </section>
      )}
      {tv && (
        <button className="button paper exit-tv" onClick={onTv}>
          Leave big-screen view <X size={18} />
        </button>
      )}
      {flightPlan && (
        <Modal
          title="So many places. So many smiles."
          wide
          onClose={() => setFlightPlan(false)}
        >
          <p className="dialog-intro">
            Santa’s list has {WAYPOINTS.length} stops. Pick a place to find it
            on the map, or take a practice trip there.
          </p>
          <div className="search-input-wrap">
            <Search size={21} />
            <input
              data-dialog-initial-focus
              aria-label="Filter Santa’s stops"
              placeholder="Look for a city or country…"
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
                    onSelectCity(city);
                    setFlightPlan(false);
                  }}
                >
                  <span className="journey-pin">
                    <MapPin size={20} />
                  </span>
                  <span>
                    <strong>{city.name}</strong>
                    <small>{city.country}</small>
                    <span>{fullDate(city.arrival, city)} · local time</span>
                  </span>
                  {clock.epoch >= city.departure && (
                    <Check size={19} aria-label="Visited" />
                  )}
                </button>
                <button
                  className="button paper small"
                  aria-label={"Take a practice trip to " + city.name}
                  onClick={() => {
                    start(city.arrival);
                    setFlightPlan(false);
                  }}
                >
                  <Play size={15} /> Visit
                </button>
              </li>
            ))}
          </ul>
          {!routeList.length && (
            <p className="empty-state">
              No places found. Try a nearby city or country.
            </p>
          )}
          <details className="journey-facts">
            <summary>A few notes about the journey</summary>
            <p>
              This is our fictional Christmas route. So far:{" "}
              {mission.visitedCount} stops,{" "}
              {Math.round(distance).toLocaleString()} {units}, and{" "}
              {Intl.NumberFormat("en", {
                notation: "compact",
                maximumFractionDigits: 1,
              }).format(mission.giftsDelivered)}{" "}
              imagined presents. Arrival windows are part of the story.
            </p>
          </details>
        </Modal>
      )}
    </section>
  );
}
