import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Compass,
  MapPin,
  Mail,
  Trees,
  Heart,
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
      className={
        "exp-city-art exp-city-art-" + theme + (large ? " is-large" : "")
      }
      aria-hidden="true"
    >
      <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice">
        <rect width="400" height="220" fill="var(--card-sky)" />
        <circle cx="315" cy="52" r="25" fill="#f2ce7c" />
        <path
          d="M315 15V6M315 90V99M278 52H269M352 52H361M289 26 283 20M342 79 348 85M289 79 283 85M342 26 348 20"
          stroke="#d9b36b"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M32 62Q30 51 43 49 42 31 57 31 70 30 75 45 90 40 96 51 113 51 111 62Z"
          fill="#fffaf0"
          opacity=".9"
        />
        <path
          d="M216 34Q219 22 231 26 240 8 253 23 264 21 268 33Z"
          fill="#fffaf0"
          opacity=".8"
        />
        <path
          d="M0 152Q70 113 147 148T275 144 400 151V220H0Z"
          fill="var(--card-hill)"
          opacity=".55"
        />
        {snowy ? (
          <g>
            <path
              d="M0 157 57 86 112 150 188 74 260 153 324 96 400 158V220H0Z"
              fill="#a9bdaf"
            />
            <path
              d="M57 86 32 116 57 110 73 120 80 115ZM188 74 158 110 184 102 198 115 212 104Z"
              fill="#fffaf0"
            />
            <path d="M0 183Q90 149 194 180T400 172V220H0Z" fill="#faf5e7" />
            <path
              d="M18 179 40 107 65 179ZM302 185 328 107 355 185ZM344 198 369 133 393 198Z"
              fill="#416d53"
            />
            <path
              d="M40 107 27 145Q40 153 54 145ZM328 107 313 149Q328 157 342 149Z"
              fill="#fffaf0"
            />
            <path d="M114 131H221V194H114Z" fill="#b94535" />
            <path
              d="M102 132 168 85 234 132Q219 140 203 131 187 141 170 132 151 142 135 132 116 140 102 132Z"
              fill="#fffdf4"
              stroke="#d9cfb5"
              strokeWidth="2"
            />
            <rect
              x="130"
              y="145"
              width="23"
              height="27"
              rx="2"
              fill="#f2ce7c"
            />
            <rect
              x="182"
              y="145"
              width="23"
              height="27"
              rx="2"
              fill="#f2ce7c"
            />
            <path d="M159 194V165Q168 151 178 165V194" fill="#315a46" />
            <path d="M237 164H279V194H237Z" fill="#d1a367" />
            <path d="M231 165 257 144 285 165Z" fill="#fffdf4" />
            <path
              d="M18 205Q111 195 202 205T396 205"
              stroke="#ded8c1"
              strokeWidth="2"
              fill="none"
            />
          </g>
        ) : east ? (
          <g>
            <path
              d="M26 184V128H56V184M65 184V112H97V184M285 184V114H315V184M326 184V137H365V184"
              fill="#bfaba0"
              opacity=".6"
            />
            <path
              d="M151 183V149H241V183M161 145V116H231V145M173 110V84H219V110"
              fill="#c67f60"
            />
            <path
              d="M136 150Q156 141 161 134H231Q237 143 257 150ZM146 117Q166 110 171 102H221Q228 111 246 117ZM160 85Q182 75 196 60 212 76 233 85Z"
              fill="#426454"
            />
            <path d="M196 61V43" stroke="#6d5d43" strokeWidth="3" />
            <circle cx="196" cy="42" r="3" fill="#e9bd62" />
            <rect x="177" y="158" width="12" height="19" fill="#f2ce7c" />
            <rect x="205" y="158" width="12" height="19" fill="#f2ce7c" />
            <rect x="181" y="121" width="10" height="17" fill="#f2ce7c" />
            <rect x="202" y="121" width="10" height="17" fill="#f2ce7c" />
            <path
              d="M15 198Q196 185 385 198"
              stroke="#b0b99a"
              strokeWidth="13"
              fill="none"
            />
            <path
              d="M45 182V148M339 184V153"
              stroke="#8e7050"
              strokeWidth="4"
            />
            <g fill="#d79785">
              <circle cx="43" cy="137" r="18" />
              <circle cx="30" cy="148" r="16" />
              <circle cx="58" cy="151" r="17" />
              <circle cx="338" cy="144" r="18" />
              <circle cx="353" cy="155" r="15" />
            </g>
          </g>
        ) : ocean ? (
          <g>
            <path d="M0 157Q101 142 211 156T400 153V220H0Z" fill="#9fc4be" />
            <path
              d="M14 178H83M121 194H207M256 179H319M342 201H393M12 211H53"
              stroke="#e5eee2"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M103 159C105 123 139 95 157 81L150 159ZM146 159C150 110 191 64 215 57L194 159ZM190 159C205 119 238 103 254 101L237 159ZM234 159C249 133 272 126 287 124L278 159Z"
              fill="#fff9e7"
              stroke="#d4c9ac"
              strokeWidth="2"
            />
            <path d="M85 159H296L307 170H73Z" fill="#ae7a59" />
            <path
              d="M34 161V104M33 109C7 101 7 87 32 95M33 108C49 82 66 92 44 102"
              stroke="#527554"
              strokeWidth="5"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M352 177V133L373 157H353M339 177H372L365 186H344Z"
              fill="#b94535"
              stroke="#765d46"
              strokeWidth="2"
            />
          </g>
        ) : paris ? (
          <g>
            <path d="M0 192Q100 170 209 186T400 182V220H0Z" fill="#c6c9ac" />
            <path
              d="M24 184V143L44 127 64 143V184M69 184V128L94 107 119 128V184M280 184V135L303 116 326 135V184M331 184V147L352 130 375 147V184"
              fill="#d3ac7a"
              stroke="#a98c68"
              strokeWidth="2"
            />
            <path
              d="M142 186C174 148 190 91 200 38 210 91 226 148 258 186H228C219 159 212 153 200 153S180 161 171 186Z"
              fill="#a86649"
            />
            <path
              d="M173 118H226M186 86H215M160 145H241M200 39V25"
              stroke="#81543d"
              strokeWidth="4"
              fill="none"
            />
            <path
              d="M171 180 213 94M229 180 187 94"
              stroke="#d9ad77"
              strokeWidth="3"
              opacity=".7"
            />
            <path
              d="M32 150H55M32 163H55M81 136H107M81 151H107M291 143H316M291 157H316M341 155H365M341 169H365"
              stroke="#f8dfaa"
              strokeWidth="5"
            />
            <path d="M13 202H387" stroke="#f7efe0" strokeWidth="8" />
          </g>
        ) : america ? (
          <g>
            <path d="M22 190V131H57V190" fill="#ad8569" />
            <path d="M64 190V96H100V190" fill="#d6ac72" />
            <path d="M108 190V126H145V190" fill="#739686" />
            <path
              d="M155 190V72H169V57H180V36H185V57H197V72H213V190Z"
              fill="#b67053"
            />
            <path d="M221 190V115H255V190" fill="#d3aa75" />
            <path d="M262 190V87H296V190" fill="#7f9b91" />
            <path d="M303 190V126H339V190" fill="#c38b6b" />
            <path d="M346 190V145H377V190" fill="#b6ac8a" />
            <path
              d="M74 109H91M74 125H91M74 141H91M74 157H91M272 101H287M272 117H287M272 133H287M272 149H287M168 88H200M168 105H200M168 122H200M168 139H200M168 156H200M313 140H330M313 157H330M31 145H48M31 162H48"
              stroke="#f9e4b3"
              strokeWidth="5"
              strokeDasharray="5 5"
            />
            <path d="M0 197Q111 190 202 197T400 195V220H0Z" fill="#9fbeb1" />
            <path
              d="M26 209H91M144 213H223M285 207H366"
              stroke="#ebf0df"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        ) : (
          <g>
            <path d="M0 195Q190 169 400 191V220H0Z" fill="#c5cbaa" />
            <path d="M27 188V139L50 116 73 139V188" fill="#b67358" />
            <path d="M79 188V127L105 97 131 127V188" fill="#d8b16c" />
            <path d="M138 188V146L158 122 178 146V188" fill="#7b9d88" />
            <path d="M240 188V131L263 105 286 131V188" fill="#d19a76" />
            <path d="M293 188V143L316 117 339 143V188" fill="#c9b583" />
            <path d="M346 188V151L367 132 388 151V188" fill="#7b9a8c" />
            <path
              d="M188 188V89H198V75L207 45 216 75V89H226V188Z"
              fill="#aa8462"
            />
            <path d="M188 88H226" stroke="#775e45" strokeWidth="4" />
            <circle cx="207" cy="110" r="10" fill="#f7e1aa" />
            <path
              d="M207 103V110L213 113"
              stroke="#775e45"
              strokeWidth="2"
              fill="none"
            />
            <path
              d="M37 148H63M37 163H63M91 139H119M91 156H119M250 142H276M250 158H276M302 151H330M302 166H330"
              stroke="#f7e1aa"
              strokeWidth="5"
              strokeDasharray="8 7"
            />
            <path
              d="M14 202Q189 187 392 202"
              stroke="#f7efdb"
              strokeWidth="8"
              fill="none"
            />
          </g>
        )}
        <g fill="#fffdf4" opacity=".8">
          {Array.from({ length: 13 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 71 + 23) % 400}
              cy={(i * 29 + 11) % 180}
              r={i % 3 === 0 ? 2 : 1.2}
            />
          ))}
        </g>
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
            <Mail size={19} /> A little keepsake from every stop
          </p>
          <h1 id="passport-title">
            Oh, the places <em>we’ll go.</em>
          </h1>
          <p>
            Follow Santa around the world, peek inside each postcard, and fill
            your Christmas passport.
          </p>
        </div>
      </div>
      <div className="exp-passport-summary">
        <div className="exp-passport-book" aria-hidden="true">
          <span>SleighSignal</span>
          <BookOpen size={36} strokeWidth={1.5} />
          <strong>
            My Christmas
            <br />
            passport
          </strong>
          <span>{SEASON}</span>
          <div className="exp-book-star">✳</div>
        </div>
        <div className="exp-passport-summary-copy">
          <p className="exp-eyebrow">A whole world of Christmas</p>
          <h2>
            Little places.
            <br />
            <em>Lovely memories.</em>
          </h2>
          <p>
            Open a postcard to read a little story. Once Santa has visited, you
            can press its stamp into your passport.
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
        <div className="exp-scrapbook-stamps" aria-hidden="true">
          <span>
            <Trees size={29} />
            North Pole
          </span>
          <span>
            <Heart size={26} />
            With love
          </span>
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
              <span className="exp-postcard-mark" aria-hidden="true">
                <Mail size={25} />
                <i />
                <i />
                <i />
              </span>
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
              <p>Greetings from {city.region}</p>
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
