import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Globe2,
  RotateCcw,
  Search,
  Stamp,
  X,
} from "lucide-react";
import { geoOrthographic, geoPath } from "d3-geo";
import { LAND, GRATICULE } from "../renderers/geography";
import type { City } from "../core/mission";
import { normalizeSearch, SEASON } from "../core/mission";
import "./passport-clean.css";

type PassportProps = {
  cities: City[];
  visitedCityIds: string[];
  onSelectCity: (city: City) => void;
  onPracticeVisit: (city: City) => void;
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

function colorFamily(city: City) {
  if (/asia/i.test(city.region)) return "rose";
  if (/oceania|pacific/i.test(city.region)) return "ocean";
  if (/africa/i.test(city.region)) return "amber";
  if (/south america/i.test(city.region)) return "forest";
  if (/america/i.test(city.region)) return "violet";
  return "arctic";
}

function CityIllustration({ city }: { city: City }) {
  const uid = useId().replaceAll(":", "");
  const paths = useMemo(() => {
    const projection = geoOrthographic()
      .rotate([-city.lon, -city.lat, 0])
      .scale(80)
      .translate([170, 100]);
    const path = geoPath(projection);
    return { land: path(LAND) ?? "", grid: path(GRATICULE) ?? "" };
  }, [city.lat, city.lon]);
  return (
    <div
      className={`stamp-art stamp-art-${colorFamily(city)}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 340 200">
        <defs>
          <clipPath id={`${uid}-globe`}>
            <circle cx="170" cy="100" r="80" />
          </clipPath>
        </defs>
        <ellipse
          cx="170"
          cy="184"
          rx="55"
          ry="5"
          fill="#163e3a"
          opacity=".08"
        />
        <circle cx="170" cy="100" r="80" fill="var(--stamp-sea)" />
        <g clipPath={`url(#${uid}-globe)`}>
          <path
            d={paths.grid}
            fill="none"
            stroke="var(--stamp-land)"
            strokeWidth=".65"
            strokeOpacity=".3"
          />
          <path
            d={paths.land}
            fill="var(--stamp-land)"
            stroke="var(--stamp-land)"
            strokeWidth=".5"
          />
        </g>
        <circle cx="170" cy="100" r="7" fill="#fffaf1" />
        <circle cx="170" cy="100" r="4" fill="#c7453d" />
      </svg>
    </div>
  );
}

export default function Passport({
  cities,
  visitedCityIds,
  onSelectCity,
  onPracticeVisit,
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
  return (
    <section className="stamp-page" aria-labelledby="passport-title">
      <header className="stamp-heading">
        <h1 id="passport-title">Stamps</h1>
        <span className="stamp-mode">
          {stampMode === "current"
            ? "Christmas Eve"
            : stampMode === "rehearsal"
              ? "Practice"
              : "Replay"}
        </span>
        <button
          ref={resetButtonRef}
          className="stamp-reset"
          onClick={() => setResetConfirm(!resetConfirm)}
          aria-label="Reset this stamp collection"
          title="Reset collection"
          aria-expanded={resetConfirm}
        >
          <RotateCcw size={18} />
        </button>
      </header>

      <div className="stamp-toolbar">
        <div className="stamp-search">
          <Search size={19} />
          <label className="sr-only" htmlFor={searchId}>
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
            placeholder="City or country"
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
              <X size={17} />
            </button>
          )}
        </div>
        <select
          className="stamp-region"
          value={region}
          aria-label="Filter destinations by region"
          onChange={(event) => {
            setRegion(event.target.value);
            setLimit(6);
          }}
        >
          {regions.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <button
          className={`stamp-filter${onlyCollected ? " is-active" : ""}`}
          onClick={() => {
            setOnlyCollected(!onlyCollected);
            setLimit(6);
          }}
          aria-pressed={onlyCollected}
        >
          <Stamp size={18} /> Collected <span>{collected.length}</span>
        </button>
      </div>

      {resetConfirm && (
        <div className="stamp-confirm">
          <p>Clear this collection?</p>
          <button
            className="stamp-primary"
            onClick={() => {
              save([]);
              setResetConfirm(false);
              resetButtonRef.current?.focus({ preventScroll: true });
            }}
          >
            Clear
          </button>
          <button
            className="stamp-secondary"
            onClick={() => {
              setResetConfirm(false);
              resetButtonRef.current?.focus({ preventScroll: true });
            }}
          >
            Cancel
          </button>
        </div>
      )}
      <p className="sr-only" role="status">
        {filtered.length} {onlyCollected ? "collected stamps" : "destinations"}
      </p>
      <div className="stamp-grid">
        {filtered.slice(0, limit).map((city) => (
          <button
            key={city.id}
            className={`stamp-card${collectedSet.has(city.id) ? " is-collected" : ""}`}
            onClick={(event) => {
              openerRef.current = event.currentTarget;
              setSelected(city);
            }}
            aria-haspopup="dialog"
            aria-label={`Open ${city.name}, ${city.country}${collectedSet.has(city.id) ? ", collected" : ""}`}
          >
            <CityIllustration city={city} />
            {collectedSet.has(city.id) && (
              <span className="stamp-collected" aria-hidden="true">
                <Check size={19} />
              </span>
            )}
            <span className="stamp-card-copy">
              <strong>{city.name}</strong>
              <span>{city.country}</span>
            </span>
          </button>
        ))}
      </div>
      {filtered.length === 0 && (
        <div className="stamp-empty">
          <Stamp size={32} />
          <h2>{onlyCollected ? "No stamps yet" : "No places found"}</h2>
          <button
            className="stamp-secondary"
            onClick={() => {
              setOnlyCollected(false);
              setQuery("");
              setRegion("All places");
              setLimit(6);
            }}
          >
            Explore places <ArrowRight size={17} />
          </button>
        </div>
      )}
      {filtered.length > limit && (
        <div className="stamp-more">
          <button
            className="stamp-secondary"
            onClick={() => setLimit(limit + 6)}
          >
            More places <ArrowRight size={17} />
          </button>
        </div>
      )}
      {!stored.available && (
        <p className="stamp-storage-note" role="status">
          Stamps will last for this visit only.
        </p>
      )}
      <dialog
        ref={dialogRef}
        className="stamp-dialog"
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
          <>
            <button
              className="stamp-dialog-close"
              onClick={close}
              aria-label="Close city"
              autoFocus
            >
              <X size={21} />
            </button>
            <CityIllustration city={selected} />
            <div className="stamp-city-content">
              <h2 id={dialogTitleId}>{selected.name}</h2>
              <p className="stamp-country">{selected.country}</p>
              <div className="stamp-city-actions">
                <button
                  className={
                    collectedSet.has(selected.id)
                      ? "stamp-collected-label"
                      : "stamp-primary"
                  }
                  aria-disabled={collectedSet.has(selected.id)}
                  onClick={() => {
                    if (collectedSet.has(selected.id)) return;
                    if (visited.has(selected.id)) collect(selected);
                    else onPracticeVisit(selected);
                  }}
                >
                  {collectedSet.has(selected.id) ? (
                    <Check size={18} />
                  ) : visited.has(selected.id) ? (
                    <Stamp size={18} />
                  ) : (
                    <Globe2 size={18} />
                  )}
                  {collectedSet.has(selected.id)
                    ? "Collected"
                    : visited.has(selected.id)
                      ? "Collect stamp"
                      : "Practice visit"}
                </button>
                <span className="sr-only" role="status">
                  {collectedSet.has(selected.id)
                    ? `${selected.name} stamp collected.`
                    : ""}
                </span>
                <button
                  className="stamp-secondary"
                  onClick={() => {
                    skipFocusRestoreRef.current = true;
                    close();
                    onSelectCity(selected);
                  }}
                >
                  Show on map
                </button>
              </div>
              <details className="stamp-story" key={selected.id}>
                <summary>Santa’s story</summary>
                <p>{selected.story}</p>
              </details>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
