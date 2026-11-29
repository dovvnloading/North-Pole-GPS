import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Compass,
  Globe2,
  Headphones,
  Heart,
  Link,
  Map,
  Settings2,
  Share2,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  WifiOff,
} from "lucide-react";
import Tracker from "./components/Tracker";
import SearchDialog from "./components/SearchDialog";
import Modal from "./components/Modal";
import PaperIcon from "./components/PaperIcon";
import {
  parseLocationHash,
  clearRehearsalFromHash,
  type AppView,
} from "./core/navigation";
import { useMissionClock, useStoredSetting } from "./components/useMission";
import { useAmbient } from "./components/useAmbient";
import { CITIES, SEASON, WAYPOINTS, type City } from "./core/mission";

const Village = lazy(() => import("./features/Village"));
const Passport = lazy(() => import("./features/Passport"));
const Arcade = lazy(() => import("./features/Arcade"));
type View = AppView;
const navigation = [
  {
    id: "track" as const,
    label: "Track Santa",
    mobile: "Track",
    icon: "sleigh" as const,
  },
  {
    id: "village" as const,
    label: "The village",
    mobile: "Village",
    icon: "village" as const,
  },
  {
    id: "passport" as const,
    label: "Passport",
    mobile: "Passport",
    icon: "passport" as const,
  },
  {
    id: "arcade" as const,
    label: "The workshop",
    mobile: "Play",
    icon: "gift" as const,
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

const readLocation = () => parseLocationHash(window.location.hash);

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <PaperIcon name="compass" size={38} />
    </span>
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
  const returnToToday = () => {
    clock.returnToCurrent();
    // A shared rehearsal must not silently resume after a reload.
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}${clearRehearsalFromHash(window.location.hash)}`,
    );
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
      setToast("Link copied! Pass the adventure along.");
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
        <div className="site-masthead">
          <div className="edition-line" aria-hidden="true">
            <span>Special delivery from the North Pole</span>
            <span className="edition-center">
              A little magic. A whole wide world.
            </span>
            <span>Christmas {SEASON}</span>
          </div>
          <header className="site-header">
            <a className="brand" href="#/track" aria-label="SleighSignal home">
              <BrandMark />
              <span>
                <strong>
                  SleighSignal<span className="brand-dot">.</span>
                </strong>
                <small>The Christmas adventure</small>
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
                  <PaperIcon name={item.icon} size={23} />
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="header-actions">
              <button
                className="sound-button"
                onClick={() => void sound.toggle()}
                aria-label={sound.enabled ? "Turn sound off" : "Turn sound on"}
                aria-pressed={sound.enabled}
              >
                {sound.enabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
                <span>{sound.enabled ? "Sound on" : "Sound off"}</span>
              </button>
              <button
                className="icon-button settings-button"
                onClick={() => setSettingsOpen(true)}
                aria-label="Open settings"
                title="Settings"
                aria-haspopup="dialog"
              >
                <Settings2 size={21} />
              </button>
            </div>
          </header>
        </div>
      )}
      {clock.mode === "rehearsal" && !tv && (
        <div className="rehearsal-banner" role="status">
          <span>
            <PaperIcon name="sleigh" size={23} />
            <strong>You’re on a practice trip</strong>
            <span> — a little preview of Christmas Eve.</span>
          </span>
          <button onClick={returnToToday}>
            Back to today <ArrowUpRight size={15} />
          </button>
        </div>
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
              clock={{ ...clock, returnToCurrent: returnToToday }}
              selectedCity={selectedCity}
              onSelectCity={setSelectedCity}
              onSearch={() => setSearchOpen(true)}
              reducedMotion={reducedMotion}
              graphics={graphics}
              onGraphicsChange={setGraphics}
              onVillage={() => navigate("village")}
              onPassport={() => navigate("passport")}
              onArcade={() => navigate("arcade")}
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
            <div className="footer-message">
              <PaperIcon name="letter" size={36} />
              <span>From the North Pole, with love.</span>
              <small>A make-believe Christmas adventure for everyone.</small>
            </div>
            <div className="footer-links">
              <button aria-label="Share the magic" onClick={() => void share()}>
                <Share2 size={17} /> Share this adventure
              </button>
              <button onClick={() => setAboutOpen(true)}>
                About SleighSignal
              </button>
              <a href={SOURCE} target="_blank" rel="noreferrer">
                Made in the open <ArrowUpRight size={15} />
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
                <PaperIcon name={item.icon} size={25} />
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
              <p>A little toy world, or an unfolding paper atlas.</p>
            </div>
            <div className="segmented" role="group" aria-label="Map style">
              <button
                aria-pressed={graphics === "3d"}
                className={graphics === "3d" ? "active" : ""}
                onClick={() => setGraphics("3d")}
              >
                Toy globe
              </button>
              <button
                aria-pressed={graphics === "2d"}
                className={graphics === "2d" ? "active" : ""}
                onClick={() => setGraphics("2d")}
              >
                Paper map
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
          title="A little Christmas, for everyone."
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
            Season {SEASON} · With love from SleighSignal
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
