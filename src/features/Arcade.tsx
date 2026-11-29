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
import PaperIcon from "../components/PaperIcon";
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
    sub: "For the northern lights",
    icon: Snowflake,
    key: "1",
  },
  {
    id: "midnight" as const,
    name: "Midnight",
    sub: "For the moonlit houses",
    icon: Moon,
    key: "2",
  },
  {
    id: "starlight" as const,
    name: "Starlight",
    sub: "For the twinkly rooftops",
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
    feedback: "There’s no timer. Take your time and enjoy yourself.",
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
      <ellipse cx="176" cy="260" rx="79" ry="19" fill="#9c7650" opacity=".14" />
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
            : "Lovely! That gift is on its way."
          : "Oops, a little mix-up! Let’s try the next gift.",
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
        ? `All wrapped up. ${round.score / 100} of 12 parcels delivered correctly. Your score is ${round.score} points.`
        : round.status === "paused"
          ? "Your game is paused. Come back when you are ready."
          : round.feedback;
  return (
    <section className="exp-page exp-arcade" aria-labelledby="arcade-title">
      <div className="exp-page-heading">
        <div>
          <p className="exp-eyebrow">
            <span className="exp-chapter">04</span> A little game from the elf
            workshop
          </p>
          <h1 id="arcade-title">
            A little help. <em>A lot of Christmas.</em>
          </h1>
          <p>
            Match the parcels. Fill the sleigh. There’s a place at the wrapping
            table just for you.
          </p>
        </div>
        <div className="exp-arcade-ribbon" aria-hidden="true">
          <PaperIcon name="star" size={34} />
          <span>
            NORTH POLE
            <br />
            HELPER’S CLUB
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
              <PaperIcon name="gift" size={27} />
              <strong>Gift Sort</strong>
              <span className="exp-game-edition">THE WRAPPING TABLE</span>
            </div>
            <div className="exp-game-header-actions">
              <span>
                {round.status === "ready"
                  ? "Ready when you are"
                  : round.status === "finished"
                    ? "All wrapped up!"
                    : round.status === "paused"
                      ? "A little cocoa break"
                      : `Gift ${round.index + 1} of 12`}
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
            role="progressbar"
            aria-label="Gifts sorted"
            aria-valuemin={0}
            aria-valuemax={12}
            aria-valuenow={round.index}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <span
                key={i}
                className={i < round.index ? "is-sorted" : ""}
                aria-hidden="true"
              >
                <Gift size={15} />
              </span>
            ))}
          </div>
          <div className={"exp-game-stage exp-game-stage-" + round.status}>
            {round.status === "finished" ? (
              <div className="exp-game-complete">
                <div className="exp-trophy">
                  <Trophy size={48} strokeWidth={1.2} />
                  <Sparkles size={18} />
                </div>
                <p className="exp-eyebrow">That’s a wrap!</p>
                <h2>
                  {round.score === 1200
                    ? "You’re a Christmas star!"
                    : "Thank you, little helper!"}
                </h2>
                <p>
                  {round.score === 1200
                    ? "Twelve happy deliveries. The elves are cheering for you."
                    : `${round.score / 100} of 12 parcels found their route. Thank you for lending a hand.`}
                </p>
                <div className="exp-result-score">
                  <strong>{round.score.toLocaleString()}</strong>
                  <span>points of Christmas cheer</span>
                </div>
                <button className="exp-primary-button" onClick={start}>
                  <RotateCcw size={16} /> Play another round
                </button>
                <span className="exp-game-no-rush">
                  Come back whenever you fancy another go.
                </span>
              </div>
            ) : (
              <>
                <div className="exp-stage-grid" aria-hidden="true" />
                <div className="exp-game-present-wrap" key={round.index}>
                  {round.status === "ready" ? (
                    <img
                      className="exp-game-ready-art"
                      src={`${import.meta.env.BASE_URL}art/paper-world/gift-sort.webp`}
                      alt="A little collection of lovingly wrapped paper parcels and wooden toys."
                      width="900"
                      height="675"
                    />
                  ) : (
                    <Present destination={gift} />
                  )}
                </div>
                {round.status === "ready" ? (
                  <div className="exp-game-intro">
                    <p className="exp-eyebrow">
                      TWELVE PARCELS. THREE DESTINATIONS.
                    </p>
                    <h2>
                      Good things come
                      <br /> <em>beautifully wrapped.</em>
                    </h2>
                    <p>
                      A snowflake, a moon, or a star? Read each parcel’s tag and
                      choose the matching delivery bag. Every little delivery
                      counts.
                    </p>
                    <button className="exp-primary-button" onClick={start}>
                      Start sorting <ArrowRight size={17} />
                    </button>
                    <span className="exp-game-no-rush">
                      No timer. Just a little Christmas cheer.
                    </span>
                  </div>
                ) : (
                  <div className="exp-parcel-label">
                    <span>This gift belongs in</span>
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
            <p className="exp-eyebrow">NORTH POLE WORKSHOP</p>
            <h2 className="exp-scorecard-title">Your shift, on paper.</h2>
            <div className="exp-score-main">
              <strong>{round.score.toLocaleString()}</strong>
              <span>POINTS OF CHRISTMAS CHEER</span>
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
              <span>Here’s how to play</span>
            </div>
            <ol>
              <li>
                <span>1</span>
                <p>
                  Peek at the gift.
                  <small>Every parcel has a picture and a destination.</small>
                </p>
              </li>
              <li>
                <span>2</span>
                <p>
                  Find the matching bag.
                  <small>
                    Tap a bag, or press 1, 2, or 3 while the game has focus.
                  </small>
                </p>
              </li>
              <li>
                <span>3</span>
                <p>
                  Give yourself a little cheer.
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
              <svg viewBox="0 0 70 70">
                <path
                  d="M51 29H57Q67 29 64 41T50 50"
                  fill="none"
                  stroke="#b94535"
                  strokeWidth="6"
                />
                <path d="M14 26H53V51Q34 66 14 51Z" fill="#b94535" />
                <ellipse cx="34" cy="26" rx="19" ry="5" fill="#ecd5aa" />
                <path
                  d="M26 18C18 8 33 10 26 2M40 18C32 8 47 10 40 2"
                  stroke="#b09a76"
                  strokeWidth="2.5"
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d="m35 35 2 5 6 1-4 4 1 6-5-3-5 3 1-6-4-4 6-1Z"
                  fill="#f3d490"
                />
              </svg>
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
