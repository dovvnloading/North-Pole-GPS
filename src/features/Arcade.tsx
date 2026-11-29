import { useEffect, useId, useRef, useState } from "react";
import {
  Check,
  Gift,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Snowflake,
  Star,
} from "lucide-react";
import {
  completeDelivery,
  createRound,
  DESTINATION_NAMES,
  sortGift,
  toggleRoundPause,
  type Destination,
  type GiftRound,
} from "../core/gift-sort";
import "./arcade-play.css";

const destinations = [
  { id: "aurora" as const, icon: Snowflake, key: "1" },
  { id: "midnight" as const, icon: Moon, key: "2" },
  { id: "starlight" as const, icon: Star, key: "3" },
];
let memoryBest = 0;
let bestStorageAvailable = true;
function readBest() {
  try {
    const score = Number(
      localStorage.getItem("sleighsignal:gift-sort:best:v1"),
    );
    return Math.max(
      memoryBest,
      Number.isInteger(score) && score >= 0 && score <= 1200 ? score : 0,
    );
  } catch {
    bestStorageAvailable = false;
    return memoryBest;
  }
}

function Present({ destination }: { destination: Destination }) {
  const uid = useId().replaceAll(":", "");
  return (
    <svg
      className={`gift-parcel-art gift-parcel-art-${destination}`}
      viewBox="0 0 350 310"
      role="img"
      aria-label={`A gift with a ${DESTINATION_NAMES[destination].toLowerCase()} symbol`}
    >
      <defs>
        <radialGradient id={`${uid}-halo`}>
          <stop stopColor="currentColor" stopOpacity=".15" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="175" cy="156" r="145" fill={`url(#${uid}-halo)`} />
      <ellipse cx="176" cy="260" rx="79" ry="19" fill="#9c7650" opacity=".14" />
      <g className="gift-parcel-box">
        <path d="M88 122 176 161 264 122 176 83Z" fill="currentColor" />
        <path d="M88 122V222L176 261V161Z" fill="currentColor" opacity=".8" />
        <path d="M176 161V261L264 222V122Z" fill="currentColor" opacity=".55" />
        <path d="M78 110 176 154 274 110 176 67Z" fill="currentColor" />
        <path d="M78 110V135L176 179V154Z" fill="currentColor" opacity=".9" />
        <path d="M176 154V179L274 135V110Z" fill="currentColor" opacity=".68" />
        <path d="M120 91 217 135 236 127 139 83Z" fill="#f3e5c3" />
        <path d="M117 127 213 83 234 92 139 137Z" fill="#f4ead3" />
        <path
          d="M117 127V148L139 158V137ZM128 157V240L149 249V167Z"
          fill="#ead7b5"
        />
        <path
          d="M217 135V160L236 151V127ZM211 166V245L231 236V157Z"
          fill="#bfaa84"
        />
        <path
          d="M176 111C107 110 114 44 150 66 171 78 177 110 177 110M176 111C247 103 234 42 204 66 185 80 176 111 176 111"
          fill="none"
          stroke="#f3e2bd"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path d="M168 106 176 97 189 104 181 115Z" fill="#efdfbd" />
        <path d="M202 158 251 139 251 187 202 207Z" fill="#fff7df" />
        <path
          d="M207 159 247 144 247 185 207 201Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          opacity=".5"
        />
        {destination === "aurora" ? (
          <g stroke="#315a46" strokeWidth="2" fill="none">
            <path d="M227 154V190M215 164 239 179M215 184 239 159M221 159 227 161 233 155M221 185 227 183 233 185" />
          </g>
        ) : destination === "midnight" ? (
          <path
            d="M232 154C215 158 211 180 227 185 234 186 240 181 242 175 226 183 221 166 232 154Z"
            fill="#526172"
          />
        ) : (
          <path
            d="M228 153 232 164 244 162 235 174 237 185 227 180 217 188 219 174 211 168 223 165Z"
            fill="#a36c2d"
          />
        )}
      </g>
      <g stroke="currentColor" fill="none" opacity=".5">
        <path d="M61 91V103M55 97H67M287 181V193M281 187H293M272 56V66M267 61H277" />
        <circle cx="72" cy="203" r="3" />
        <circle cx="293" cy="118" r="2" />
      </g>
    </svg>
  );
}

export default function Arcade() {
  const [round, setRound] = useState<GiftRound>(() => createRound());
  const [best, setBest] = useState(readBest);
  const [storageAvailable, setStorageAvailable] = useState(
    () => bestStorageAvailable,
  );
  const gameRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const instructionsId = useId();
  const displayedIndex =
    round.status === "delivering" ? round.index - 1 : round.index;
  const gift =
    round.sequence[Math.min(displayedIndex, round.sequence.length - 1)];
  const GiftIcon = destinations.find(
    (destination) => destination.id === gift,
  )!.icon;
  const isActive = round.status === "playing" || round.status === "delivering";

  useEffect(() => {
    if (round.status !== "delivering") return;
    const reduced =
      document.documentElement.dataset.motion === "reduced" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(
      () => setRound(completeDelivery),
      reduced ? 200 : 550,
    );
    return () => window.clearTimeout(timer);
  }, [round.status, round.index]);

  useEffect(() => {
    if (round.status !== "finished") return;
    resultRef.current?.focus({ preventScroll: true });
    if (round.score <= best) return;
    setBest(round.score);
    memoryBest = round.score;
    try {
      localStorage.setItem(
        "sleighsignal:gift-sort:best:v1",
        String(round.score),
      );
      bestStorageAvailable = true;
      setStorageAvailable(true);
    } catch {
      bestStorageAvailable = false;
      setStorageAvailable(false);
    }
  }, [round.status, round.score, best]);

  const start = () => {
    setRound(createRound(true));
    gameRef.current?.focus({ preventScroll: true });
  };
  const sort = (answer: Destination) =>
    setRound((previous) => sortGift(previous, answer));
  const pause = () => {
    setRound(toggleRoundPause);
    gameRef.current?.focus({ preventScroll: true });
  };
  const announcement =
    round.status === "playing"
      ? `${round.feedback} Gift ${round.index + 1} of 12 has a ${DESTINATION_NAMES[gift].toLowerCase()} symbol.`
      : round.status === "finished"
        ? `All 12 gifts packed. ${round.score} points.`
        : round.status === "paused"
          ? "Game paused."
          : round.feedback;

  return (
    <section className="gift-workshop" aria-labelledby="arcade-title">
      <header className="gift-page-heading">
        <div>
          <h1 id="arcade-title">Gift Sort</h1>
          <p id={instructionsId}>Match the symbols.</p>
        </div>
        {round.status === "ready" && (
          <button className="gift-action" onClick={start}>
            <Play size={18} fill="currentColor" /> Start game
          </button>
        )}
      </header>
      <div
        className={`gift-game gift-game-${round.status}`}
        ref={gameRef}
        tabIndex={0}
        role="group"
        aria-label="Gift Sort game"
        aria-describedby={instructionsId}
        onKeyDown={(event) => {
          if (
            event.repeat ||
            event.ctrlKey ||
            event.metaKey ||
            event.altKey ||
            (event.target instanceof HTMLElement &&
              event.target.closest(
                "input, textarea, select, [contenteditable=true]",
              ))
          )
            return;
          const chosen = destinations.find(
            (destination) => destination.key === event.key,
          );
          if (chosen && round.status === "playing") {
            event.preventDefault();
            event.stopPropagation();
            sort(chosen.id);
          }
        }}
      >
        <div className="gift-toolbar">
          <span className="gift-count">
            <Gift size={20} />
            <strong>{round.index} / 12</strong> packed
          </span>
          <span className="gift-score">
            Score <strong>{round.score.toLocaleString()}</strong>
          </span>
          <span className="gift-best">Best {best.toLocaleString()}</span>
          {(isActive || round.status === "paused") && (
            <button
              className="gift-pause"
              onClick={pause}
              aria-label={
                round.status === "paused"
                  ? "Resume Gift Sort"
                  : "Pause Gift Sort"
              }
            >
              {round.status === "paused" ? (
                <Play size={17} />
              ) : (
                <Pause size={17} />
              )}
              {round.status === "paused" ? "Resume" : "Pause"}
            </button>
          )}
        </div>
        <div
          className="gift-progress"
          role="progressbar"
          aria-label="Gifts packed"
          aria-valuemin={0}
          aria-valuemax={12}
          aria-valuenow={round.index}
        >
          {round.sequence.map((_, index) => (
            <span
              key={index}
              className={index < round.index ? "is-packed" : ""}
              aria-hidden="true"
            />
          ))}
        </div>
        <div className="gift-stage">
          {round.status === "finished" ? (
            <div className="gift-result">
              <span className="gift-result-icon" aria-hidden="true">
                <Check size={36} />
              </span>
              <h2 ref={resultRef} tabIndex={-1}>
                All 12 gifts packed!
              </h2>
              <p>{round.score.toLocaleString()} points</p>
              <button className="gift-action" onClick={start}>
                <RotateCcw size={18} /> Play again
              </button>
            </div>
          ) : (
            <>
              <div
                className="gift-parcel"
                key={`${round.index}-${round.status === "delivering" ? "sent" : "waiting"}`}
              >
                <Present destination={gift} />
              </div>
              <div className="gift-symbol">
                <GiftIcon size={40} strokeWidth={2} aria-hidden="true" />
                <strong>{DESTINATION_NAMES[gift]}</strong>
              </div>
              {round.status === "paused" && (
                <div className="gift-pause-overlay">
                  <Pause size={30} aria-hidden="true" />
                  <h2>Game paused</h2>
                  <button className="gift-action" onClick={pause}>
                    <Play size={18} /> Resume
                  </button>
                </div>
              )}
            </>
          )}
        </div>
        {round.status !== "finished" && (
          <div className="gift-bags" aria-label="Delivery bags">
            {destinations.map((destination) => {
              const Icon = destination.icon;
              return (
                <button
                  key={destination.id}
                  className={`gift-bag gift-bag-${destination.id}`}
                  onClick={() => sort(destination.id)}
                  disabled={round.status !== "playing"}
                  aria-label={`Pack gift in ${DESTINATION_NAMES[destination.id]} bag, keyboard ${destination.key}`}
                >
                  <Icon size={34} strokeWidth={2} aria-hidden="true" />
                  <strong>{DESTINATION_NAMES[destination.id]}</strong>
                  <kbd aria-hidden="true">{destination.key}</kbd>
                </button>
              );
            })}
          </div>
        )}
        <div
          className={`gift-feedback${round.lastCorrect === true ? " is-correct" : round.lastCorrect === false ? " is-retry" : ""}`}
        >
          {round.lastCorrect !== null &&
            round.status !== "paused" &&
            (round.lastCorrect ? (
              <Check size={19} aria-hidden="true" />
            ) : (
              <Gift size={19} aria-hidden="true" />
            ))}
          <span aria-hidden="true">
            {round.status === "paused" ? "" : round.feedback}
          </span>
          <span
            className="sr-only"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {announcement}
          </span>
        </div>
      </div>
      {!storageAvailable && (
        <p className="gift-storage-note" role="status">
          Your best score is available for this visit. This browser couldn’t
          save it.
        </p>
      )}
    </section>
  );
}
