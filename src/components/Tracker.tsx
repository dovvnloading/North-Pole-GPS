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

  return (
    <section
      className={"tracker " + (tv ? "tv-view" : "")}
      aria-label="Follow Santa"
    >
      {!tv && (
        <div className="storybook-hero">
          <div className="hero-copy">
            <span className="hero-kicker">
              <span aria-hidden="true">✷</span> A little closer to Christmas
            </span>
            <h1>
              Let’s find
              <br />
              <em>Santa Claus.</em>
            </h1>
            <p>
              A sleigh full of presents. A world waiting below.
              <br className="desktop-break" /> Come along for a very merry
              adventure.
            </p>
            <div className="hero-buttons">
              <button
                className="button primary"
                onClick={() =>
                  flying && !practice
                    ? (setFollow(true), revealAtlas())
                    : start()
                }
              >
                <Play size={18} fill="currentColor" />
                {flying && !practice
                  ? "Follow Santa"
                  : completed && !practice
                    ? "Take the trip again"
                    : "Take a practice trip"}
              </button>
              <button className="button paper" onClick={onSearch}>
                <MapPin size={19} /> Find my town
              </button>
            </div>
            <Countdown now={clock.now} />
          </div>
          <div className="hero-art">
            <span className="hero-star star-one" aria-hidden="true">
              ✶
            </span>
            <span className="hero-star star-two" aria-hidden="true">
              ✧
            </span>
            <img
              src={import.meta.env.BASE_URL + "art/santa-and-rudolph.webp"}
              width={1536}
              height={1024}
              fetchPriority="high"
              alt="A cheerful paper-crafted Santa waves from a sleigh full of presents, with Rudolph beside him."
            />
            <span className="paper-caption">
              <span aria-hidden="true">♡</span> Packed with love at the North
              Pole
            </span>
          </div>
        </div>
      )}

      <section
        ref={atlas}
        className="atlas-section"
        id="santas-world"
        aria-labelledby="atlas-title"
      >
        {!tv && (
          <div className="section-heading">
            <span className="handwritten">Around the world, together</span>
            <h2 id="atlas-title">Where’s the sleigh today?</h2>
            <p>Give the globe a spin. There’s a whole world to say hello to.</p>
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
                    playbackRate={
                      practice ? (clock.playing ? clock.speed : 0) : 1
                    }
                    resetKey={resetKey}
                    theme="normal"
                  />
                </Suspense>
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
                <Gift size={28} />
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
                      : "Just one more carrot for Rudolph…"}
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
            <span className="handwritten">There’s more Christmas this way</span>
            <h2 id="discover-title">Make yourself at home.</h2>
          </div>
          <div className="discovery-cards">
            <button className="discovery-card village" onClick={onVillage}>
              <ChristmasDrawing kind="village" />
              <span className="discovery-number">01</span>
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
              <ChristmasDrawing kind="passport" />
              <span className="discovery-number">02</span>
              <h3>A world to remember</h3>
              <p>
                Collect little stamps and stories from the places Santa visits.
              </p>
              <span className="discovery-link">
                Open your passport <ArrowRight size={19} />
              </span>
            </button>
            <button className="discovery-card games" onClick={onArcade}>
              <ChristmasDrawing kind="gifts" />
              <span className="discovery-number">03</span>
              <h3>Fancy lending a mitten?</h3>
              <p>Twelve presents need a home. The elves could use a hand!</p>
              <span className="discovery-link">
                Play in the workshop <ArrowRight size={19} />
              </span>
            </button>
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

function ChristmasDrawing({
  kind,
}: {
  kind: "village" | "passport" | "gifts";
}) {
  return (
    <svg className="discovery-drawing" viewBox="0 0 300 170" aria-hidden="true">
      <ellipse cx="150" cy="147" rx="111" ry="12" fill="#74533b" opacity=".1" />
      {kind === "village" ? (
        <>
          <path d="M38 143 65 67 92 143Z" fill="#5a7654" />
          <path d="m47 110 18-43 17 43-16-8Z" fill="#faf4e4" />
          <path d="M94 88h115v60H94z" fill="#b94f3a" />
          <path d="m78 91 71-61 77 61Z" fill="#714331" />
          <path d="m83 82 66-52 72 53-28-5-42-33-39 34Z" fill="#fff9ed" />
          <path d="M177 34h17v38h-17z" fill="#9d523b" />
          <path d="M173 34h24v8h-24z" fill="#fff9ed" />
          <path d="M107 101h24v25h-24zM170 101h25v25h-25z" fill="#eec571" />
          <path
            d="M119 101v25m-12-13h24m51-12v25m-12-13h25"
            stroke="#80503a"
            strokeWidth="3"
          />
          <path d="M141 112q11-9 22 0v36h-22z" fill="#6b6e43" />
          <circle cx="157" cy="132" r="2" fill="#f5d586" />
          <path d="m216 143 24-66 26 66Z" fill="#3d6047" />
          <path d="m226 112 14-35 16 35-16-7Z" fill="#fff9ed" />
          <path
            d="M186 23q-9-8 0-16m10 18q9-6 3-13"
            fill="none"
            stroke="#d6c8ad"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M95 149h114"
            stroke="#fff9ed"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </>
      ) : kind === "passport" ? (
        <>
          <g transform="rotate(-11 150 85)">
            <rect
              x="73"
              y="28"
              width="101"
              height="124"
              rx="7"
              fill="#315a46"
            />
            <rect
              x="80"
              y="34"
              width="88"
              height="112"
              rx="4"
              fill="none"
              stroke="#d8bd77"
              strokeWidth="1.5"
            />
            <path d="M86 28v124" stroke="#173d31" strokeWidth="3" />
            <circle
              cx="125"
              cy="84"
              r="27"
              fill="none"
              stroke="#dec67f"
              strokeWidth="2"
            />
            <ellipse
              cx="125"
              cy="84"
              rx="13"
              ry="27"
              fill="none"
              stroke="#dec67f"
              strokeWidth="1.5"
            />
            <path
              d="M98 84h54m-49-13h44m-44 26h44"
              stroke="#dec67f"
              fill="none"
            />
            <path
              d="M107 126h36"
              stroke="#dec67f"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
          <g transform="rotate(13 195 94)">
            <path d="M161 49h72v93h-72z" fill="#fff9ec" stroke="#d6c7a6" />
            <path
              d="M171 61h51v47h-51z"
              fill="#b9ccbb"
              stroke="#f4e5c4"
              strokeWidth="5"
              strokeDasharray="5 3"
            />
            <path d="m181 93 15-23 15 23Z" fill="#527055" />
            <circle cx="213" cy="74" r="6" fill="#efce80" />
            <path d="M172 119h48m-48 10h33" stroke="#b2a28a" strokeWidth="2" />
          </g>
        </>
      ) : (
        <>
          <g transform="rotate(-7 102 105)">
            <rect x="49" y="83" width="88" height="62" rx="3" fill="#b94b3b" />
            <path d="M46 79h94v15H46z" fill="#cb6551" />
            <path d="M88 79h13v66H88z" fill="#e9cb90" />
            <path
              d="M94 80C59 76 65 55 79 61q13 3 15 19c6-32 33-26 29-13q-4 13-29 13"
              fill="none"
              stroke="#dec18a"
              strokeWidth="6"
            />
          </g>
          <g transform="rotate(5 181 102)">
            <rect x="137" y="63" width="78" height="85" rx="3" fill="#698669" />
            <path d="M133 59h86v16h-86z" fill="#8ca185" />
            <path d="M170 59h13v89h-13z" fill="#f6dfaf" />
            <path
              d="M177 60c-30-3-26-25-11-18q10 5 11 18c4-27 28-25 27-13q-1 10-27 13"
              fill="none"
              stroke="#eacb8b"
              strokeWidth="5"
            />
          </g>
          <g transform="rotate(12 231 118)">
            <rect
              x="206"
              y="103"
              width="53"
              height="45"
              rx="3"
              fill="#e5b760"
            />
            <path d="M203 97h59v12h-59z" fill="#edc87d" />
            <path d="M225 97h10v51h-10z" fill="#ad4637" />
          </g>
          <path
            d="m107 36 4 10 11 1-9 7 3 10-9-6-9 6 3-10-9-7 11-1Z"
            fill="#d9a34e"
          />
        </>
      )}
      <path d="m258 43 2 7 8 2-8 2-2 8-2-8-8-2 8-2Z" fill="#b88a46" />
      <circle cx="38" cy="62" r="3" fill="#b88a46" />
    </svg>
  );
}
