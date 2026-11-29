import { useId, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  Gift,
  Heart,
  Mail,
  Navigation,
  Star,
} from "lucide-react";
import "./village-clean.css";

type PlaceId = "workshop" | "reindeer" | "observatory" | "post" | "launch";
type VillageProps = { onOpenArcade: () => void; onRehearsal: () => void };
const art = (name: string) =>
  `${import.meta.env.BASE_URL}art/paper-world/${name}.webp`;

const places = [
  {
    id: "workshop" as const,
    title: "Workshop",
    icon: Gift,
    x: 84,
    y: 55,
    description: "Match each gift to its delivery bag.",
    button: "Play Gift Sort",
    close: "",
  },
  {
    id: "reindeer" as const,
    title: "Reindeer",
    icon: Heart,
    x: 66,
    y: 63,
    description: "Meet Santa’s nine reindeer.",
    button: "Meet the team",
    close: "Hide the team",
  },
  {
    id: "observatory" as const,
    title: "Stars",
    icon: Star,
    x: 86,
    y: 27,
    description: "Find the W-shaped constellation.",
    button: "See the stars",
    close: "Hide the stars",
  },
  {
    id: "post" as const,
    title: "Postcards",
    icon: Mail,
    x: 55,
    y: 44,
    description: "Choose a greeting and save a postcard.",
    button: "Make a postcard",
    close: "Close postcard",
  },
  {
    id: "launch" as const,
    title: "Sleigh",
    icon: Navigation,
    x: 79,
    y: 80,
    description: "Preview Santa’s Christmas Eve route.",
    button: "Take a practice trip",
    close: "",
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
    "Merry Christmas from the North Pole!",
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
    if (window.matchMedia("(max-width: 760px)").matches) {
      window.requestAnimationFrame(() => {
        const heading = storyHeadingRef.current;
        if (!heading) return;
        heading.focus({ preventScroll: true });
        heading.scrollIntoView({
          block: "nearest",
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
  const expandable = selected !== "workshop" && selected !== "launch";

  return (
    <section className="village-clean" aria-labelledby="village-title">
      <h1 id="village-title">Village</h1>
      <div className="village-layout">
        <div className="village-scene">
          <img
            src={art("village-panorama")}
            alt="Snowy North Pole village with a workshop, reindeer barn, post office and stargazing tower."
            width="1536"
            height="1024"
            fetchPriority="high"
          />
          {places.map((p) => {
            const Icon = p.icon;
            return (
              <button
                key={p.id}
                className={`village-pin${selected === p.id ? " is-selected" : ""}`}
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
                onClick={() => select(p.id)}
                aria-pressed={selected === p.id}
                aria-controls="village-place-story"
              >
                <Icon size={18} aria-hidden="true" />
                <span>{p.title}</span>
              </button>
            );
          })}
        </div>
        <article
          className="village-panel"
          id="village-place-story"
          aria-labelledby="place-title"
        >
          <h2 id="place-title" ref={storyHeadingRef} tabIndex={-1}>
            {place.title}
          </h2>
          <p className="village-description">{place.description}</p>
          <button
            className="village-action"
            onClick={act}
            aria-expanded={expandable ? expanded : undefined}
            aria-controls={expandable ? extraId : undefined}
          >
            {expanded ? place.close : place.button}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
          {expanded && (
            <div id={extraId} className="village-extra">
              {selected === "reindeer" && (
                <ul className="village-reindeer">
                  {reindeer.map(([name, bio]) => (
                    <li key={name}>
                      <strong>{name}</strong>
                      <span>{bio}</span>
                    </li>
                  ))}
                </ul>
              )}
              {selected === "observatory" && (
                <div className="village-stars">
                  <svg
                    viewBox="0 0 300 120"
                    role="img"
                    aria-label="Cassiopeia: five stars in a W shape"
                  >
                    <path
                      d="M20 24 80 96 150 30 220 88 280 18"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeDasharray="4 6"
                    />
                    {[
                      [20, 24],
                      [80, 96],
                      [150, 30],
                      [220, 88],
                      [280, 18],
                    ].map(([x, y]) => (
                      <g key={x} transform={`translate(${x} ${y})`}>
                        <path
                          d="M0-10 2-2 10 0 2 2 0 10-2 2-10 0-2-2Z"
                          fill="currentColor"
                        />
                      </g>
                    ))}
                  </svg>
                  <strong>Cassiopeia</strong>
                  <a
                    href="https://science.nasa.gov/photojournal/a-royal-celebration/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    NASA star guide{" "}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </div>
              )}
              {selected === "post" && (
                <div className="village-postcard">
                  <label htmlFor="postcard-greeting">Greeting</label>
                  <select
                    id="postcard-greeting"
                    value={greeting}
                    onChange={(e) => {
                      setGreeting(e.target.value);
                      setDownloadState("idle");
                    }}
                  >
                    <option>Merry Christmas from the North Pole!</option>
                    <option>Wishing you a world of magic.</option>
                    <option>Warm wishes from very far north.</option>
                  </select>
                  <div className="village-postcard-preview">
                    <img
                      src={art("village-panorama")}
                      alt=""
                      width="1536"
                      height="1024"
                    />
                    <p>{greeting}</p>
                  </div>
                  <button
                    className="village-download"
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
                      <Check size={17} aria-hidden="true" />
                    ) : (
                      <Download size={17} aria-hidden="true" />
                    )}
                    {downloadState === "saving"
                      ? "Preparing…"
                      : "Download postcard"}
                  </button>
                  {downloadState === "saved" || downloadState === "error" ? (
                    <p className="village-download-status" role="status">
                      {downloadState === "saved"
                        ? "Ready in your downloads."
                        : "Couldn’t save. Please try again."}
                    </p>
                  ) : null}
                </div>
              )}
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
