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

function WorkshopShelf() {
  return (
    <svg
      className="exp-workshop-shelf"
      viewBox="0 0 800 145"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
    >
      <path
        d="M0 23Q200 78 400 26T800 30"
        fill="none"
        stroke="#567754"
        strokeWidth="3"
      />
      {[35, 95, 155, 215, 275, 335, 395, 455, 515, 575, 635, 695, 755].map(
        (x, i) => (
          <g key={x}>
            <path
              d={"M" + x + " " + (i < 7 ? 34 : 20) + "v15"}
              stroke="#567754"
              strokeWidth="2"
            />
            <circle
              cx={x}
              cy={i < 7 ? 53 : 39}
              r="6"
              fill={i % 2 ? "#e9bd62" : "#ba5741"}
            />
          </g>
        ),
      )}
      <path d="M0 127H800V141H0Z" fill="#c09566" />
      <path d="M0 127H800" stroke="#a67f55" strokeWidth="3" />
      <g transform="translate(42 76)">
        <rect width="37" height="50" rx="5" fill="#83a083" />
        <path d="M-2 2H39" stroke="#42694b" strokeWidth="7" />
        <path d="M8 16H29M8 25H22" stroke="#f6eacb" strokeWidth="3" />
      </g>
      <g transform="translate(104 86)">
        <rect width="42" height="40" rx="3" fill="#b94535" />
        <path d="M20 0V40M0 13H42" stroke="#f4d993" strokeWidth="6" />
        <path
          d="M21 0C-3-13 15-24 21 0 26-23 43-12 21 0"
          stroke="#f4d993"
          strokeWidth="5"
          fill="none"
        />
      </g>
      <g transform="translate(188 106)">
        <circle cx="-13" cy="-36" r="10" fill="#b48759" />
        <circle cx="13" cy="-36" r="10" fill="#b48759" />
        <ellipse cy="-24" rx="23" ry="21" fill="#c59a68" />
        <ellipse cy="4" rx="23" ry="20" fill="#c59a68" />
        <ellipse cy="-18" rx="11" ry="8" fill="#ead3a9" />
        <circle cx="-8" cy="-27" r="2.5" fill="#5a4433" />
        <circle cx="8" cy="-27" r="2.5" fill="#5a4433" />
        <ellipse cy="-20" rx="3" ry="2.5" fill="#5a4433" />
        <path
          d="M-10-2 0 2 10-2"
          stroke="#b94535"
          strokeWidth="6"
          fill="none"
        />
      </g>
      <g transform="translate(566 87)">
        <rect width="67" height="32" rx="4" fill="#6b9274" />
        <rect x="42" y="-24" width="25" height="29" rx="3" fill="#b94535" />
        <rect x="47" y="-19" width="15" height="14" fill="#e9d597" />
        <path d="M-1 2H68" stroke="#315a46" strokeWidth="4" />
        <circle cx="15" cy="34" r="9" fill="#735a44" />
        <circle cx="54" cy="34" r="9" fill="#735a44" />
        <circle cx="15" cy="34" r="3" fill="#d7c09a" />
        <circle cx="54" cy="34" r="3" fill="#d7c09a" />
      </g>
      <g transform="translate(697 98)">
        <path d="M0-45-28 10H28Z" fill="#315a46" />
        <path d="M0-23-32 24H32Z" fill="#567a53" />
        <rect x="-4" y="20" width="8" height="9" fill="#9c7650" />
        <circle cx="-9" cy="3" r="4" fill="#e9bd62" />
        <circle cx="11" cy="14" r="4" fill="#c46649" />
        <path d="m0-56 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z" fill="#e9bd62" />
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
            <Gift size={19} /> An extra pair of helping hands
          </p>
          <h1 id="arcade-title">
            A little wrapping. <em>A lot of joy.</em>
          </h1>
          <p>
            Twelve gifts, three delivery bags, and one very helpful you. Let’s
            get these presents on their way.
          </p>
        </div>
        <div className="exp-arcade-ribbon" aria-hidden="true">
          <Star size={25} fill="currentColor" />
          <span>
            Official
            <br />
            little helper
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
              <Gift size={25} />
              <strong>The wrapping table</strong>
              <span className="exp-game-edition">Made with love</span>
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
            <WorkshopShelf />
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
                  <Present destination={gift} />
                </div>
                {round.status === "ready" ? (
                  <div className="exp-game-intro">
                    <p className="exp-eyebrow">
                      A little game from Santa’s workshop
                    </p>
                    <h2>
                      Ready, set, <em>gift!</em>
                    </h2>
                    <p>
                      Look at the symbol on the gift, then pop it into the
                      matching delivery bag.
                    </p>
                    <button className="exp-primary-button" onClick={start}>
                      Let’s play <ArrowRight size={17} />
                    </button>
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
            <p className="exp-eyebrow">Your little scorecard</p>
            <div className="exp-score-main">
              <strong>{round.score.toLocaleString()}</strong>
              <span>Christmas cheer</span>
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
