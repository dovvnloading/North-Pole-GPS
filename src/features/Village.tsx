import { useId, useState } from "react";
import {
  ArrowUpRight,
  ChevronRight,
  Download,
  Gift,
  Heart,
  Mail,
  Rocket,
  Sparkles,
  Telescope,
  Trees,
} from "lucide-react";
import "./experiences.css";

type PlaceId = "workshop" | "reindeer" | "observatory" | "post" | "launch";
type VillageProps = { onOpenArcade: () => void; onRehearsal: () => void };

const places = [
  {
    id: "workshop" as const,
    title: "The Workshop",
    label: "A little making. A lot of magic.",
    icon: Gift,
    x: 48.2,
    y: 52.2,
    number: "01",
    tag: "THE HEART OF THE VILLAGE",
    description:
      "Behind the warmest windows at the North Pole, every ribbon has a purpose. The last parcels are making their way down the conveyor. There is always room for one more pair of helping hands.",
    fact: "Now sorting: small packages, big possibilities.",
    button: "Help sort the gifts",
  },
  {
    id: "reindeer" as const,
    title: "Reindeer Lodge",
    label: "Meet the team behind the flight.",
    icon: Heart,
    x: 24.2,
    y: 66.5,
    number: "02",
    tag: "THE FLIGHT CREW",
    description:
      "A warm stable, a very generous supply of carrots, and nine remarkably good friends. Before the long flight, the crew takes a well-earned moment to rest under the northern lights.",
    fact: "Flight crew: nine. Enthusiasm: immeasurable.",
    button: "Meet the reindeer",
  },
  {
    id: "observatory" as const,
    title: "Aurora Observatory",
    label: "Look up. There is a whole story.",
    icon: Telescope,
    x: 71.2,
    y: 34.5,
    number: "03",
    tag: "THE NIGHT-SKY DESK",
    description:
      "At the top of the hill, the observatory keeps watch over a sky full of possibilities. Find a familiar constellation, take a breath, and enjoy a very different kind of screen time.",
    fact: "Tonight’s forecast: a little more wonder.",
    button: "Explore the stars",
  },
  {
    id: "post" as const,
    title: "Polar Post",
    label: "A small hello from very far north.",
    icon: Mail,
    x: 32.7,
    y: 37.5,
    number: "04",
    tag: "THE WORLD’S COZIEST POST OFFICE",
    description:
      "Some things are better sent with a little stardust. Pick a greeting and make a souvenir postcard from the North Pole. Your card is created right here on your device.",
    fact: "No address needed. Just a little holiday spirit.",
    button: "Make a postcard",
  },
  {
    id: "launch" as const,
    title: "The Launchpad",
    label: "One sleigh. An extraordinary journey.",
    icon: Rocket,
    x: 75.2,
    y: 64.5,
    number: "05",
    tag: "DEPARTURES · SANTA-01",
    description:
      "The runners are polished. The route is ready. From this little clearing, one extraordinary journey begins. Step into a rehearsal and follow the sleigh across a world waiting for Christmas.",
    fact: "Flight rehearsal is ready whenever you are.",
    button: "Enter flight rehearsal",
  },
];

const reindeer = [
  ["Dasher", "Always first out of the gate."],
  ["Dancer", "Finds the rhythm in every flight."],
  ["Prancer", "Never misses an entrance."],
  ["Vixen", "A clever navigator in a snowstorm."],
  ["Comet", "Brings everyone back together."],
  ["Cupid", "Keeps the team in good spirits."],
  ["Donner", "Steady through the longest night."],
  ["Blitzen", "A little extra spark."],
  ["Rudolph", "A bright idea at the front."],
];

function Cabin({
  x,
  y,
  scale = 1,
  color = "#9a433b",
  roof = "#efece0",
  post = false,
}: {
  x: number;
  y: number;
  scale?: number;
  color?: string;
  roof?: string;
  post?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="8" cy="40" rx="105" ry="27" fill="#081c2a" opacity=".23" />
      <path d="M-74-25 24-57 89-18 0 17Z" fill="#102c3d" />
      <path d="M-74-25 0 17 0 87-74 43Z" fill={color} />
      <path d="M0 17 89-18 89 53 0 87Z" fill={color} opacity=".79" />
      <path d="M-82-31-42-88 32-46 4 22Z" fill={roof} />
      <path d="M-42-88 31-114 100-50 32-46Z" fill="#b8d2d4" />
      <path d="M32-46 100-50 89-18 4 22Z" fill="#e6eee6" />
      <path d="M-82-31 4 22 3 29-80-24Z" fill="#9cbfca" />
      <path d="M4 22 100-50 99-42 3 29Z" fill="#cbdedb" />
      <path d="M-56-62-48-65-48-102-29-94-29-58-38-54Z" fill="#6e4741" />
      <path d="M-51-101-42-107-23-99-29-94Z" fill="#f0ede1" />
      <path d="M-58 0-41 10-41 32-58 22Z" fill="#ffdc8d" />
      <path d="M-31 16-14 26-14 48-31 38Z" fill="#ffdc8d" />
      <path d="M15 29 32 22 32 46 15 53Z" fill="#ffd88a" />
      <path d="M61 11 77 5 77 28 61 35Z" fill="#ffd88a" />
      <path d="M40 46 56 40 56 65 40 71Z" fill="#362e31" />
      <path d="M41 69 57 63 67 70 48 77Z" fill="#c4d9da" />
      <path
        d="M-50 5-50 27M-58 11-41 21M-23 21-23 43M-31 27-14 37M23 26 23 50M15 40 32 33M69 8 69 31M61 22 77 16"
        stroke="#886441"
        strokeWidth="2"
      />
      <circle cx="52" cy="55" r="1.5" fill="#ebbd78" />
      <path
        d="M-70-20-6 17M7 16 85-15"
        stroke="#ead899"
        strokeWidth="2"
        strokeDasharray="2 7"
      />
      {post && (
        <>
          <path d="M-24-65-3-74 15-63-6-54Z" fill="#d37e58" />
          <path
            d="M-15-66-4-62 7-67"
            fill="none"
            stroke="#fae6c9"
            strokeWidth="1.8"
          />
        </>
      )}
    </g>
  );
}

function VillageScene({
  selected,
  onSelect,
  sky,
}: {
  selected: PlaceId;
  onSelect: (id: PlaceId) => void;
  sky: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  return (
    <div className="exp-village-scene">
      <svg
        viewBox="0 0 1000 660"
        role="img"
        aria-label="An illustrated North Pole village beneath the aurora: workshop, reindeer lodge, observatory, post office and sleigh launchpad."
      >
        <defs>
          <linearGradient id={`${uid}-sky`} x2="0" y2="1">
            <stop stopColor="#0c1b2b" />
            <stop offset="1" stopColor="#142d3b" />
          </linearGradient>
          <linearGradient id={`${uid}-aurora`} x2=".7" y2="1">
            <stop stopColor="#79e7bd" stopOpacity="0" />
            <stop offset=".42" stopColor="#79e7bd" stopOpacity=".35" />
            <stop offset="1" stopColor="#79e7bd" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${uid}-snow`} x2=".2" y2="1">
            <stop stopColor="#c5d9db" />
            <stop offset="1" stopColor="#819faf" />
          </linearGradient>
          <linearGradient id={`${uid}-mountain`} x2=".1" y2="1">
            <stop stopColor="#34505f" />
            <stop offset="1" stopColor="#193641" />
          </linearGradient>
          <radialGradient id={`${uid}-light`}>
            <stop stopColor="#ffd48b" stopOpacity=".5" />
            <stop offset="1" stopColor="#ffd48b" stopOpacity="0" />
          </radialGradient>
          <filter id={`${uid}-blur`}>
            <feGaussianBlur stdDeviation="17" />
          </filter>
          <g id={`${uid}-pine`}>
            <ellipse cy="26" rx="20" ry="7" fill="#132c36" opacity=".22" />
            <path d="M-3 10H3V30H-3Z" fill="#655c51" />
            <path d="M0-54-23 11 0 20 23 11Z" fill="#244c4d" />
            <path d="M0-54-15-11 0-5 15-11Z" fill="#b1d3d0" />
            <path d="M0-30-20 5 0 12 20 5-5-9Z" fill="#bfd5d0" />
            <path d="M0-15-26 23 0 32 26 23 7 8 2 17-9 12Z" fill="#c5dbd4" />
            <path
              d="M0-54V32L26 23 7 8 2 17-9 12 0-15 20 5-5-9 0-30 15-11Z"
              fill="#759b9e"
              opacity=".35"
            />
          </g>
        </defs>
        <rect width="1000" height="660" fill={`url(#${uid}-sky)`} />
        <g fill="#d6e9e4">
          {Array.from({ length: 72 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 197.31 + 47) % 1000}
              cy={(i * 73.4 + 9) % 310}
              r={i % 7 === 0 ? 1.8 : 0.85}
              opacity={0.2 + (i % 4) * 0.12}
            />
          ))}
        </g>
        <g filter={`url(#${uid}-blur)`} className="exp-aurora">
          <path
            d="M-80 10C100 220 200-40 420 70S680 260 1090 20L1060 140C760 380 590 180 400 140S180 310-80 120Z"
            fill={`url(#${uid}-aurora)`}
          />
          <path
            d="M70 60C310 270 310 30 620 100S890 150 1040 100"
            stroke="#67c8b3"
            strokeWidth="35"
            fill="none"
            opacity=".1"
          />
        </g>
        <path
          d="M0 328 110 192 183 278 244 222 322 310 426 159 527 295 647 205 733 286 836 175 1000 329V486H0Z"
          fill={`url(#${uid}-mountain)`}
        />
        <path
          d="M110 192 82 228 103 221 111 238 125 228 154 248ZM426 159 387 215 413 205 431 224 444 206 467 216ZM836 175 790 232 821 219 841 230 858 217 889 235Z"
          fill="#6b8c97"
          opacity=".48"
        />
        <path
          d="M70 383C84 311 224 306 319 285S508 230 642 285 795 312 914 402C973 447 939 530 817 559S583 621 406 590 154 545 96 482 70 415 70 383Z"
          fill="#385363"
        />
        <path
          d="M70 365C84 295 224 290 319 268S508 214 642 268 795 296 914 385C973 430 939 514 817 541S583 604 406 574 154 529 96 466 70 397 70 365Z"
          fill={`url(#${uid}-snow)`}
        />
        <path
          d="M97 361C233 315 285 307 372 303S565 315 667 342 811 401 904 427M132 454C269 489 380 461 496 473S698 533 817 507"
          fill="none"
          stroke="#e3ece6"
          strokeOpacity=".27"
          strokeWidth="2"
        />
        <path
          d="M275 460C374 477 393 432 457 425S561 466 635 457 731 416 777 439M457 425 349 335M575 441C657 413 644 330 707 309"
          fill="none"
          stroke="#8fa5aa"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M275 460C374 477 393 432 457 425S561 466 635 457 731 416 777 439M457 425 349 335M575 441C657 413 644 330 707 309"
          fill="none"
          stroke="#e0e7da"
          strokeWidth="2"
          strokeDasharray="2 16"
          strokeLinecap="round"
          opacity=".7"
        />
        <g opacity=".8">
          {[
            [130, 347, 0.85],
            [180, 315, 0.7],
            [236, 290, 0.6],
            [395, 247, 0.8],
            [499, 250, 0.7],
            [576, 263, 0.6],
            [820, 325, 0.8],
            [876, 368, 0.65],
            [899, 407, 0.7],
          ].map(([x, y, s], i) => (
            <use
              key={i}
              href={`#${uid}-pine`}
              transform={`translate(${x} ${y}) scale(${s})`}
            />
          ))}
        </g>
        <Cabin x={340} y={287} scale={0.63} color="#456f72" post />
        <g transform="translate(704 257)">
          <ellipse cy="50" rx="64" ry="19" fill="#74939e" />
          <path d="M-45 0 0 20 45 0V48L0 67-45 48Z" fill="#587d85" />
          <path d="M0 20 45 0V48L0 67Z" fill="#365c69" />
          <ellipse cy="0" rx="48" ry="23" fill="#82a5ad" />
          <path d="M-48 0C-48-67 48-67 48 0 23 32-26 32-48 0Z" fill="#b0cacc" />
          <path d="M0-49C26-43 44-26 48 0L0 23Z" fill="#7ca4af" />
          <path d="M0-50 3 22" stroke="#e1e7dd" strokeWidth="4" />
          <path d="M5-38 46-65 56-50 15-24Z" fill="#345967" />
          <path d="M46-65 55-67 64-52 56-50Z" fill="#d3e1df" />
          <ellipse
            cx="59"
            cy="-59"
            rx="5"
            ry="9"
            transform="rotate(-32 59 -59)"
            fill="#1b374b"
          />
          <path
            d="M-24 23-12 28V44L-24 39ZM15 30 28 25V41L15 46Z"
            fill="#eace90"
          />
        </g>
        <Cabin x={459} y={332} scale={1.17} color="#9e483f" />
        <g transform="translate(533 313)">
          <path d="M0 0V-75" stroke="#dadbd2" strokeWidth="3" />
          <path d="M0-75 36-65 0-54Z" fill="#ce6a56" />
          <circle cy="-76" r="3" fill="#e5bd79" />
        </g>
        <Cabin x={249} y={405} scale={0.83} color="#775047" />
        <g transform="translate(229 469)" stroke="#a2bab8" strokeWidth="3">
          <path d="M-64-25V5M-39-15V15M-14-5V25M11 5V35M36 15V45M-64-16 36 24M-64-5 36 35" />
        </g>
        <g transform="translate(778 433)">
          <ellipse cy="18" rx="73" ry="31" fill="#809da6" />
          <ellipse
            cy="17"
            rx="61"
            ry="25"
            fill="none"
            stroke="#d9e2d4"
            strokeWidth="1.5"
            strokeDasharray="4 7"
          />
          <path d="M-45 12 19 34 43 18 1 1Z" fill="#344f5e" opacity=".25" />
          <path d="M-45-6-2 9 25-7 29-21-2-5-42-19Z" fill="#ab4a3b" />
          <path d="M-42-19-2-5 7-16-34-31Z" fill="#de8d58" />
          <path
            d="M-38 1-40 13 3 28 27 13C40 7 40 0 34-2M-48-5-51 8-9 23 18 9"
            stroke="#edcc8f"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
          <path d="M-2 9-2 18M23-7 22 8" stroke="#edcc8f" strokeWidth="2" />
          <path d="M-26-28-18-48 2-47 13-22-2-11Z" fill="#bb8861" />
          <path d="M-18-47-8-51 2-47" stroke="#ebba80" fill="none" />
        </g>
        <g>
          {[
            [161, 422],
            [342, 471],
            [590, 466],
            [676, 419],
            [826, 468],
            [385, 353],
          ].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <ellipse cy="3" rx="24" ry="11" fill={`url(#${uid}-light)`} />
              <path d="M0 0V-35" stroke="#506c72" strokeWidth="3" />
              <path d="M-5-35 0-41 5-35V-25L0-23-5-25Z" fill="#ffdf94" />
              <path d="M-7-35H7" stroke="#567078" strokeWidth="3" />
            </g>
          ))}
        </g>
        <g>
          {[
            [123, 437, 1],
            [172, 510, 0.85],
            [362, 536, 1.04],
            [416, 560, 0.85],
            [571, 564, 0.95],
            [648, 555, 0.7],
            [856, 510, 0.8],
            [912, 453, 1.1],
          ].map(([x, y, s], i) => (
            <use
              key={i}
              href={`#${uid}-pine`}
              transform={`translate(${x} ${y}) scale(${s})`}
            />
          ))}
        </g>
        <g fill="#e5b878" opacity=".8">
          {[
            [122, 449],
            [177, 502],
            [362, 529],
            [412, 562],
            [576, 559],
            [652, 548],
            [851, 505],
          ].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="2" />
              <circle cx={x - 5} cy={y - 11} r="1.8" />
              <circle cx={x + 6} cy={y + 6} r="1.5" />
            </g>
          ))}
        </g>
        <g transform="translate(505 505)">
          <path d="M0 0V-42" stroke="#e7e8dd" strokeWidth="4" />
          <path d="M0-7 0-16M0-27 0-36" stroke="#bd6655" strokeWidth="4" />
          <ellipse cy="0" rx="9" ry="4" fill="#d5e2dc" />
          <circle cy="-44" r="5" fill="#e4bb7a" />
        </g>
        {sky && (
          <g className="exp-constellation" stroke="#c1e9e2" fill="#e9f8ec">
            <path
              d="M503 74 561 54 604 80 645 48 700 73"
              fill="none"
              strokeWidth="1"
              strokeDasharray="3 5"
            />
            {[
              [503, 74],
              [561, 54],
              [604, 80],
              [645, 48],
              [700, 73],
            ].map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r="3" />
                <circle cx={x} cy={y} r="8" fill="none" opacity=".2" />
              </g>
            ))}
          </g>
        )}
      </svg>
      <div className="exp-map-coordinate">
        <span className="exp-dot" /> 90°00′ N · A LITTLE WAY FROM EVERYWHERE
      </div>
      <div className="exp-map-compass" aria-hidden="true">
        <span>N</span>
        <svg viewBox="0 0 40 40">
          <path d="M20 4 27 29 20 25 13 29Z" fill="#e6c48a" />
          <path d="M20 4V25L13 29Z" fill="#88a4ae" />
        </svg>
      </div>
      {places.map((place) => (
        <button
          key={place.id}
          className={`exp-map-pin ${selected === place.id ? "is-selected" : ""}`}
          style={{ left: `${place.x}%`, top: `${place.y}%` }}
          onClick={() => onSelect(place.id)}
          aria-label={`Explore ${place.title}`}
          aria-pressed={selected === place.id}
        >
          <span>{place.number}</span>
          <strong>{place.title}</strong>
        </button>
      ))}
      <div className="exp-map-caption">
        <span>THE NORTH POLE</span>
        <small>An illustrated world of Christmas</small>
      </div>
    </div>
  );
}

function downloadPostcard(greeting: string) {
  const safeGreeting = greeting
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#102a3b"/><stop offset="1" stop-color="#07111f"/></linearGradient></defs><rect width="1600" height="1000" fill="url(#s)"/><rect x="42" y="42" width="1516" height="916" rx="10" stroke="#88c9bc" stroke-opacity=".35" fill="none"/><path d="M0 680 175 420 360 690 530 390 800 750 1120 360 1600 710V1000H0Z" fill="#213d49"/><path d="M530 390 485 475 531 450 566 480 597 469ZM1120 360 1057 462 1124 435 1180 460Z" fill="#c7d7d6"/><circle cx="800" cy="230" r="74" fill="none" stroke="#83d3bc" stroke-width="2"/><path d="M800 162 820 215 877 229 827 257 837 312 800 281 753 309 765 255 722 227 779 215Z" fill="#eac783"/><text x="800" y="420" fill="#9ed6c8" text-anchor="middle" font-family="Arial,sans-serif" font-size="20" letter-spacing="7">A LITTLE HELLO FROM THE NORTH POLE</text><text x="800" y="570" fill="#f7f1e3" text-anchor="middle" font-family="Georgia,serif" font-size="76">${safeGreeting}</text><text x="800" y="652" fill="#9fbbc4" text-anchor="middle" font-family="Arial,sans-serif" font-size="26">May your world be a little brighter.</text><text x="800" y="870" fill="#e3d6b9" text-anchor="middle" font-family="Arial,sans-serif" font-size="21" letter-spacing="8">SLEIGHSIGNAL</text><text x="800" y="912" fill="#86a6b2" text-anchor="middle" font-family="Arial,sans-serif" font-size="15" letter-spacing="3">90° N · MADE WITH A LITTLE MAGIC</text></svg>`;
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "sleighsignal-north-pole-postcard.svg";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Village({ onOpenArcade, onRehearsal }: VillageProps) {
  const [selected, setSelected] = useState<PlaceId>("workshop");
  const [expanded, setExpanded] = useState(false);
  const [greeting, setGreeting] = useState(
    "A little wonder, wherever you are.",
  );
  const [downloaded, setDownloaded] = useState(false);
  const place = places.find((p) => p.id === selected)!;
  const Icon = place.icon;
  const select = (id: PlaceId) => {
    setSelected(id);
    setExpanded(false);
    setDownloaded(false);
  };
  const act = () => {
    if (selected === "workshop") onOpenArcade();
    else if (selected === "launch") onRehearsal();
    else setExpanded(!expanded);
  };
  return (
    <section className="exp-page exp-village" aria-labelledby="village-title">
      <div className="exp-page-heading">
        <div>
          <p className="exp-eyebrow">
            <span className="exp-dot" /> A WARM WELCOME FROM 90° NORTH
          </p>
          <h1 id="village-title">
            Where the <em>magic</em> begins.
          </h1>
          <p>Find a cozy corner. Meet the crew. Make a little Christmas.</p>
        </div>
        <div className="exp-heading-badge">
          <Trees size={18} />
          <span>
            NORTH POLE VILLAGE<small>Five places. Endless wonder.</small>
          </span>
        </div>
      </div>
      <div className="exp-village-grid">
        <VillageScene
          selected={selected}
          onSelect={select}
          sky={selected === "observatory" && expanded}
        />
        <aside className="exp-place-panel" aria-labelledby="place-title">
          <div className="exp-place-kicker">
            <span>{place.number} / 05</span>
            <span>VILLAGE FIELD NOTES</span>
          </div>
          <div className="exp-place-icon">
            <Icon size={28} strokeWidth={1.4} />
            <Sparkles className="exp-place-sparkle" size={14} />
          </div>
          <p className="exp-eyebrow">{place.tag}</p>
          <h2 id="place-title">{place.title}</h2>
          <p className="exp-place-label">{place.label}</p>
          <p className="exp-place-description">{place.description}</p>
          <div className="exp-place-note">
            <span className="exp-dot" />
            <p>{place.fact}</p>
          </div>
          <button
            className="exp-primary-button"
            onClick={act}
            aria-expanded={
              selected === "workshop" || selected === "launch"
                ? undefined
                : expanded
            }
          >
            {expanded ? "Back to the village notes" : place.button}
            {expanded ? <ChevronRight size={16} /> : <ArrowUpRight size={16} />}
          </button>
          {expanded && selected === "reindeer" && (
            <div className="exp-reindeer-list">
              {reindeer.map(([name, bio], i) => (
                <div key={name}>
                  <span className={i === 8 ? "exp-rudolph" : ""}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p>
                    <strong>{name}</strong>
                    <small>{bio}</small>
                  </p>
                </div>
              ))}
            </div>
          )}
          {expanded && selected === "observatory" && (
            <div className="exp-sky-note">
              <Sparkles size={19} />
              <h3>A familiar W in the sky</h3>
              <p>
                Five bright stars in Cassiopeia form a distinctive W. Our little
                star sketch is a stylized guide, best followed by a real look
                outside.
              </p>
              <a
                href="https://science.nasa.gov/photojournal/a-royal-celebration/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Explore with NASA <ArrowUpRight size={13} />
              </a>
            </div>
          )}
          {expanded && selected === "post" && (
            <div className="exp-postcard-options">
              <label htmlFor="postcard-greeting">YOUR GREETING</label>
              <select
                id="postcard-greeting"
                value={greeting}
                onChange={(e) => {
                  setGreeting(e.target.value);
                  setDownloaded(false);
                }}
              >
                <option>A little wonder, wherever you are.</option>
                <option>Wishing you a world of magic.</option>
                <option>Warm wishes from very far north.</option>
              </select>
              <button
                className="exp-secondary-button"
                onClick={() => {
                  downloadPostcard(greeting);
                  setDownloaded(true);
                }}
              >
                <Download size={15} /> Download your postcard
              </button>
              <p role="status">
                {downloaded
                  ? "Your illustrated postcard is ready. Check your downloads."
                  : "An original SVG keepsake. Made on your device."}
              </p>
            </div>
          )}
          <div className="exp-place-footer">
            A fictional village. A very real sense of wonder.
          </div>
        </aside>
      </div>
      <nav className="exp-village-nav" aria-label="Village landmarks">
        {places.map((p) => {
          const PlaceIcon = p.icon;
          return (
            <button
              key={p.id}
              onClick={() => select(p.id)}
              className={selected === p.id ? "is-selected" : ""}
              aria-pressed={selected === p.id}
            >
              <PlaceIcon size={19} strokeWidth={1.5} />
              <span>
                <small>EXPLORE {p.number}</small>
                <strong>{p.title}</strong>
              </span>
              <ChevronRight size={16} />
            </button>
          );
        })}
      </nav>
    </section>
  );
}
