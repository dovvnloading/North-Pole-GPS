import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Compass,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
  Stamp,
  X,
} from "lucide-react";
import { geoOrthographic, geoPath } from "d3-geo";
import { LAND, GRATICULE } from "../renderers/geography";
import type { City } from "../core/mission";
import { formatCityTime, normalizeSearch, SEASON } from "../core/mission";
import PaperIcon from "../components/PaperIcon";
import "./experiences.css";

type PassportProps = {
  cities: City[];
  visitedCityIds: string[];
  onSelectCity: (city: City) => void;
  epoch: number;
  mode?: string;
};
const highlights = [
  "rovaniemi",
  "tokyo",
  "new-york",
  "sydney",
  "reykjavik",
  "paris",
  "copenhagen",
  "cape-town",
  "rio-de-janeiro",
  "london",
];
const memoryCollections = new Map<string, string[]>();
const memoryOnlyCollections = new Set<string>();

function readStamps(key: string): { ids: string[]; available: boolean } {
  if (memoryOnlyCollections.has(key))
    return { ids: memoryCollections.get(key) ?? [], available: false };
  let raw: string | null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    memoryOnlyCollections.add(key);
    return { ids: memoryCollections.get(key) ?? [], available: false };
  }
  try {
    // Ignore corrupted or unexpectedly large values without blocking exploration.
    const saved: unknown = raw && raw.length <= 100_000 ? JSON.parse(raw) : [];
    const ids = Array.isArray(saved)
      ? Array.from(
          new Set(
            saved.filter(
              (v): v is string => typeof v === "string" && v.length < 100,
            ),
          ),
        ).slice(0, 1000)
      : [];
    memoryCollections.set(key, ids);
    return { ids, available: true };
  } catch {
    return { ids: memoryCollections.get(key) ?? [], available: true };
  }
}

function coordinate(city: City) {
  return `${Math.abs(city.lat).toFixed(1)}° ${city.lat < 0 ? "S" : "N"} · ${Math.abs(city.lon).toFixed(1)}° ${city.lon < 0 ? "W" : "E"}`;
}
function colorFamily(city: City) {
  if (/asia/i.test(city.region)) return "rose";
  if (/oceania|pacific/i.test(city.region)) return "ocean";
  if (/africa/i.test(city.region)) return "amber";
  if (/south america/i.test(city.region)) return "forest";
  if (/america/i.test(city.region)) return "violet";
  return "arctic";
}

function CityIllustration({
  city,
  large = false,
}: {
  city: City;
  large?: boolean;
}) {
  const uid = useId().replaceAll(":", "");
  const paths = useMemo(() => {
    const projection = geoOrthographic()
      .rotate([-city.lon, -city.lat, 0])
      .scale(90)
      .translate([259, 110]);
    const path = geoPath(projection);
    return { land: path(LAND) ?? "", grid: path(GRATICULE) ?? "" };
  }, [city.lat, city.lon]);
  return (
    <div
      className={`exp-city-art exp-city-art-${colorFamily(city)}${large ? " is-large" : ""}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice">
        <defs>
          <clipPath id={`${uid}-globe`}>
            <circle cx="259" cy="110" r="90" />
          </clipPath>
        </defs>
        <path
          d="M18 18H382V202H18Z"
          fill="none"
          stroke="currentColor"
          strokeOpacity=".19"
        />
        <path
          d="M28 27H372M28 193H372"
          stroke="currentColor"
          strokeOpacity=".18"
          strokeDasharray="3 6"
        />
        <ellipse
          cx="263"
          cy="207"
          rx="75"
          ry="5"
          fill="#263f35"
          opacity=".07"
        />
        <circle
          cx="259"
          cy="110"
          r="94"
          fill="none"
          stroke="currentColor"
          strokeOpacity=".32"
        />
        <circle cx="259" cy="110" r="90" fill="var(--card-sky)" />
        <g clipPath={`url(#${uid}-globe)`}>
          <path
            d={paths.grid}
            fill="none"
            stroke="currentColor"
            strokeWidth=".65"
            strokeOpacity=".24"
          />
          <path
            d={paths.land}
            fill="var(--card-land)"
            stroke="var(--card-outline)"
            strokeWidth=".5"
          />
        </g>
        <circle cx="259" cy="110" r="7.5" fill="#fffaf0" />
        <circle cx="259" cy="110" r="4.5" fill="#a64938" />
        <path
          d="M258 110H140L129 122H41"
          stroke="currentColor"
          strokeWidth="1"
          fill="none"
          strokeDasharray="3 4"
        />
        <g transform="translate(78 67)">
          <circle r="24" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle r="19" fill="none" stroke="currentColor" strokeWidth=".5" />
          <path d="M0-15 4-4 15 0 4 4 0 15-4 4-15 0-4-4Z" fill="currentColor" />
          <circle r="3" fill="var(--card-paper)" />
        </g>
      </svg>
      <div className="exp-atlas-label">
        <span>CHRISTMAS POST</span>
        <strong>
          {Math.abs(city.lat).toFixed(1)}° {city.lat < 0 ? "S" : "N"}
        </strong>
        <small>
          {Math.abs(city.lon).toFixed(1)}° {city.lon < 0 ? "W" : "E"}
        </small>
      </div>
    </div>
  );
}

export default function Passport({
  cities,
  visitedCityIds,
  onSelectCity,
  epoch,
  mode = "current",
}: PassportProps) {
  const stampMode =
    mode === "rehearsal"
      ? "rehearsal"
      : mode === "replay"
        ? "replay"
        : "current";
  const storageKey = `sleighsignal:passport:v1:${SEASON}:${stampMode}`;
  const [stored, setStored] = useState(() => ({
    key: storageKey,
    ...readStamps(storageKey),
  }));
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("All places");
  const [onlyCollected, setOnlyCollected] = useState(false);
  const [limit, setLimit] = useState(6);
  const [selected, setSelected] = useState<City | null>(null);
  const [resetConfirm, setResetConfirm] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const resetButtonRef = useRef<HTMLButtonElement>(null);
  const skipFocusRestoreRef = useRef(false);
  const searchId = useId();
  const dialogTitleId = useId();
  useEffect(() => {
    setStored({ key: storageKey, ...readStamps(storageKey) });
    setResetConfirm(false);
  }, [storageKey]);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!selected || !dialog) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
      if (!skipFocusRestoreRef.current && openerRef.current?.isConnected)
        openerRef.current.focus({ preventScroll: true });
      skipFocusRestoreRef.current = false;
    };
  }, [selected]);
  const visited = useMemo(() => new Set(visitedCityIds), [visitedCityIds]);
  const validIds = useMemo(
    () => new Set(cities.map((city) => city.id)),
    [cities],
  );
  const collected = (stored.key === storageKey ? stored.ids : []).filter((id) =>
    validIds.has(id),
  );
  const collectedSet = new Set(collected);
  const regions = useMemo(
    () => [
      "All places",
      ...Array.from(new Set(cities.map((city) => city.region))).sort(),
    ],
    [cities],
  );
  const sorted = useMemo(
    () =>
      [...cities].sort((a, b) => {
        const ai = highlights.indexOf(a.id),
          bi = highlights.indexOf(b.id);
        return (
          (ai < 0 ? 1000 : ai) - (bi < 0 ? 1000 : bi) ||
          a.name.localeCompare(b.name)
        );
      }),
    [cities],
  );
  const searchTerms = normalizeSearch(query).split(/\s+/).filter(Boolean);
  const filtered = sorted.filter(
    (city) =>
      (region === "All places" || city.region === region) &&
      (!onlyCollected || collectedSet.has(city.id)) &&
      searchTerms.every((term) =>
        normalizeSearch(`${city.name} ${city.country} ${city.id}`).includes(
          term,
        ),
      ),
  );
  const save = (ids: string[]) => {
    let available = true;
    memoryCollections.set(storageKey, ids);
    try {
      localStorage.setItem(storageKey, JSON.stringify(ids));
      memoryOnlyCollections.delete(storageKey);
    } catch {
      available = false;
      memoryOnlyCollections.add(storageKey);
    }
    setStored({ key: storageKey, ids, available });
  };
  const collect = (city: City) => {
    if (visited.has(city.id) && !collectedSet.has(city.id))
      save([...collected, city.id]);
  };
  const close = () => {
    dialogRef.current?.close();
    setSelected(null);
  };
  const localTime = selected
    ? formatCityTime(epoch, selected, {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      })
    : "";
  return (
    <section className="exp-page exp-passport" aria-labelledby="passport-title">
      <div className="exp-page-heading">
        <div>
          <p className="exp-eyebrow">
            <span className="exp-chapter">03</span> The Christmas postcard
            collection
          </p>
          <h1 id="passport-title">
            A world of Christmas. <em>Yours to keep.</em>
          </h1>
          <p>
            An imagined moment from every stop, and a little stamp to remember
            it by.
          </p>
        </div>
      </div>
      <div className="exp-passport-summary">
        <div className="exp-passport-still-life" aria-hidden="true">
          <img
            src={`${import.meta.env.BASE_URL}art/paper-world/passport.webp`}
            alt=""
            width="900"
            height="675"
          />
          <span className="exp-passport-edition">
            THE {SEASON} CHRISTMAS COLLECTION
          </span>
        </div>
        <div className="exp-passport-summary-copy">
          <p className="exp-eyebrow">
            <PaperIcon name="passport" size={24} /> Your very own travel journal
          </p>
          <h2>
            Every stop has <em>a story.</em>
          </h2>
          <p>
            Discover a place, read its story, and collect its stamp after
            Santa’s visit. Your Christmas memories stay right here, ready to
            open again.
          </p>
          <div className="exp-passport-numbers">
            <span>
              <Stamp size={21} />
              <strong>{collected.length}</strong>{" "}
              {collected.length === 1 ? "stamp collected" : "stamps collected"}
            </span>
            <span>
              <Compass size={21} />
              <strong>{cities.length}</strong> places to explore
            </span>
          </div>
          <p className="exp-collection-label">
            {stampMode === "current"
              ? "Your Christmas Eve collection"
              : stampMode === "rehearsal"
                ? "Your practice-trip collection"
                : "Your replay collection"}
          </p>
        </div>
      </div>
      <div className="exp-collection-heading">
        <div>
          <p className="exp-eyebrow">THE POSTCARD BOX</p>
          <h2>Where shall we go?</h2>
        </div>
        <span>{cities.length} destinations · one wonderful journey</span>
      </div>
      <div className="exp-passport-toolbar">
        <div className="exp-search">
          <Search size={17} />
          <label className="exp-sr-only" htmlFor={searchId}>
            Search destinations
          </label>
          <input
            ref={searchInputRef}
            id={searchId}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(6);
            }}
            placeholder="Find a city or country…"
            type="search"
          />
          {query && (
            <button
              aria-label="Clear destination search"
              onClick={() => {
                setQuery("");
                searchInputRef.current?.focus();
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>
        <div className="exp-passport-toolbar-actions">
          <button
            className={`exp-filter-button${onlyCollected ? " is-active" : ""}`}
            onClick={() => {
              setOnlyCollected(!onlyCollected);
              setLimit(6);
            }}
            aria-pressed={onlyCollected}
          >
            <Stamp size={15} /> My stamps <span>{collected.length}</span>
          </button>
          <button
            ref={resetButtonRef}
            className="exp-secondary-button exp-reset-button"
            onClick={() => setResetConfirm(!resetConfirm)}
            aria-label="Reset this passport collection"
            aria-expanded={resetConfirm}
          >
            <RotateCcw size={17} />
            <span>Reset</span>
          </button>
        </div>
      </div>
      {resetConfirm && (
        <div className="exp-inline-confirm">
          <p>
            Clear the {stampMode === "rehearsal" ? "practice-trip" : stampMode}{" "}
            stamps saved on this device?
          </p>
          <button
            onClick={() => {
              save([]);
              setResetConfirm(false);
              resetButtonRef.current?.focus({ preventScroll: true });
            }}
          >
            Clear stamps
          </button>
          <button
            onClick={() => {
              setResetConfirm(false);
              resetButtonRef.current?.focus({ preventScroll: true });
            }}
          >
            Keep them
          </button>
        </div>
      )}
      <div
        className="exp-region-filters"
        role="group"
        aria-label="Filter destinations by region"
      >
        {regions.map((r) => (
          <button
            key={r}
            className={region === r ? "is-active" : ""}
            onClick={() => {
              setRegion(r);
              setLimit(6);
            }}
            aria-pressed={region === r}
          >
            {r}
          </button>
        ))}
      </div>
      <p className="exp-destination-count" role="status">
        {filtered.length}{" "}
        {filtered.length === 1 ? "destination" : "destinations"}
        {onlyCollected ? " in your collection" : " to explore"}
      </p>
      <div className="exp-city-grid">
        {filtered.slice(0, limit).map((city) => (
          <button
            key={city.id}
            className={`exp-city-card ${collectedSet.has(city.id) ? "is-collected" : ""}`}
            onClick={(event) => {
              openerRef.current = event.currentTarget;
              setSelected(city);
            }}
            aria-haspopup="dialog"
            aria-label={`Discover ${city.name}, ${city.country}${collectedSet.has(city.id) ? ", stamp collected" : ""}`}
          >
            <div className="exp-city-art-wrap">
              <CityIllustration city={city} />

              {collectedSet.has(city.id) && (
                <span className="exp-collected-stamp">
                  <Check size={19} /> Collected
                </span>
              )}
              <span className="exp-city-arrow">
                <ArrowUpRight size={19} />
              </span>
            </div>
            <div className="exp-city-card-copy">
              <p>
                {city.region} <span aria-hidden="true">/</span> CHRISTMAS POST
              </p>
              <h3>{city.name}</h3>
              <div>
                <span>{city.country}</span>
                <span
                  className={`exp-city-availability ${visited.has(city.id) ? "is-available" : ""}`}
                >
                  <span />
                  {collectedSet.has(city.id)
                    ? "In your passport"
                    : visited.has(city.id)
                      ? "Stamp available"
                      : "Read its story"}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
      {filtered.length === 0 && (
        <div className="exp-empty-state">
          <Compass size={32} />
          <h3>
            {onlyCollected
              ? "Your next stamp is waiting."
              : "No postcards found just yet."}
          </h3>
          <p>
            {onlyCollected
              ? "Try a practice trip, then come back to collect a stamp after Santa’s visit."
              : "Try another city, country, or region."}
          </p>
          <button
            className="exp-secondary-button"
            onClick={() => {
              setOnlyCollected(false);
              setQuery("");
              setRegion("All places");
            }}
          >
            Explore all places <ArrowRight size={15} />
          </button>
        </div>
      )}
      {filtered.length > limit && (
        <div className="exp-load-more">
          <button
            className="exp-secondary-button"
            onClick={() => setLimit(limit + 6)}
          >
            Discover more places <ArrowRight size={15} />
          </button>
          <span>
            Showing {Math.min(limit, filtered.length)} of {filtered.length}
          </span>
        </div>
      )}
      <div className="exp-passport-privacy">
        <span>
          <Sparkles size={14} />
          {stored.available
            ? "Your little collection stays on this device. No account needed."
            : "Browser storage is unavailable. You can collect stamps during this visit."}
        </span>
        <span>
          {stampMode === "current"
            ? "Christmas Eve stamps"
            : stampMode === "rehearsal"
              ? "Practice-trip stamps are kept separately"
              : "Past Christmas stamps are kept separately"}
        </span>
      </div>
      <dialog
        ref={dialogRef}
        className="exp-city-dialog"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={() => {
          if (!dialogRef.current?.open) setSelected(null);
        }}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom
          )
            close();
        }}
        aria-labelledby={dialogTitleId}
      >
        {selected && (
          <div className="exp-city-dialog-content">
            <button
              className="exp-dialog-close exp-icon-button"
              onClick={close}
              aria-label="Close city story"
              autoFocus
            >
              <X size={19} />
            </button>
            <CityIllustration city={selected} large />
            <div className="exp-city-story-copy">
              <p className="exp-eyebrow">
                <MapPin size={12} />
                {selected.country} · {selected.region}
              </p>
              <h2 id={dialogTitleId}>
                A little hello from
                <br />
                <em>{selected.name}.</em>
              </h2>
              <div className="exp-city-story-meta">
                <span>{coordinate(selected)}</span>
                <span>
                  {localTime} local ·{" "}
                  {stampMode === "current"
                    ? "Christmas Eve time"
                    : stampMode === "rehearsal"
                      ? "practice-trip time"
                      : "replay time"}
                </span>
              </div>
              <p className="exp-story-body">{selected.story}</p>
              <p className="exp-fiction-note">
                An imagined moment from Santa’s journey.
              </p>
              <div className="exp-city-dialog-actions">
                <button
                  className="exp-primary-button"
                  onClick={() => collect(selected)}
                  disabled={
                    !visited.has(selected.id) || collectedSet.has(selected.id)
                  }
                >
                  {collectedSet.has(selected.id) ? (
                    <Check size={16} />
                  ) : (
                    <Stamp size={16} />
                  )}{" "}
                  {collectedSet.has(selected.id)
                    ? "Stamp collected"
                    : visited.has(selected.id)
                      ? "Collect this stamp"
                      : "Waiting for Santa’s visit"}
                </button>
                <button
                  className="exp-secondary-button"
                  onClick={() => {
                    skipFocusRestoreRef.current = true;
                    close();
                    onSelectCity(selected);
                  }}
                >
                  Find on the globe <ArrowUpRight size={16} />
                </button>
              </div>
              {collectedSet.has(selected.id) && (
                <p className="exp-collected-message" role="status">
                  A lovely new memory, tucked into your passport.
                </p>
              )}
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
