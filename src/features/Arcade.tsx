import { useEffect, useId, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Gift,
  Keyboard,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Snowflake,
  Sparkles,
  Star,
  Trophy,
} from "lucide-react";
import "./experiences.css";

type Destination = "aurora" | "midnight" | "starlight";
type Round = {
  status: "ready" | "playing" | "paused" | "finished";
  index: number;
  score: number;
  streak: number;
  bestStreak: number;
  feedback: string;
  lastCorrect: boolean | null;
  sequence: Destination[];
};
const destinations = [
  {
    id: "aurora" as const,
    name: "Aurora",
    sub: "NORTHERN LIGHTS EXPRESS",
    icon: Snowflake,
    key: "1",
  },
  {
    id: "midnight" as const,
    name: "Midnight",
    sub: "THE MOONLIT MAIL ROUTE",
    icon: Moon,
    key: "2",
  },
  {
    id: "starlight" as const,
    name: "Starlight",
    sub: "SPECIAL DELIVERY, WITH SPARKLE",
    icon: Star,
    key: "3",
  },
];
const starter: Destination[] = [
  "aurora",
  "starlight",
  "midnight",
  "aurora",
  "midnight",
  "starlight",
  "starlight",
  "aurora",
  "midnight",
  "starlight",
  "aurora",
  "midnight",
];
function initialRound(): Round {
  return {
    status: "ready",
    index: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    feedback: "A little attention makes a big difference.",
    lastCorrect: null,
    sequence: [...starter],
  };
}

let memoryBest = 0;
let bestStorageAvailable = true;
function readBest() {
  try {
    const n = Number(localStorage.getItem("sleighsignal:gift-sort:best:v1"));
    return Math.max(
      memoryBest,
      Number.isInteger(n) && n >= 0 && n <= 1200 ? n : 0,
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
      className={`exp-present exp-present-${destination}`}
      viewBox="0 0 350 310"
      role="img"
      aria-label={`A parcel addressed to the ${destination} route`}
    >
      <defs>
        <radialGradient id={`${uid}-halo`}>
          <stop stopColor="currentColor" stopOpacity=".15" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="175" cy="156" r="145" fill={`url(#${uid}-halo)`} />
      <ellipse cx="176" cy="260" rx="79" ry="19" fill="#000" opacity=".2" />
      <g className="exp-present-box">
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
        <path d="M202 158 251 139 251 187 202 207Z" fill="#122532" />
        <path
          d="M207 159 247 144 247 185 207 201Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          opacity=".5"
        />
        {destination === "aurora" ? (
          <g stroke="#a4ecd8" strokeWidth="2" fill="none">
            <path d="M227 154V190M215 164 239 179M215 184 239 159M221 159 227 161 233 155M221 185 227 183 233 185" />
          </g>
        ) : destination === "midnight" ? (
          <path
            d="M232 154C215 158 211 180 227 185 234 186 240 181 242 175 226 183 221 166 232 154Z"
            fill="#bdc0ed"
          />
        ) : (
          <path
            d="M228 153 232 164 244 162 235 174 237 185 227 180 217 188 219 174 211 168 223 165Z"
            fill="#edd199"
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
  const [round, setRound] = useState<Round>(initialRound);
  const [best, setBest] = useState(readBest);
  const [storageAvailable, setStorageAvailable] = useState(
    () => bestStorageAvailable,
  );
  const gameRef = useRef<HTMLDivElement>(null);
  const instructionsId = useId();
  const gift = round.sequence[Math.min(round.index, 11)];
  const destination = destinations.find((d) => d.id === gift)!;
  const GiftIcon = destination.icon;
  useEffect(() => {
    if (round.status === "finished" && round.score > best) {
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
    }
  }, [round.status, round.score, best]);
  const start = () => {
    // A new order, with exactly four parcels for each route. This playful randomness
    // is local to the game and never touches the deterministic mission clock.
    const sequence = [...starter];
    for (let i = sequence.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [sequence[i], sequence[j]] = [sequence[j], sequence[i]];
    }
    setRound({ ...initialRound(), status: "playing", sequence });
    gameRef.current?.focus();
  };
  const sort = (answer: Destination) =>
    setRound((previous) => {
      if (previous.status !== "playing") return previous;
      const correct = previous.sequence[previous.index] === answer;
      const streak = correct ? previous.streak + 1 : 0;
      const index = previous.index + 1;
      return {
        ...previous,
        index,
        status: index === 12 ? "finished" : "playing",
        score: previous.score + (correct ? 100 : 0),
        streak,
        bestStreak: Math.max(previous.bestStreak, streak),
        lastCorrect: correct,
        feedback: correct
          ? streak >= 3
            ? `${streak} in a row. You’ve found your rhythm!`
            : "Right route. A little magic, delivered."
          : "That one took the scenic route. A fresh parcel is waiting.",
      };
    });
  const pause = () => {
    setRound((previous) => ({
      ...previous,
      status:
        previous.status === "paused"
          ? "playing"
          : previous.status === "playing"
            ? "paused"
            : previous.status,
    }));
    gameRef.current?.focus({ preventScroll: true });
  };
  const announcement =
    round.status === "playing"
      ? `${round.feedback} Parcel ${round.index + 1} of 12 is headed for ${destination.name}.`
      : round.status === "finished"
        ? `Shift complete. ${round.score / 100} of 12 parcels delivered correctly. Your score is ${round.score} points.`
        : round.status === "paused"
          ? "Your shift is paused. Resume when you are ready."
          : round.feedback;
  return (
    <section className="exp-page exp-arcade" aria-labelledby="arcade-title">
      <div className="exp-page-heading">
        <div>
          <p className="exp-eyebrow">
            <Sparkles size={13} /> A LITTLE BREAK AT THE NORTH POLE
          </p>
          <h1 id="arcade-title">
            Small gifts. <em>Big joy.</em>
          </h1>
          <p>
            The workshop could use a helping hand. Shall we make some magic?
          </p>
        </div>
        <div className="exp-heading-badge">
          <Gift size={20} />
          <span>
            ELF ARCADE<small>No rush. Just a little fun.</small>
          </span>
        </div>
      </div>
      <div className="exp-arcade-layout">
        <div
          className="exp-game"
          ref={gameRef}
          tabIndex={-1}
          aria-label="Gift Sort game"
          aria-describedby={instructionsId}
          onKeyDown={(event) => {
            if (
              event.repeat ||
              event.ctrlKey ||
              event.metaKey ||
              event.altKey ||
              event.target instanceof HTMLInputElement ||
              event.target instanceof HTMLTextAreaElement ||
              event.target instanceof HTMLSelectElement
            )
              return;
            const chosen = destinations.find((d) => d.key === event.key);
            if (chosen && round.status === "playing") {
              event.preventDefault();
              event.stopPropagation();
              sort(chosen.id);
            }
          }}
        >
          <div className="exp-game-header">
            <div>
              <span className="exp-dot" />
              <strong>GIFT SORT</strong>
              <span className="exp-game-edition">WORKSHOP EDITION</span>
            </div>
            <div className="exp-game-header-actions">
              <span>
                {round.status === "ready"
                  ? "READY WHEN YOU ARE"
                  : round.status === "finished"
                    ? "SHIFT COMPLETE"
                    : round.status === "paused"
                      ? "ON A COCOA BREAK"
                      : `PARCEL ${round.index + 1} OF 12`}
              </span>
              {(round.status === "playing" || round.status === "paused") && (
                <button
                  className="exp-icon-button"
                  onClick={pause}
                  aria-label={
                    round.status === "paused"
                      ? "Resume Gift Sort"
                      : "Pause Gift Sort"
                  }
                >
                  {round.status === "paused" ? (
                    <Play size={16} />
                  ) : (
                    <Pause size={16} />
                  )}
                </button>
              )}
            </div>
          </div>
          <div
            className="exp-game-progress"
            aria-label={`${round.index} of 12 parcels sorted`}
          >
            <span style={{ width: `${(round.index / 12) * 100}%` }} />
          </div>
          <div
            className={`exp-game-stage ${round.status === "paused" ? "is-paused" : ""}`}
          >
            {round.status === "finished" ? (
              <div className="exp-game-complete">
                <div className="exp-trophy">
                  <Trophy size={48} strokeWidth={1.2} />
                  <Sparkles size={18} />
                </div>
                <p className="exp-eyebrow">THAT’S A WRAP</p>
                <h2>
                  {round.score === 1200
                    ? "A perfect little shift."
                    : "A little joy, delivered."}
                </h2>
                <p>
                  {round.score === 1200
                    ? "Every parcel found its way. The workshop sends its thanks."
                    : `${round.score / 100} of 12 parcels found their route. Thank you for lending a hand.`}
                </p>
                <div className="exp-result-score">
                  <strong>{round.score.toLocaleString()}</strong>
                  <span>POINTS OF HOLIDAY CHEER</span>
                </div>
                <button className="exp-primary-button" onClick={start}>
                  <RotateCcw size={16} /> Play another round
                </button>
                <span className="exp-game-no-rush">
                  The next shift can always wait.
                </span>
              </div>
            ) : (
              <>
                <div className="exp-stage-grid" aria-hidden="true" />
                <div className="exp-game-present-wrap" key={round.index}>
                  <Present destination={gift} />
                </div>
                {round.status === "ready" ? (
                  <div className="exp-game-intro">
                    <p className="exp-eyebrow">
                      TWELVE PARCELS. THREE HAPPY DESTINATIONS.
                    </p>
                    <h2>
                      A good day to <em>give.</em>
                    </h2>
                    <p>
                      Match the symbol on each parcel to its delivery route.
                    </p>
                    <button className="exp-primary-button" onClick={start}>
                      Start your little shift <ArrowRight size={17} />
                    </button>
                  </div>
                ) : (
                  <div className="exp-parcel-label">
                    <span>THIS PARCEL IS HEADED FOR</span>
                    <strong>
                      <GiftIcon size={19} />
                      {destination.name}
                    </strong>
                  </div>
                )}
                {round.status === "paused" && (
                  <div className="exp-pause-overlay">
                    <Moon size={34} strokeWidth={1.3} />
                    <h2>A moment for cocoa.</h2>
                    <p>Your parcels will be right here.</p>
                    <button className="exp-primary-button" onClick={pause}>
                      <Play size={16} /> Back to the workshop
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
          <div className="exp-game-bins">
            {destinations.map((d) => {
              const Icon = d.icon;
              return (
                <button
                  key={d.id}
                  className={`exp-bin exp-bin-${d.id}`}
                  onClick={() => sort(d.id)}
                  disabled={round.status !== "playing"}
                  aria-label={`Send parcel to ${d.name}, keyboard ${d.key}`}
                >
                  <div className="exp-bin-icon">
                    <Icon size={24} strokeWidth={1.4} />
                  </div>
                  <span>
                    <strong>{d.name}</strong>
                    <small>{d.sub}</small>
                  </span>
                  <kbd>{d.key}</kbd>
                </button>
              );
            })}
          </div>
          <div
            className={`exp-game-feedback ${round.lastCorrect === true ? "is-correct" : ""}`}
          >
            <span aria-hidden="true">
              {round.lastCorrect === true ? (
                <Check size={15} />
              ) : (
                <Gift size={15} />
              )}
            </span>
            <span aria-hidden="true">{round.feedback}</span>
            <span
              className="exp-sr-only"
              role="status"
              aria-live="polite"
              aria-atomic="true"
            >
              {announcement}
            </span>
          </div>
        </div>
        <aside className="exp-arcade-sidebar">
          <div className="exp-shift-card">
            <p className="exp-eyebrow">YOUR WORKSHOP SHIFT</p>
            <div className="exp-score-main">
              <strong>{round.score.toLocaleString()}</strong>
              <span>HOLIDAY CHEER</span>
            </div>
            <div className="exp-score-row">
              <span>
                <Sparkles size={15} /> Best streak
              </span>
              <strong>
                {round.bestStreak} <small>in a row</small>
              </strong>
            </div>
            <div className="exp-score-row">
              <span>
                <Trophy size={15} /> Personal best
              </span>
              <strong>{best.toLocaleString()}</strong>
            </div>
            <div className="exp-score-row">
              <span>
                <Gift size={15} /> Parcels sorted
              </span>
              <strong>
                {round.index} <small>/ 12</small>
              </strong>
            </div>
            <p className="exp-score-footnote">
              {storageAvailable
                ? "Your best score stays on this device."
                : "Your best score will last for this visit."}
            </p>
          </div>
          <div className="exp-game-howto" id={instructionsId}>
            <div>
              <Keyboard size={18} />
              <span>SMALL INSTRUCTIONS. BIG FUN.</span>
            </div>
            <ol>
              <li>
                <span>01</span>
                <p>
                  Read the label.
                  <small>Each parcel has a symbol and a destination.</small>
                </p>
              </li>
              <li>
                <span>02</span>
                <p>
                  Choose its route.
                  <small>
                    Tap a destination, or press 1, 2, or 3 while the game has
                    focus.
                  </small>
                </p>
              </li>
              <li>
                <span>03</span>
                <p>
                  Enjoy the giving.
                  <small>
                    Earn 100 points for each correct delivery. There is no
                    timer.
                  </small>
                </p>
              </li>
            </ol>
          </div>
          <div className="exp-cocoa-note">
            <div className="exp-cocoa-icon" aria-hidden="true">
              ☕
            </div>
            <p>
              Every elf needs a break.
              <br />
              <span>Pause whenever you like.</span>
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
