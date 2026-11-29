import { useId, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Download,
  Heart,
  Sparkles,
  Trees,
} from "lucide-react";
import PaperIcon from "../components/PaperIcon";
import "./experiences.css";

type PlaceId = "workshop" | "reindeer" | "observatory" | "post" | "launch";
type VillageProps = { onOpenArcade: () => void; onRehearsal: () => void };
const art = (name: string) =>
  `${import.meta.env.BASE_URL}art/paper-world/${name}.webp`;

const places = [
  {
    id: "workshop" as const,
    title: "Santa’s workshop",
    short: "The workshop",
    label: "A little ribbon. A lot of love.",
    paperIcon: "gift" as const,
    x: 84,
    y: 56,
    number: "01",
    tag: "The heart of the village",
    art: "workshop",
    description:
      "Behind these warm windows, every parcel has a story. Ribbons curl across the tables, wooden toys wait in neat little rows, and the elves are making room for one more helper. That could be you.",
    fact: "Pull up a stool. Your first twelve parcels are waiting.",
    button: "Help in the workshop",
  },
  {
    id: "reindeer" as const,
    title: "The reindeer barn",
    short: "Reindeer barn",
    label: "Nine friends. Plenty of carrots.",
    paperIcon: "reindeer" as const,
    x: 69,
    y: 59,
    number: "02",
    tag: "Follow the little hoofprints",
    art: "reindeer",
    description:
      "There’s a rustle in the hay and a nose at the door. The sleigh team is resting up for the big night. Each reindeer brings something special to the journey — and each would be delighted to meet you.",
    fact: "Rudolph has saved you a spot by the hay.",
    button: "Meet the whole team",
  },
  {
    id: "observatory" as const,
    title: "Stargazing hill",
    short: "Stargazing hill",
    label: "The best seat beneath the stars.",
    paperIcon: "star" as const,
    x: 87,
    y: 29,
    number: "03",
    tag: "A quiet corner of the sky",
    art: "postal-compass",
    description:
      "Wrap your scarf around twice and take the path uphill. Far from the workshop lights, there’s a sky full of little discoveries. Stay for a moment. There’s no hurry here.",
    fact: "Look for five stars that make a great big W.",
    button: "Open the star guide",
  },
  {
    id: "post" as const,
    title: "The little post office",
    short: "The post office",
    label: "Warm wishes travel a long way.",
    paperIcon: "letter" as const,
    x: 55,
    y: 47,
    number: "04",
    tag: "Postmarked with a little magic",
    art: "passport",
    description:
      "The kettle is on, the postbox is red, and a stack of snowy postcards is waiting by the window. Choose a greeting and take a little piece of the North Pole home with you.",
    fact: "A keepsake to save, print, or share yourself.",
    button: "Make a North Pole postcard",
  },
  {
    id: "launch" as const,
    title: "Santa’s sleigh",
    short: "The sleigh stop",
    label: "One sleigh. A whole world to visit.",
    paperIcon: "sleigh" as const,
    x: 75,
    y: 77,
    number: "05",
    tag: "Your invitation to come along",
    art: "santa-sleigh",
    description:
      "The bells are polished, the map is folded, and the sleigh is almost packed. Hop aboard a practice flight and follow Santa’s Christmas journey around the world, one stop at a time.",
    fact: "The practice flight is ready whenever you are.",
    button: "Take a practice trip",
  },
];
const reindeer = [
  ["Dasher", "Always first out of the gate."],
  ["Dancer", "Finds the rhythm in every flight."],
  ["Prancer", "Never misses an entrance."],
  ["Vixen", "A clever friend in a snowstorm."],
  ["Comet", "Brings everyone back together."],
  ["Cupid", "Keeps everyone in good spirits."],
  ["Donner", "Steady through the longest night."],
  ["Blitzen", "A little extra spark."],
  ["Rudolph", "A bright idea at the front."],
];

async function downloadPostcard(greeting: string) {
  const illustration = new Image();
  illustration.src = art("village-panorama");
  await illustration.decode();
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 1100;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser could not prepare the postcard.");
  context.fillStyle = "#f8f3e8";
  context.fillRect(0, 0, 1600, 1100);
  context.strokeStyle = "#a64938";
  context.lineWidth = 3;
  context.strokeRect(35, 35, 1530, 1030);
  // Crop the panorama to the printed window without stretching the original art.
  const sourceHeight = illustration.naturalWidth * (730 / 1470);
  context.drawImage(
    illustration,
    0,
    (illustration.naturalHeight - sourceHeight) / 2,
    illustration.naturalWidth,
    sourceHeight,
    65,
    65,
    1470,
    730,
  );
  context.fillStyle = "#243f35";
  context.textAlign = "center";
  context.font = "italic 56px Georgia, serif";
  context.fillText(greeting, 800, 885, 1390);
  context.fillStyle = "#776958";
  context.font = "24px Arial, sans-serif";
  context.fillText(
    "A little Christmas, sent from the top of the world.",
    800,
    947,
  );
  context.font = "20px Arial, sans-serif";
  context.fillText("SLEIGHSIGNAL  ·  NORTH POLE POST", 800, 1020);
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (value) =>
        value
          ? resolve(value)
          : reject(new Error("The postcard could not be saved.")),
      "image/png",
    ),
  );
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "sleighsignal-north-pole-postcard.png";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Village({ onOpenArcade, onRehearsal }: VillageProps) {
  const [selected, setSelected] = useState<PlaceId>("workshop");
  const [expanded, setExpanded] = useState(false);
  const [greeting, setGreeting] = useState(
    "A little wonder, wherever you are.",
  );
  const [downloadState, setDownloadState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const extraId = useId();
  const storyHeadingRef = useRef<HTMLHeadingElement>(null);
  const place = places.find((p) => p.id === selected)!;
  const select = (id: PlaceId) => {
    setSelected(id);
    setExpanded(false);
    setDownloadState("idle");
    if (window.matchMedia("(max-width: 620px)").matches) {
      window.requestAnimationFrame(() => {
        const heading = storyHeadingRef.current;
        if (!heading) return;
        heading.focus({ preventScroll: true });
        heading.scrollIntoView({
          block: "start",
          behavior:
            document.documentElement.dataset.motion === "reduced"
              ? "instant"
              : "smooth",
        });
      });
    }
  };
  const act = () => {
    if (selected === "workshop") onOpenArcade();
    else if (selected === "launch") onRehearsal();
    else setExpanded(!expanded);
  };
  return (
    <section className="exp-page exp-village" aria-labelledby="village-title">
      <header className="exp-page-heading">
        <div>
          <p className="exp-eyebrow">
            <span className="exp-chapter">02</span> A field guide to the North
            Pole
          </p>
          <h1 id="village-title">
            A place for <em>a little wonder.</em>
          </h1>
          <p>
            Follow a snowy path. Find a friendly face. Make yourself at home.
          </p>
        </div>
        <div className="exp-postmark" aria-hidden="true">
          <PaperIcon name="tree" size={30} />
          <span>NORTH POLE</span>
          <strong>90° N</strong>
          <span>YOU’RE ALWAYS WELCOME</span>
        </div>
      </header>

      <div className="exp-village-board">
        <div className="exp-village-scene">
          <img
            src={art("village-panorama")}
            alt="A hand-painted North Pole village tucked among snowy pine trees, with warm cottage windows and a winding path."
            width="1536"
            height="1024"
            fetchPriority="high"
          />
          <div className="exp-map-caption">
            <span>YOUR VILLAGE GUIDE</span>
            <strong>
              Five little places.
              <br />
              <em>So much to discover.</em>
            </strong>
            <p>
              Choose a numbered stop
              <br />
              and come on in.
            </p>
            <div className="exp-map-compass" aria-hidden="true">
              N<span>✦</span>S
            </div>
          </div>
          {places.map((p) => (
            <button
              key={p.id}
              className={`exp-map-pin ${selected === p.id ? "is-selected" : ""}`}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              onClick={() => select(p.id)}
              aria-label={`Explore ${p.title}`}
              aria-pressed={selected === p.id}
              aria-controls="village-place-story"
            >
              <span>{p.number}</span>
              <strong>{p.short}</strong>
            </button>
          ))}
          <span className="exp-map-edition">
            ILLUSTRATED VISITOR MAP · NORTH POLE
          </span>
        </div>
        <nav className="exp-village-nav" aria-label="Village places">
          {places.map((p) => {
            return (
              <button
                key={p.id}
                onClick={() => select(p.id)}
                className={selected === p.id ? "is-selected" : ""}
                aria-pressed={selected === p.id}
                aria-controls="village-place-story"
              >
                <span className="exp-place-number">{p.number}</span>
                <PaperIcon name={p.paperIcon} size={26} />
                <span>{p.short}</span>
                <ChevronRight size={16} />
              </button>
            );
          })}
        </nav>
      </div>

      <article
        className="exp-place-panel"
        id="village-place-story"
        aria-labelledby="place-title"
      >
        <div className="exp-place-illustration">
          <img
            src={art(place.art)}
            alt=""
            width="768"
            height="768"
            loading="lazy"
          />
          <span className="exp-place-art-caption">
            FIELD NOTE {place.number} / NORTH POLE
          </span>
        </div>
        <div className="exp-place-story" key={selected}>
          <p className="exp-eyebrow">{place.tag}</p>
          <h2 id="place-title" ref={storyHeadingRef} tabIndex={-1}>
            {place.title}
          </h2>
          <p className="exp-place-label">{place.label}</p>
          <p className="exp-place-description">{place.description}</p>
          <p className="exp-place-note">
            <Sparkles size={17} />
            {place.fact}
          </p>
          <button
            className="exp-primary-button"
            onClick={act}
            aria-expanded={
              selected === "workshop" || selected === "launch"
                ? undefined
                : expanded
            }
            aria-controls={
              selected === "workshop" || selected === "launch"
                ? undefined
                : extraId
            }
          >
            {expanded ? "Close the guide" : place.button}
            <ArrowRight size={17} />
          </button>
          {expanded && (
            <div id={extraId}>
              {selected === "reindeer" && (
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
                      {i === 8 && <Heart size={16} />}
                    </div>
                  ))}
                </div>
              )}
              {selected === "observatory" && (
                <div className="exp-sky-note">
                  <svg
                    viewBox="0 0 400 120"
                    role="img"
                    aria-label="A simplified W-shaped guide to Cassiopeia’s five main stars"
                  >
                    <path
                      d="M35 25 110 95 195 34 280 89 365 18"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeDasharray="4 6"
                    />
                    {[
                      [35, 25],
                      [110, 95],
                      [195, 34],
                      [280, 89],
                      [365, 18],
                    ].map(([x, y]) => (
                      <g key={x} transform={`translate(${x} ${y})`}>
                        <path
                          d="M0-10 2-2 10 0 2 2 0 10-2 2-10 0-2-2Z"
                          fill="currentColor"
                        />
                      </g>
                    ))}
                  </svg>
                  <h3>Look for a W in the sky</h3>
                  <p>
                    Five bright stars in Cassiopeia make a familiar zigzag. This
                    little guide shows the shape to look for on a clear night.
                  </p>
                  <a
                    href="https://science.nasa.gov/photojournal/a-royal-celebration/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Explore Cassiopeia with NASA <ArrowUpRight size={16} />
                  </a>
                </div>
              )}
              {selected === "post" && (
                <div className="exp-postcard-options">
                  <label htmlFor="postcard-greeting">
                    Your postcard greeting
                  </label>
                  <select
                    id="postcard-greeting"
                    value={greeting}
                    onChange={(e) => {
                      setGreeting(e.target.value);
                      setDownloadState("idle");
                    }}
                  >
                    <option>A little wonder, wherever you are.</option>
                    <option>Wishing you a world of magic.</option>
                    <option>Warm wishes from very far north.</option>
                  </select>
                  <div className="exp-postcard-preview">
                    <span>NORTH POLE POST</span>
                    <p>{greeting}</p>
                    <small>With love, from SleighSignal</small>
                  </div>
                  <button
                    className="exp-secondary-button"
                    disabled={downloadState === "saving"}
                    onClick={async () => {
                      setDownloadState("saving");
                      try {
                        await downloadPostcard(greeting);
                        setDownloadState("saved");
                      } catch {
                        setDownloadState("error");
                      }
                    }}
                  >
                    {downloadState === "saved" ? (
                      <Check size={17} />
                    ) : (
                      <Download size={17} />
                    )}
                    {downloadState === "saving"
                      ? "Preparing your postcard…"
                      : "Download your postcard"}
                  </button>
                  <p role="status">
                    {downloadState === "saved"
                      ? "Your postcard is ready. Look in your downloads."
                      : downloadState === "error"
                        ? "The postcard couldn’t be prepared. Please try again."
                        : "A full-size illustrated PNG to save, print, or share yourself."}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </article>
      <p className="exp-village-footnote">
        <Trees size={15} /> Our own make-believe corner of the North Pole.
        You’re always welcome here.
      </p>
    </section>
  );
}
