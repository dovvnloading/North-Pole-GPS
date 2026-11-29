import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Compass,
  Gamepad2,
  Globe2,
  Headphones,
  Heart,
  Info,
  Link,
  Map,
  Search,
  Settings2,
  Share2,
  ShieldCheck,
  Sparkles,
  Trees,
  Volume2,
  VolumeX,
  WifiOff,
} from "lucide-react";
import Tracker from "./components/Tracker";
import SearchDialog from "./components/SearchDialog";
import Modal from "./components/Modal";
import { useMissionClock, useStoredSetting } from "./components/useMission";
import { useAmbient } from "./components/useAmbient";
import {
  CITIES,
  LAUNCH_TIME,
  RETURN_TIME,
  SEASON,
  WAYPOINTS,
  type City,
} from "./core/mission";

const Village = lazy(() => import("./features/Village"));
const Passport = lazy(() => import("./features/Passport"));
const Arcade = lazy(() => import("./features/Arcade"));
type View = "track" | "village" | "passport" | "arcade";
const navigation = [
  {
    id: "track" as const,
    label: "Mission control",
    mobile: "Track",
    icon: Compass,
  },
  {
    id: "village" as const,
    label: "The North Pole",
    mobile: "Village",
    icon: Trees,
  },
  {
    id: "passport" as const,
    label: "My passport",
    mobile: "Passport",
    icon: BookOpen,
  },
  {
    id: "arcade" as const,
    label: "Elf arcade",
    mobile: "Arcade",
    icon: Gamepad2,
  },
];
const SOURCE = "https://github.com/dovvnloading/North-Pole-GPS";
const boolean = (value: unknown): value is boolean =>
  typeof value === "boolean";
const graphicsValue = (value: unknown): value is "3d" | "2d" =>
  value === "3d" || value === "2d";
const unitsValue = (value: unknown): value is "km" | "mi" =>
  value === "km" || value === "mi";
const systemMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function readLocation() {
  const [path, search = ""] = window.location.hash
    .replace(/^#\/?/, "")
    .split("?");
  const view = navigation.find((item) => item.id === path)?.id ?? "track";
  const params = new URLSearchParams(search);
  const city = CITIES.find((item) => item.id === params.get("city")) ?? null;
  const rawTime = params.get("t");
  const number =
    rawTime === null || !/^\d{13}$/.test(rawTime) ? NaN : Number(rawTime);
  const rehearsalTime =
    params.get("mode") === "rehearsal" &&
    Number.isSafeInteger(number) &&
    number >= LAUNCH_TIME &&
    number <= RETURN_TIME
      ? number
      : null;
  return { view, city, rehearsalTime };
}

function BrandMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="brand-mark">
      <circle
        cx="24"
        cy="24"
        r="19"
        fill="none"
        stroke="currentColor"
        strokeOpacity=".3"
        strokeWidth=".8"
      />
      <path
        d="M24 1V8M24 40V47M1 24H8M40 24H47"
        stroke="currentColor"
        strokeOpacity=".5"
      />
      <path d="m35 9-7 21-15 9 7-21Z" fill="currentColor" />
      <path d="m35 9-11 15 4 6Z" fill="#153b3d" />
      <path d="m13 39 11-15-4-6Z" fill="currentColor" fillOpacity=".35" />
      <circle cx="24" cy="24" r="2" fill="#0b1822" />
    </svg>
  );
}

export default function App() {
  const clock = useMissionClock();
  const clockRef = useRef(clock);
  clockRef.current = clock;
  const [view, setView] = useState<View>(() => readLocation().view);
  const [selectedCity, setSelectedCity] = useState<City | null>(
    () => readLocation().city,
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [tv, setTv] = useState(false);
  const [toast, setToast] = useState("");
  const [shareLink, setShareLink] = useState("");
  const [offline, setOffline] = useState(!navigator.onLine);
  const [graphics, setGraphics] = useStoredSetting<"3d" | "2d">(
    "graphics",
    "3d",
    graphicsValue,
  );
  const [reducedMotion, setReducedMotion] = useStoredSetting(
    "reducedMotion",
    systemMotion(),
    boolean,
  );
  const [units, setUnits] = useStoredSetting<"km" | "mi">(
    "units",
    "km",
    unitsValue,
  );
  const sound = useAmbient();
  const visitedCityIds = useMemo(
    () =>
      WAYPOINTS.filter((city) => city.departure <= clock.epoch).map(
        (city) => city.id,
      ),
    [clock.epoch],
  );

  useEffect(() => {
    const apply = (focus: boolean) => {
      const route = readLocation();
      setView(route.view);
      setTv(false);
      if (route.city) setSelectedCity(route.city);
      if (route.rehearsalTime !== null)
        clockRef.current.startRehearsal(route.rehearsalTime);
      if (focus)
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: 0, behavior: "instant" });
          document
            .getElementById("main-content")
            ?.focus({ preventScroll: true });
        });
    };
    const changed = () => apply(true);
    apply(false);
    window.addEventListener("hashchange", changed);
    return () => window.removeEventListener("hashchange", changed);
  }, []);
  useEffect(() => {
    document.title = `${navigation.find((item) => item.id === view)?.label} · SleighSignal`;
  }, [view]);
  useEffect(() => {
    document.documentElement.dataset.motion = reducedMotion
      ? "reduced"
      : "full";
  }, [reducedMotion]);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const typing = target.closest(
        'input, textarea, select, [contenteditable="true"], dialog',
      );
      if (
        event.key === "/" &&
        !typing &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === "Escape" && !document.querySelector("dialog[open]"))
        setTv(false);
    };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const navigate = (next: View) => {
    setTv(false);
    setView(next);
    if (window.location.hash !== `#/${next}`) window.location.hash = `/${next}`;
    window.scrollTo({ top: 0, behavior: reducedMotion ? "instant" : "smooth" });
  };
  const selectCity = (city: City) => {
    setSelectedCity(city);
    setSearchOpen(false);
    navigate("track");
  };
  const rehearse = () => {
    clock.startRehearsal();
    navigate("track");
  };
  const resetPreferences = () => {
    setGraphics("3d");
    setReducedMotion(systemMotion());
    setUnits("km");
    if (sound.enabled) void sound.toggle();
    setToast("Display preferences reset. Your passport stamps are safe.");
  };
  const share = async () => {
    const url = new URL(window.location.pathname, window.location.origin);
    const params = new URLSearchParams();
    if (selectedCity) params.set("city", selectedCity.id);
    if (clock.mode === "rehearsal") {
      params.set("mode", "rehearsal");
      params.set("t", String(Math.round(clock.epoch)));
    }
    url.hash = `/track${params.size ? `?${params}` : ""}`;
    try {
      await navigator.clipboard.writeText(url.href);
      setToast("A little magic, copied. Your journey link is ready to share.");
    } catch {
      setShareLink(url.href);
    }
  };

  return (
    <div className={`app-shell${tv ? " is-tv" : ""}`}>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        Skip to the experience
      </a>
      {!tv && (
        <header className="site-header">
          <a
            className="brand"
            href="#/track"
            aria-label="SleighSignal mission control"
          >
            <BrandMark />
            <span>
              <strong>
                SLEIGH<span className="brand-light">SIGNAL</span>
              </strong>
              <small>FOLLOW THE WONDER</small>
            </span>
          </a>
          <nav className="main-nav" aria-label="Main navigation">
            {navigation.map((item) => (
              <a
                key={item.id}
                href={`#/${item.id}`}
                className={view === item.id ? "active" : ""}
                aria-current={view === item.id ? "page" : undefined}
              >
                <item.icon size={16} />
                {item.label}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <button
              className="icon-button header-search"
              onClick={() => setSearchOpen(true)}
              aria-label="Search destinations"
              title="Find a city (/)"
            >
              <Search size={19} />
              <kbd>/</kbd>
            </button>
            <button
              className="icon-button"
              onClick={() => void sound.toggle()}
              aria-label={
                sound.enabled ? "Mute ambient sound" : "Enable ambient sound"
              }
              title={sound.enabled ? "Sound on" : "Sound off"}
              aria-pressed={sound.enabled}
            >
              {sound.enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button
              className="icon-button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open settings"
              title="Settings"
              aria-haspopup="dialog"
            >
              <Settings2 size={18} />
            </button>
            <span className="header-divider" />
            <button
              className="share-button"
              aria-label="Share the magic"
              onClick={() => void share()}
            >
              <Share2 size={14} />
              <span>Share the magic</span>
            </button>
          </div>
        </header>
      )}
      {offline && (
        <div className="offline-banner" role="status">
          <WifiOff size={15} />
          You’re offline. This loaded journey still works using your device
          clock.
        </div>
      )}
      <main className="main-content" id="main-content" tabIndex={-1}>
        <Suspense
          fallback={
            <div className="view-loading" role="status">
              <Sparkles size={26} />
              <span>A little wonder is on its way…</span>
            </div>
          }
        >
          {view === "track" && (
            <Tracker
              clock={clock}
              selectedCity={selectedCity}
              onSelectCity={setSelectedCity}
              onSearch={() => setSearchOpen(true)}
              reducedMotion={reducedMotion}
              graphics={graphics}
              onGraphicsChange={setGraphics}
              onVillage={() => navigate("village")}
              onPassport={() => navigate("passport")}
              onTv={() => setTv((value) => !value)}
              tv={tv}
              units={units}
            />
          )}
          {view === "village" && (
            <Village
              onOpenArcade={() => navigate("arcade")}
              onRehearsal={rehearse}
            />
          )}
          {view === "passport" && (
            <Passport
              cities={CITIES}
              visitedCityIds={visitedCityIds}
              onSelectCity={selectCity}
              epoch={clock.epoch}
              mode={clock.mode}
            />
          )}
          {view === "arcade" && <Arcade />}
        </Suspense>
      </main>
      {!tv && (
        <>
          <footer className="site-footer">
            <span className="footer-brand">
              <Compass size={14} />
              SLEIGHSIGNAL<span>·</span>A little wonder. A whole world.
            </span>
            <div>
              <span className="simulation-label">
                <span className="status-dot" />
                An imagined Christmas journey
              </span>
              <button onClick={() => setAboutOpen(true)}>
                About the magic <Info size={13} />
              </button>
              <a href={SOURCE} target="_blank" rel="noreferrer">
                Open source <ArrowUpRight size={13} />
              </a>
            </div>
          </footer>
          <nav className="mobile-nav" aria-label="Mobile navigation">
            {navigation.map((item) => (
              <a
                key={item.id}
                href={`#/${item.id}`}
                className={view === item.id ? "active" : ""}
                aria-current={view === item.id ? "page" : undefined}
              >
                <item.icon size={20} />
                <span>{item.mobile}</span>
              </a>
            ))}
          </nav>
        </>
      )}
      {searchOpen && (
        <SearchDialog
          onClose={() => setSearchOpen(false)}
          onSelect={selectCity}
          epoch={clock.epoch}
        />
      )}
      {settingsOpen && (
        <Modal
          title="Make yourself at home"
          onClose={() => setSettingsOpen(false)}
        >
          <p className="dialog-intro">
            A few small adjustments for your kind of Christmas.
          </p>
          <div className="setting-row">
            <div>
              <strong>
                <Globe2 size={18} />
                Your view of the world
              </strong>
              <p>Choose a cinematic globe or a lighter map.</p>
            </div>
            <div
              className="segmented"
              role="group"
              aria-label="Graphics quality"
            >
              <button
                aria-pressed={graphics === "3d"}
                className={graphics === "3d" ? "active" : ""}
                onClick={() => setGraphics("3d")}
              >
                3D Earth
              </button>
              <button
                aria-pressed={graphics === "2d"}
                className={graphics === "2d" ? "active" : ""}
                onClick={() => setGraphics("2d")}
              >
                2D Map
              </button>
            </div>
          </div>
          <div className="setting-row">
            <div>
              <strong>
                <Sparkles size={18} />
                Gentler motion
              </strong>
              <p>Reduce decorative animation and camera movement.</p>
            </div>
            <button
              className={`switch${reducedMotion ? " active" : ""}`}
              role="switch"
              aria-checked={reducedMotion}
              aria-label="Gentler motion"
              onClick={() => setReducedMotion((value) => !value)}
            >
              <span />
            </button>
          </div>
          <div className="setting-row">
            <div>
              <strong>
                <Map size={18} />
                Distance units
              </strong>
              <p>Every mile, or every kilometer.</p>
            </div>
            <div className="segmented" role="group" aria-label="Distance units">
              <button
                aria-pressed={units === "km"}
                className={units === "km" ? "active" : ""}
                onClick={() => setUnits("km")}
              >
                km
              </button>
              <button
                aria-pressed={units === "mi"}
                className={units === "mi" ? "active" : ""}
                onClick={() => setUnits("mi")}
              >
                mi
              </button>
            </div>
          </div>
          <div className="setting-row">
            <div>
              <strong>
                <Headphones size={18} />A little atmosphere
              </strong>
              <p>Soft original bell tones. Always your choice.</p>
            </div>
            <button
              className={`switch${sound.enabled ? " active" : ""}`}
              role="switch"
              aria-checked={sound.enabled}
              aria-label="Ambient sound"
              onClick={() => void sound.toggle()}
            >
              <span />
            </button>
          </div>
          <p className="settings-note">
            <ShieldCheck size={17} />
            Display preferences and passport stamps stay in this browser. No
            account or location permission is needed. Sound starts muted on
            every visit.
          </p>
          <button
            className="button secondary full-width"
            onClick={resetPreferences}
          >
            Reset display preferences
          </button>
        </Modal>
      )}
      {aboutOpen && (
        <Modal
          title="A little code. A lot of Christmas."
          onClose={() => setAboutOpen(false)}
        >
          <div className="about-story">
            <div className="about-emblem">
              <BrandMark />
            </div>
            <p className="about-lead">
              The world is waiting.
              <br />
              <em>Follow the wonder.</em>
            </p>
            <p>
              SleighSignal is an independent, open-source Christmas experience.
              A shared, imagined journey across {WAYPOINTS.length} places — with
              a little room for wonder along the way.
            </p>
          </div>
          <div className="setting-row">
            <div>
              <strong>
                <Compass size={18} />
                An imagined journey
              </strong>
              <p>
                The {SEASON} flight is an authored simulation. Your device clock
                determines current progress; rehearsal lets you explore at your
                own pace. Positions, gift counts and city arrival windows are
                fictional, not real GPS or household delivery estimates.
              </p>
            </div>
          </div>
          <div className="setting-row">
            <div>
              <strong>
                <ShieldCheck size={18} />A little privacy, by design
              </strong>
              <p>
                No account, location request, ads or analytics. Preferences,
                stamps and game scores are saved only in this browser when
                storage is available. Clear stamps in My passport or clear this
                site’s browser data to remove saved information. Hosting is
                provided by GitHub Pages, whose{" "}
                <a
                  href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"
                  target="_blank"
                  rel="noreferrer"
                >
                  privacy statement
                </a>{" "}
                covers its service.
              </p>
            </div>
          </div>
          <div className="setting-row">
            <div>
              <strong>
                <Heart size={18} />
                Made to be shared
              </strong>
              <p>
                Original illustrations and sound; Earth outlines from{" "}
                <a
                  href="https://www.naturalearthdata.com/about/terms-of-use/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Natural Earth
                </a>
                . Fonts and icons are credited in the repository. SleighSignal
                has no affiliation with NORAD, Google or another Santa tracker.
              </p>
            </div>
          </div>
          <a
            className="button secondary full-width"
            href={SOURCE}
            target="_blank"
            rel="noreferrer"
          >
            Explore the open-source project <ArrowUpRight size={16} />
          </a>
          <p className="dialog-footnote">
            AGPL-3.0 · Season {SEASON} · North Pole Mission Control
          </p>
        </Modal>
      )}
      {shareLink && (
        <Modal
          title="Pass a little wonder along"
          onClose={() => setShareLink("")}
        >
          <p className="dialog-intro">
            Copy this link to share your city or this moment in the rehearsal.
          </p>
          <label className="share-link-field">
            <Link size={18} />
            <input
              aria-label="Journey link to copy"
              readOnly
              value={shareLink}
              onFocus={(event) => event.target.select()}
            />
          </label>
          <p className="dialog-footnote">
            The link contains only a public city and, in rehearsal, the flight
            time. Your passport and preferences stay with you.
          </p>
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          <Check size={17} />
          {toast}
        </div>
      )}
    </div>
  );
}
