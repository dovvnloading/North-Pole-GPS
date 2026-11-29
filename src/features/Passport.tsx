import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Compass,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
  Stamp,
  X,
} from "lucide-react";
import type { City } from "../core/mission";
import { formatCityTime, normalizeSearch, SEASON } from "../core/mission";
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
  const theme = colorFamily(city);
  const snowy = /rovaniemi|reykjavik|oslo|helsinki|stockholm|tromso/i.test(
    city.id,
  );
  const east = /asia/i.test(city.region);
  const ocean = /oceania|pacific/i.test(city.region);
  const america = /america/i.test(city.region);
  const paris = city.id === "paris";
  return (
    <div
      className={`exp-city-art exp-city-art-${theme}${large ? " is-large" : ""}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 400 180" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`${uid}-glow`} x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".2" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="400" height="180" fill={`url(#${uid}-glow)`} />
        <circle cx="303" cy="49" r="22" fill="currentColor" opacity=".13" />
        <circle
          cx="303"
          cy="49"
          r="16"
          fill="none"
          stroke="currentColor"
          strokeOpacity=".2"
        />
        <g fill="currentColor" opacity=".3">
          {Array.from({ length: 16 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 61 + 17) % 400}
              cy={(i * 17 + 13) % 100}
              r={i % 3 === 0 ? 1.4 : 0.7}
            />
          ))}
        </g>
        <path
          d="M0 133C63 109 118 122 181 138S313 107 400 128V180H0Z"
          fill="currentColor"
          opacity=".06"
        />
        {snowy ? (
          <g fill="currentColor" opacity=".6">
            <path
              d="M0 148 59 87 112 145 192 66 258 140 323 90 400 150V180H0Z"
              opacity=".15"
            />
            <path d="M51 147 65 106 79 147ZM16 158 34 106 52 158ZM315 154 335 91 355 154ZM348 166 368 110 388 166Z" />
            <path d="M130 125 165 102 200 125V160H130Z" />
            <path d="M122 125 165 94 208 125Z" />
            <path d="M216 137 238 118 260 137V164H216Z" />
            <path d="M158 150H171V165H158Z" opacity=".2" />
          </g>
        ) : east ? (
          <g stroke="currentColor" fill="currentColor">
            <path
              d="M52 155V116H91V155M107 157V97H126V157M280 155V95H312V155M320 158V119H358V158"
              strokeOpacity=".3"
              fillOpacity=".16"
            />
            <path
              d="M165 156V136H236V156M171 130V109H229V130M179 103V83H221V103"
              fillOpacity=".4"
              stroke="none"
            />
            <path
              d="M153 136 174 123H227L248 136ZM160 109 179 97H222L242 109ZM169 83 199 64 231 83Z"
              fillOpacity=".75"
              stroke="none"
            />
            <path d="M200 65V41" fill="none" strokeOpacity=".7" />
            <path d="M36 158H371" opacity=".5" />
          </g>
        ) : ocean ? (
          <g stroke="currentColor" fill="currentColor">
            <path d="M0 151H400M0 164H400M0 176H400" opacity=".15" />
            <path
              d="M103 145C104 119 143 91 155 78L147 145ZM146 145C149 111 192 66 212 58L191 145ZM189 145C201 112 231 99 249 92L234 145ZM231 145C238 128 269 118 282 117L275 145Z"
              fillOpacity=".57"
              strokeOpacity=".7"
            />
            <path d="M80 146H296L307 155H70Z" fillOpacity=".8" stroke="none" />
            <path
              d="M31 141V95M30 98C8 88 9 78 29 89M30 98C45 72 66 91 36 97"
              fill="none"
              strokeOpacity=".4"
              strokeWidth="2"
            />
          </g>
        ) : paris ? (
          <g stroke="currentColor" fill="currentColor">
            <path
              d="M143 158C174 125 193 70 200 31 207 70 226 125 257 158H228C219 138 211 132 200 132S179 138 172 158Z"
              fillOpacity=".57"
              strokeOpacity=".7"
            />
            <path
              d="M173 104H226M185 76H215M162 127H239M200 30V20"
              fill="none"
            />
            <path
              d="M30 160V123H68V160M73 160V112H113V160M286 160V118H322V160M329 160V128H369V160"
              strokeOpacity=".3"
              fillOpacity=".1"
            />
            <path d="M172 153 211 86M229 153 190 86" opacity=".2" />
          </g>
        ) : america ? (
          <g stroke="currentColor" fill="currentColor">
            <path
              d="M35 158V116H72V158M79 158V84H109V158M116 158V111H151V158M158 158V61H174V48H184V30H188V48H198V61H213V158M220 158V97H253V158M260 158V73H292V158M300 158V106H340V158M347 158V127H371V158"
              fillOpacity=".37"
              strokeOpacity=".5"
            />
            <g fill="none" opacity=".25">
              <path d="M87 99H102M87 108H102M87 117H102M87 126H102M267 88H284M267 99H284M267 110H284M267 121H284M170 79H200M170 92H200M170 105H200M170 118H200" />
            </g>
          </g>
        ) : (
          <g fill="currentColor" stroke="currentColor">
            <path
              d="M24 159V130L46 111 68 130V159M73 159V117L99 94 125 117V159M130 159V135L150 117 171 135V159M237 159V118L259 101 283 118V159M289 159V129L311 110 333 129V159M339 159V139L359 123 380 139V159"
              fillOpacity=".28"
              strokeOpacity=".45"
            />
            <path
              d="M185 159V79H196V67L203 40 210 67V79H222V159Z"
              fillOpacity=".65"
              strokeOpacity=".5"
            />
            <circle cx="204" cy="95" r="7" fill="none" opacity=".3" />
            <path d="M30 159H375" opacity=".7" />
          </g>
        )}
        <path d="M25 169H375" stroke="currentColor" opacity=".15" />
      </svg>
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
  const [limit, setLimit] = useState(12);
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
            <Compass size={13} /> A WORLD WORTH DISCOVERING
          </p>
          <h1 id="passport-title">
            Every place has a <em>story.</em>
          </h1>
          <p>
            Your Christmas passport. Little keepsakes from a very big journey.
          </p>
        </div>
        <div className="exp-heading-badge">
          <BookOpen size={20} />
          <span>
            CHRISTMAS PASSPORT
            <small>
              Season {SEASON} ·{" "}
              {stampMode === "current"
                ? "Current mission"
                : `${stampMode.charAt(0).toUpperCase() + stampMode.slice(1)} collection`}
            </small>
          </span>
        </div>
      </div>
      <div className="exp-passport-summary">
        <div className="exp-passport-seal" aria-hidden="true">
          <span>NORTH POLE</span>
          <Compass size={35} strokeWidth={1} />
          <span>EXPLORER · {SEASON}</span>
        </div>
        <div className="exp-passport-summary-copy">
          <p className="exp-eyebrow">YOUR NEXT CHAPTER IS OUT THERE</p>
          <h2>
            A world of wonder.
            <br />
            <em>A few stamps to remember it.</em>
          </h2>
          <p>
            Explore each place, follow the flight, and collect its stamp after
            Santa’s visit.
          </p>
        </div>
        <div className="exp-passport-numbers">
          <div>
            <strong>{String(collected.length).padStart(2, "0")}</strong>
            <span>STAMPS COLLECTED</span>
          </div>
          <span className="exp-stat-divider" />
          <div>
            <strong>{cities.length}</strong>
            <span>PLACES TO DISCOVER</span>
          </div>
        </div>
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
              setLimit(12);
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
              setLimit(12);
            }}
            aria-pressed={onlyCollected}
          >
            <Stamp size={15} /> My stamps <span>{collected.length}</span>
          </button>
          <button
            ref={resetButtonRef}
            className="exp-icon-button"
            onClick={() => setResetConfirm(!resetConfirm)}
            aria-label="Reset this passport collection"
            aria-expanded={resetConfirm}
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>
      {resetConfirm && (
        <div className="exp-inline-confirm">
          <p>Clear the {stampMode} stamps saved on this device?</p>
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
              setLimit(12);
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
              <span className="exp-city-coordinates">{coordinate(city)}</span>
              {collectedSet.has(city.id) && (
                <span className="exp-collected-stamp">
                  <Check size={16} /> COLLECTED
                </span>
              )}
              <span className="exp-city-arrow">
                <ArrowUpRight size={19} />
              </span>
            </div>
            <div className="exp-city-card-copy">
              <p>{city.region}</p>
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
                      : "Discover"}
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
              : "No destinations found."}
          </h3>
          <p>
            {onlyCollected
              ? "Follow the flight or enter rehearsal, then collect a stamp after a visit."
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
            onClick={() => setLimit(limit + 12)}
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
            ? "A collection that stays on your device. No account. Just curiosity."
            : "Browser storage is unavailable. You can collect stamps during this visit."}
        </span>
        <span>
          {stampMode === "current"
            ? "Current-mission stamps"
            : `${stampMode.charAt(0).toUpperCase() + stampMode.slice(1)} stamps are kept separately`}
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
                A little magic in
                <br />
                <em>{selected.name}.</em>
              </h2>
              <div className="exp-city-story-meta">
                <span>{coordinate(selected)}</span>
                <span>
                  {localTime} local ·{" "}
                  {stampMode === "current" ? "mission clock" : stampMode}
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
                      : "Stamp unlocks after the visit"}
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
                  Another little memory, saved in your {stampMode} passport.
                </p>
              )}
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
