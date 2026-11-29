import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Gift,
  Globe2,
  Link,
  Settings2,
  Share2,
  Stamp,
  Trees,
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
import {
  CITIES,
  RETURN_TIME,
  SEASON,
  WAYPOINTS,
  type City,
} from "./core/mission";

const Village = lazy(() => import("./features/Village"));
const Passport = lazy(() => import("./features/Passport"));
const Arcade = lazy(() => import("./features/Arcade"));
const navigation = [
  { id: "track" as const, label: "Santa", icon: Globe2 },
  { id: "village" as const, label: "Village", icon: Trees },
  { id: "arcade" as const, label: "Gift Sort", icon: Gift },
  { id: "passport" as const, label: "Stamps", icon: Stamp },
];
const SOURCE = "https://github.com/dovvnloading/North-Pole-GPS";
const boolean = (value: unknown): value is boolean =>
  typeof value === "boolean";
const graphicsValue = (value: unknown): value is "3d" | "2d" =>
  value === "3d" || value === "2d";
const systemMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const readLocation = () => parseLocationHash(window.location.hash);

export default function App() {
  const clock = useMissionClock();
  const clockRef = useRef(clock);
  clockRef.current = clock;
  const [view, setView] = useState<AppView>(() => readLocation().view);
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

  const navigate = (next: AppView) => {
    setTv(false);
    setView(next);
    if (window.location.hash !== `#/${next}`) window.location.hash = `/${next}`;
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const selectCity = (city: City) => {
    setSelectedCity(city);
    setSearchOpen(false);
    navigate("track");
  };
  const rehearse = () => {
    setSelectedCity(null);
    clock.startRehearsal();
    navigate("track");
  };
  const practiceVisit = (city: City) => {
    const stop = WAYPOINTS.find((item) => item.id === city.id);
    if (!stop) return;
    clock.startRehearsal(Math.min(stop.departure + 1, RETURN_TIME));
    // Stay in the passport and keep its dialog open so the stamp is one click away.
  };
  const returnToToday = () => {
    clock.returnToCurrent();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}${clearRehearsalFromHash(window.location.hash)}`,
    );
  };
  const share = async () => {
    const url = new URL(window.location.pathname, window.location.origin);
    const params = new URLSearchParams();
    if (view === "track" && selectedCity) params.set("city", selectedCity.id);
    if (clock.mode === "rehearsal") {
      params.set("mode", "rehearsal");
      params.set("t", String(Math.round(clock.epoch)));
    }
    url.hash = `/${view}${params.size ? `?${params}` : ""}`;
    try {
      await navigator.clipboard.writeText(url.href);
      setToast("Link copied");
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
        Skip to content
      </a>
      {!tv && (
        <header className="site-header">
          <a className="brand" href="#/track" aria-label="SleighSignal home">
            <PaperIcon name="sleigh" size={34} />
            <strong>SleighSignal</strong>
          </a>
          <nav className="main-nav" aria-label="Main navigation">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.id}
                  href={`#/${item.id}`}
                  className={view === item.id ? "active" : ""}
                  aria-current={view === item.id ? "page" : undefined}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>
          <div className="header-actions">
            <button
              className="icon-button"
              onClick={() => void sound.toggle()}
              aria-label={sound.enabled ? "Turn sound off" : "Turn sound on"}
              title={sound.enabled ? "Sound on" : "Sound off"}
              aria-pressed={sound.enabled}
            >
              {sound.enabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </button>
            <button
              className="icon-button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open settings"
              title="Settings"
              aria-haspopup="dialog"
            >
              <Settings2 size={20} />
            </button>
          </div>
        </header>
      )}
      {offline && (
        <div className="offline-banner" role="status">
          <WifiOff size={16} /> Offline. Your loaded activities still work.
        </div>
      )}
      <main className="main-content" id="main-content" tabIndex={-1}>
        <Suspense
          fallback={
            <div className="view-loading" role="status">
              Loading…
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
              onTv={() => setTv((value) => !value)}
              tv={tv}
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
              onPracticeVisit={practiceVisit}
              epoch={clock.epoch}
              mode={clock.mode}
            />
          )}
          {view === "arcade" && <Arcade />}
        </Suspense>
      </main>
      {searchOpen && (
        <SearchDialog
          onClose={() => setSearchOpen(false)}
          onSelect={selectCity}
          epoch={clock.epoch}
        />
      )}
      {settingsOpen && (
        <Modal title="Settings" onClose={() => setSettingsOpen(false)}>
          <div className="setting-row">
            <strong>Map style</strong>
            <div className="segmented" role="group" aria-label="Map style">
              <button
                aria-pressed={graphics === "3d"}
                onClick={() => setGraphics("3d")}
              >
                Globe
              </button>
              <button
                aria-pressed={graphics === "2d"}
                onClick={() => setGraphics("2d")}
              >
                Map
              </button>
            </div>
          </div>
          <div className="setting-row">
            <strong>Reduce motion</strong>
            <button
              className={`switch${reducedMotion ? " active" : ""}`}
              role="switch"
              aria-checked={reducedMotion}
              aria-label="Reduce motion"
              onClick={() => setReducedMotion((value) => !value)}
            >
              <span />
            </button>
          </div>
          <div className="setting-row">
            <strong>Sound</strong>
            <button
              className={`switch${sound.enabled ? " active" : ""}`}
              role="switch"
              aria-checked={sound.enabled}
              aria-label="Sound"
              onClick={() => void sound.toggle()}
            >
              <span />
            </button>
          </div>
          {clock.mode === "rehearsal" && (
            <div className="setting-row">
              <strong>Practice flight</strong>
              <button
                className="button secondary compact"
                onClick={returnToToday}
              >
                Back to today
              </button>
            </div>
          )}
          <div className="settings-links">
            <button onClick={() => void share()}>
              <Share2 size={17} /> Share
            </button>
            <button
              onClick={() => {
                setSettingsOpen(false);
                setAboutOpen(true);
              }}
            >
              About <ArrowUpRight size={16} />
            </button>
            <button
              onClick={() => {
                setGraphics("3d");
                setReducedMotion(systemMotion());
                if (sound.enabled) void sound.toggle();
                setToast("Preferences reset");
              }}
            >
              Reset preferences
            </button>
          </div>
        </Modal>
      )}
      {aboutOpen && (
        <Modal title="About SleighSignal" onClose={() => setAboutOpen(false)}>
          <div className="about-copy">
            <p>
              A fictional Christmas journey for {SEASON}. Santa’s position and
              arrival times follow an authored schedule, not a GPS feed.
            </p>
            <p>
              No accounts, ads, analytics or location requests. Preferences and
              stamps stay in this browser. Hosting is provided by GitHub Pages.
            </p>
            <p>
              Original illustrations and sound, with geography from Natural
              Earth. Independent of NORAD and Google.
            </p>
          </div>
          <a
            className="button secondary full-width"
            href={SOURCE}
            target="_blank"
            rel="noreferrer"
          >
            Source & credits <ArrowUpRight size={16} />
          </a>
        </Modal>
      )}
      {shareLink && (
        <Modal title="Share" onClose={() => setShareLink("")}>
          <label className="share-link-field">
            <Link size={18} />
            <input
              data-dialog-initial-focus
              aria-label="Link to copy"
              readOnly
              value={shareLink}
              onFocus={(event) => event.target.select()}
            />
          </label>
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          <Check size={18} />
          {toast}
        </div>
      )}
    </div>
  );
}
