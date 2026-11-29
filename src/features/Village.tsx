import { useId, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Download,
  Gift,
  Heart,
  Mail,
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
    title: "Santa’s workshop",
    label: "A little ribbon. A lot of love.",
    icon: Gift,
    x: 49.5,
    y: 65,
    number: "1",
    tag: "Come on in",
    description:
      "The windows are glowing, the ribbons are curling, and there’s a present for someone special on every table. Pull up a stool: the elves could use a hand with the last few gifts.",
    fact: "There’s always room for one more helper.",
    button: "Let’s sort some gifts",
  },
  {
    id: "reindeer" as const,
    title: "The reindeer barn",
    label: "Nine friends. Plenty of carrots.",
    icon: Heart,
    x: 23,
    y: 85,
    number: "2",
    tag: "Make a new friend",
    description:
      "Follow the little hoofprints to the coziest barn in the snow. Inside, nine friends are resting up for the big night. They all have their own little quirks — and they all love a good carrot.",
    fact: "Rudolph has saved you a spot by the hay.",
    button: "Meet the reindeer",
  },
  {
    id: "observatory" as const,
    title: "Stargazing hill",
    label: "Shhh. The sky is putting on a show.",
    icon: Telescope,
    x: 76,
    y: 47,
    number: "3",
    tag: "Look up together",
    description:
      "Wrap your scarf around twice and follow the snowy path uphill. There’s a telescope waiting, a sky full of stars, and all the time in the world to look for a familiar shape.",
    fact: "Can you spot the big W made of stars?",
    button: "Show me the stars",
  },
  {
    id: "post" as const,
    title: "The little post office",
    label: "A very merry hello from up north.",
    icon: Mail,
    x: 23,
    y: 56,
    number: "4",
    tag: "Send a little cheer",
    description:
      "The postbox is red, the kettle is on, and there’s a lovely stack of postcards by the window. Choose a greeting and take a little piece of the North Pole home with you.",
    fact: "A keepsake to save, print, or share yourself.",
    button: "Make my postcard",
  },
  {
    id: "launch" as const,
    title: "Santa’s sleigh",
    label: "Next stop: a whole world of Christmas.",
    icon: Sparkles,
    x: 80,
    y: 84,
    number: "5",
    tag: "Come along for the ride",
    description:
      "The sleigh is packed to the brim and the bells are polished bright. Fancy a practice trip? Hop aboard and follow Santa all the way around the world.",
    fact: "You can take a practice trip any time.",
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

function Tree({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={"translate(" + x + " " + y + ") scale(" + scale + ")"}>
      <ellipse cy="31" rx="31" ry="7" fill="#c7d3c2" opacity=".55" />
      <path d="M-5 3H5V32H-5Z" fill="#9b7050" />
      <path
        d="M0-68C-5-51-18-35-21-30L-12-29C-24-11-28-6-30 1L-18 0C-30 14-35 20-36 25Q0 39 36 25L18 0 30 1 12-29 21-30Z"
        fill="#315a46"
        stroke="#315a46"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M0-68-14-40Q-1-33 12-40ZM-15-20-23-8Q-7 1 16-8L7-22ZM-23 7-31 22Q-9 31 23 23L12 9Q-2 18-23 7"
        fill="#fffdf3"
      />
      <circle cx="-9" cy="-9" r="3" fill="#d7764f" />
      <circle cx="13" cy="18" r="3" fill="#e9bd62" />
    </g>
  );
}

function Cabin({
  x,
  y,
  scale = 1,
  color = "#b94535",
  post = false,
  barn = false,
}: {
  x: number;
  y: number;
  scale?: number;
  color?: string;
  post?: boolean;
  barn?: boolean;
}) {
  return (
    <g transform={"translate(" + x + " " + y + ") scale(" + scale + ")"}>
      <ellipse cx="4" cy="83" rx="99" ry="15" fill="#c5d1bf" opacity=".6" />
      <path
        d="M-78-27H78V79Q0 91-78 79Z"
        fill={color}
        stroke="#744b3b"
        strokeWidth="3"
      />
      <path
        d="M-75 0H75M-75 23H75M-75 48H75M-75 70H75"
        fill="none"
        stroke="#784c38"
        strokeWidth="2"
        opacity=".25"
      />
      <path
        d="M40-78V-120H61V-59"
        fill="#b9694d"
        stroke="#744b3b"
        strokeWidth="3"
      />
      <path
        d="M36-120Q48-127 65-120"
        fill="none"
        stroke="#fffdf5"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M51-140C32-156 68-164 49-182"
        fill="none"
        stroke="#fffdf5"
        strokeWidth="11"
        strokeLinecap="round"
        opacity=".8"
      />
      <path
        d="M-98-24 0-112 98-24Z"
        fill="#795b48"
        stroke="#744b3b"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M-98-27 0-115 98-27Q81-15 69-29 54-15 41-29 26-14 12-29-3-16-17-30-31-17-44-30-58-18-71-30-86-18-98-27Z"
        fill="#fffdf5"
        stroke="#e3e4d3"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cy="-58" r="18" fill="#f7cf75" stroke="#744b3b" strokeWidth="4" />
      <path d="M0-75V-41M-16-58H16" stroke="#fff0c9" strokeWidth="4" />
      <rect
        x="-58"
        y="-8"
        width="36"
        height="43"
        rx="4"
        fill="#f8d576"
        stroke="#f6e9ce"
        strokeWidth="6"
      />
      <rect
        x="24"
        y="-8"
        width="36"
        height="43"
        rx="4"
        fill="#f8d576"
        stroke="#f6e9ce"
        strokeWidth="6"
      />
      <path
        d="M-40-6V32M-55 14H-25M42-6V32M27 14H57"
        stroke="#b7844e"
        strokeWidth="3"
      />
      <path
        d="M-19 81V31Q0 14 19 31V81"
        fill={barn ? "#73563d" : "#315a46"}
        stroke="#f4e4c7"
        strokeWidth="4"
      />
      {barn ? (
        <path d="M-15 40 15 73M15 40-15 73" stroke="#dfc59e" strokeWidth="4" />
      ) : (
        <>
          <circle cy="35" r="11" fill="none" stroke="#56805c" strokeWidth="6" />
          <path
            d="M-6 46 0 41 6 46"
            stroke="#c65c48"
            strokeWidth="4"
            fill="none"
          />
          <circle cx="10" cy="59" r="2.5" fill="#e9bd62" />
        </>
      )}
      <path
        d="M-72-22Q0 2 72-22"
        stroke="#4c6748"
        fill="none"
        strokeWidth="3"
      />
      {[-58, -35, -12, 12, 35, 58].map((cx, i) => (
        <circle
          key={cx}
          cx={cx}
          cy={-9 - Math.abs(cx) * 0.15}
          r="4"
          fill={i % 2 ? "#e9bd62" : "#d37a52"}
        />
      ))}
      {post && (
        <g transform="translate(90 45)">
          <path d="M0 4V43" stroke="#78563c" strokeWidth="5" />
          <rect
            x="-14"
            y="-19"
            width="30"
            height="33"
            rx="5"
            fill="#b94535"
            stroke="#824b39"
            strokeWidth="2"
          />
          <path d="M-8-7H9" stroke="#fff1d8" strokeWidth="3" />
          <path
            d="M-8 0 0 6 9 0"
            fill="none"
            stroke="#e9bd62"
            strokeWidth="2"
          />
        </g>
      )}
      <path
        d="M-89 83Q-71 73-49 83M36 85Q57 75 88 82"
        stroke="#fffdf5"
        strokeWidth="9"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
}

function Deer({
  x,
  y,
  scale = 1,
  red = false,
}: {
  x: number;
  y: number;
  scale?: number;
  red?: boolean;
}) {
  return (
    <g
      transform={"translate(" + x + " " + y + ") scale(" + scale + ")"}
      stroke="#76503d"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M-17 6-21 29M8 9 15 28" fill="none" />
      <ellipse cy="0" rx="24" ry="15" fill="#b98450" />
      <path d="M14-5 24-24" stroke="#b98450" strokeWidth="13" />
      <ellipse cx="28" cy="-28" rx="14" ry="10" fill="#b98450" />
      <path d="M22-36 17-55M18-46 9-51M31-37 34-56M33-46 42-53" fill="none" />
      <path d="M17-30 4-36 13-39M28-30 35-42 41-39" fill="#c99561" />
      <circle
        cx="42"
        cy="-27"
        r="5"
        fill={red ? "#bc4635" : "#76503d"}
        stroke="none"
      />
      <circle cx="29" cy="-31" r="2" fill="#443629" stroke="none" />
      <path d="M17-15 26-11" stroke="#b94535" strokeWidth="7" />
      <path d="M-22-4-31-14" fill="none" />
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
  const uid = useId().replaceAll(":", "");
  return (
    <div className="exp-village-scene">
      <svg
        viewBox="0 0 1000 590"
        role="img"
        aria-label="A cozy illustrated Christmas village with red wooden cottages, snowy trees, a reindeer barn, a little post office, a telescope and Santa’s packed sleigh."
      >
        <defs>
          <pattern
            id={uid + "-snow"}
            width="57"
            height="61"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="12" cy="16" r="2" fill="#fffef5" opacity=".8" />
            <circle cx="43" cy="49" r="1.4" fill="#fffef5" opacity=".8" />
          </pattern>
        </defs>
        <rect width="1000" height="590" fill="#dce8dc" />
        <path
          d="M-50 82C140 180 242 8 452 73S728 167 1060 10"
          stroke="#bdd3bd"
          strokeWidth="31"
          fill="none"
          strokeLinecap="round"
          opacity=".45"
        />
        <path
          d="M-60 109C140 214 270 45 470 107S774 192 1060 45"
          stroke="#f4eed0"
          strokeWidth="16"
          fill="none"
          strokeLinecap="round"
          opacity=".6"
        />
        <circle cx="858" cy="86" r="36" fill="#fff8db" />
        <path
          d="M876 54C845 66 845 104 878 115A36 36 0 0 1 876 54"
          fill="#f1db99"
        />
        <path
          d="M0 248 104 142 195 223 289 164 395 235 509 128 642 236 754 160 895 254 1000 172V440H0Z"
          fill="#bccfbd"
        />
        <path
          d="M104 142 73 175 101 169 116 180 139 174ZM509 128 470 164 496 157 515 171 539 160 554 174ZM754 160 724 190 749 183 762 195 781 185Z"
          fill="#f8f8e9"
        />
        <path
          d="M0 271C140 208 196 264 338 240S581 215 688 263 882 231 1000 269V590H0Z"
          fill="#f6f5e8"
        />
        <path
          d="M0 444C145 392 225 435 375 413S627 429 745 399 918 418 1000 382V590H0Z"
          fill="#fffdf4"
        />
        <path
          d="M196 497C290 475 353 427 483 403S682 319 756 290M484 403C433 361 342 363 235 335M492 406C601 489 688 489 801 490"
          fill="none"
          stroke="#e7ddbd"
          strokeWidth="28"
          strokeLinecap="round"
        />
        <path
          d="M196 497C290 475 353 427 483 403S682 319 756 290M484 403C433 361 342 363 235 335M492 406C601 489 688 489 801 490"
          fill="none"
          stroke="#c9bda0"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="2 19"
        />
        <Tree x={67} y={278} scale={1.15} />
        <Tree x={137} y={237} scale={0.7} />
        <Tree x={346} y={226} scale={0.85} />
        <Tree x={609} y={241} scale={0.8} />
        <Tree x={927} y={252} scale={1.3} />
        <Tree x={861} y={228} scale={0.62} />
        <Cabin x={231} y={270} scale={0.82} color="#678775" post />
        <g transform="translate(759 216)">
          <ellipse cy="60" rx="73" ry="13" fill="#c2cfba" />
          <rect
            x="-50"
            y="-6"
            width="100"
            height="67"
            rx="7"
            fill="#dbad65"
            stroke="#8b704e"
            strokeWidth="3"
          />
          <path
            d="M-56-7C-56-87 56-87 56-7Z"
            fill="#6f9583"
            stroke="#4d6e5b"
            strokeWidth="3"
          />
          <path
            d="M-55-8C-54-35-38-63-17-67 6-75 32-61 47-34"
            fill="none"
            stroke="#f8f7e9"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d="M0-68C-13-53-16-25-10-8"
            fill="none"
            stroke="#a5bd9d"
            strokeWidth="4"
          />
          <path
            d="M14-48 63-82 75-63 25-30Z"
            fill="#bd7753"
            stroke="#76533e"
            strokeWidth="3"
          />
          <path
            d="M63-82 71-87 83-68 75-63Z"
            fill="#e9bd62"
            stroke="#76533e"
            strokeWidth="3"
          />
          <path
            d="M-16 60V28Q0 11 16 28V60"
            fill="#315a46"
            stroke="#fff1d4"
            strokeWidth="4"
          />
          <rect x="-39" y="9" width="15" height="24" rx="3" fill="#f8d67e" />
          <rect x="24" y="9" width="15" height="24" rx="3" fill="#f8d67e" />
          <path
            d="M-59 62Q-39 54-23 62M26 62Q45 54 61 62"
            stroke="#fffdf4"
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
          />
        </g>
        <Cabin x={492} y={296} scale={1.12} />
        <g transform="translate(511 157)">
          <path d="M0 0V-43" stroke="#76553e" strokeWidth="4" />
          <path d="M0-43 41-35 0-20Z" fill="#b94535" />
          <circle cy="-45" r="4" fill="#e9bd62" />
        </g>
        <Tree x={96} y={409} scale={1.2} />
        <Tree x={353} y={380} scale={0.8} />
        <Tree x={631} y={370} scale={0.68} />
        <Cabin x={217} y={427} scale={0.86} color="#aa8056" barn />
        <Deer x={320} y={468} scale={0.95} red />
        <Deer x={354} y={501} scale={0.7} />
        <g transform="translate(791 435)">
          <ellipse cx="12" cy="53" rx="91" ry="16" fill="#dce1c9" />
          <path
            d="M-75 22Q-65 42-37 43H58Q83 43 88 21"
            fill="none"
            stroke="#a57a44"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path d="M-43 16V38M45 17V38" stroke="#a57a44" strokeWidth="6" />
          <path
            d="M-73-40Q-67-14-44-18L58-19Q70-19 78-44L91-41Q82 19 45 21H-36Q-66 19-73-40Z"
            fill="#b94535"
            stroke="#8e4937"
            strokeWidth="3"
          />
          <path
            d="M-55-3Q-5 10 58-2"
            fill="none"
            stroke="#e9bd62"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M-36-19Q-59-78-28-89-11-91 0-76L26-26"
            fill="#d3a65e"
            stroke="#9c7950"
            strokeWidth="3"
          />
          <path
            d="M-29-88-20-102-10-93-2-102 5-88-3-77"
            fill="#d3a65e"
            stroke="#9c7950"
            strokeWidth="3"
          />
          <rect
            x="5"
            y="-63"
            width="40"
            height="43"
            rx="3"
            fill="#4f7d5b"
            stroke="#315a46"
            strokeWidth="2"
          />
          <path d="M24-62V-21M6-49H45" stroke="#f6e0ab" strokeWidth="7" />
          <rect
            x="35"
            y="-49"
            width="29"
            height="29"
            rx="3"
            fill="#e9bd62"
            stroke="#bf9450"
            strokeWidth="2"
          />
          <path d="M49-47V-21" stroke="#b94535" strokeWidth="6" />
          <path
            d="M24-64C3-64 7-84 18-75L24-64C25-86 45-77 24-64"
            fill="none"
            stroke="#f6e0ab"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
        <Tree x={918} y={436} scale={1.3} />
        <Tree x={92} y={531} scale={1.15} />
        <Tree x={422} y={523} scale={0.83} />
        <Tree x={590} y={530} scale={1.25} />
        <Tree x={950} y={549} scale={1.12} />
        <g transform="translate(686 423)">
          <ellipse cy="31" rx="23" ry="6" fill="#d5dcc7" />
          <circle
            cy="13"
            r="21"
            fill="#fdfcf1"
            stroke="#d1d6be"
            strokeWidth="2"
          />
          <circle
            cy="-15"
            r="15"
            fill="#fffdf4"
            stroke="#d1d6be"
            strokeWidth="2"
          />
          <path
            d="M-18-25H18M-11-27V-43H11V-27"
            stroke="#315a46"
            strokeWidth="5"
            fill="#315a46"
          />
          <path
            d="M-13-1Q0 7 14-1M8 4V22"
            fill="none"
            stroke="#b94535"
            strokeWidth="6"
          />
          <circle cx="-5" cy="-17" r="2" fill="#443629" />
          <circle cx="5" cy="-17" r="2" fill="#443629" />
          <path d="M-1-12 16-9-1-7" fill="#ce854c" />
          <circle cy="13" r="2" fill="#443629" />
          <circle cy="23" r="2" fill="#443629" />
        </g>
        <g transform="translate(529 490)">
          <path
            d="M0 43V-11Q0-28 17-28T34-11"
            stroke="#fffdf5"
            strokeWidth="14"
            fill="none"
          />
          <path
            d="M0 33V22M0 7V-4M5-22 13-27M26-25 33-16"
            stroke="#b94535"
            strokeWidth="14"
            fill="none"
          />
        </g>
        <path
          d="M0 24Q251 95 501 26T1000 31"
          stroke="#6f856b"
          strokeWidth="2.5"
          fill="none"
        />
        {[
          45, 105, 165, 225, 285, 345, 405, 465, 525, 585, 645, 705, 765, 825,
          885, 945,
        ].map((x, i) => {
          const y =
            i < 8
              ? 26 + Math.sin((x / 500) * Math.PI) * 32
              : 23 - Math.sin(((x - 500) / 500) * Math.PI) * 22;
          return (
            <g key={x}>
              <path
                d={"M" + x + " " + y + "v9"}
                stroke="#6f856b"
                strokeWidth="2"
              />
              <ellipse
                cx={x}
                cy={y + 14}
                rx="5"
                ry="7"
                fill={
                  i % 3 === 0 ? "#b94535" : i % 3 === 1 ? "#e9bd62" : "#6c9778"
                }
              />
            </g>
          );
        })}
        <rect
          width="1000"
          height="590"
          fill={"url(#" + uid + "-snow)"}
          pointerEvents="none"
        />
        {sky && (
          <g
            className="exp-constellation"
            stroke="#a97634"
            fill="#fff5ce"
            strokeWidth="2.5"
          >
            <path
              d="M390 111 433 78 476 111 519 76 562 107"
              fill="none"
              strokeDasharray="5 6"
            />
            {[
              [390, 111],
              [433, 78],
              [476, 111],
              [519, 76],
              [562, 107],
            ].map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r="6" />
                <path
                  d={
                    "M" +
                    x +
                    " " +
                    (y - 13) +
                    "v26M" +
                    (x - 13) +
                    " " +
                    y +
                    "h26"
                  }
                  strokeWidth="1.5"
                />
              </g>
            ))}
          </g>
        )}
      </svg>
      <div className="exp-map-caption">
        <Trees size={18} />
        <span>A little village at the top of the world</span>
      </div>
      {places.map((place) => (
        <button
          key={place.id}
          className={
            "exp-map-pin " + (selected === place.id ? "is-selected" : "")
          }
          style={{ left: place.x + "%", top: place.y + "%" }}
          onClick={() => onSelect(place.id)}
          aria-label={"Explore " + place.title}
          aria-pressed={selected === place.id}
        >
          <span>{place.number}</span>
          <strong>{place.title}</strong>
        </button>
      ))}
    </div>
  );
}

function downloadPostcard(greeting: string) {
  const safeGreeting = greeting
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000"><defs><pattern id="p" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M0 0H60V60H0Z" fill="#fbf4e5"/><circle cx="14" cy="16" r="1" fill="#d6c5a6"/></pattern></defs><rect width="1600" height="1000" fill="url(#p)"/><rect x="32" y="32" width="1536" height="936" rx="16" fill="none" stroke="#b94535" stroke-width="12" stroke-dasharray="38 18"/><rect x="60" y="60" width="1480" height="880" rx="12" fill="none" stroke="#315a46" stroke-width="2"/><path d="M100 770Q360 630 800 790T1500 738V900H100Z" fill="#dfe7d2"/><path d="M100 836Q550 750 950 847T1500 820V920H100Z" fill="#fffdf4"/><g transform="translate(800 290)"><path d="M-118-10H118V145H-118Z" fill="#b94535" stroke="#744b3b" stroke-width="5"/><path d="M-145-10 0-130 145-10Q120 8 98-9 70 12 43-8 14 11-14-8-40 11-68-8-94 10-117-9-135 4-145-10Z" fill="#fffdf4" stroke="#d4cfb4" stroke-width="3"/><rect x="-85" y="28" width="45" height="52" rx="4" fill="#e9bd62" stroke="#f9e8c8" stroke-width="7"/><rect x="40" y="28" width="45" height="52" rx="4" fill="#e9bd62" stroke="#f9e8c8" stroke-width="7"/><path d="M-22 145V76Q0 50 22 76V145" fill="#315a46" stroke="#f9e8c8" stroke-width="5"/><circle cy="-50" r="21" fill="#e9bd62"/><path d="M0-71V-29M-21-50H21" stroke="#fff5d5" stroke-width="5"/></g><g fill="#315a46"><path d="M230 590 145 808H315ZM1370 580 1285 808H1455Z"/><path d="M348 676 285 845H411ZM1238 680 1175 849H1301Z"/></g><g fill="#fffdf4"><path d="M230 590 193 686Q229 699 267 686ZM1370 580 1333 676Q1370 689 1407 676Z"/></g><text x="800" y="150" fill="#315a46" text-anchor="middle" font-family="Georgia,serif" font-size="36" font-style="italic">A merry little hello from the North Pole</text><text x="800" y="570" fill="#443629" text-anchor="middle" font-family="Georgia,serif" font-size="72">' +
    safeGreeting +
    '</text><text x="800" y="644" fill="#765f49" text-anchor="middle" font-family="Arial,sans-serif" font-size="28">Wishing you warm hearts and snowy adventures.</text><text x="800" y="854" fill="#315a46" text-anchor="middle" font-family="Georgia,serif" font-size="34">With love, from SleighSignal</text><g fill="#b94535"><circle cx="143" cy="124" r="8"/><circle cx="1457" cy="124" r="8"/><circle cx="145" cy="882" r="8"/><circle cx="1455" cy="882" r="8"/></g></svg>';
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
            <Trees size={19} /> Welcome to the North Pole
          </p>
          <h1 id="village-title">
            Make yourself <em>at home.</em>
          </h1>
          <p>
            Follow a snowy path. Find a friendly face. There’s a little
            Christmas in every corner.
          </p>
        </div>
        <div className="exp-heading-doodle" aria-hidden="true">
          <svg viewBox="0 0 110 100">
            <path
              d="M39 78V47M68 79V47"
              stroke="#9c7650"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path d="M16 51 53 10 92 51ZM21 69 54 34 87 69Z" fill="#315a46" />
            <path d="M27 39 53 10 79 39Q55 49 27 39" fill="#fffaf0" />
            <path
              d="m86 7 4 9 10 1-8 7 2 10-8-5-9 5 2-10-8-7 10-1Z"
              fill="#e9bd62"
            />
            <circle cx="42" cy="58" r="4" fill="#b94535" />
            <circle cx="66" cy="48" r="4" fill="#e9bd62" />
            <path
              d="M11 84Q50 74 96 84"
              stroke="#c6b68f"
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
      <div className="exp-village-board">
        <VillageScene
          selected={selected}
          onSelect={select}
          sky={selected === "observatory" && expanded}
        />
        <p className="exp-village-invitation">
          <span aria-hidden="true">✳</span> Pick a little place to visit
        </p>
        <nav className="exp-village-nav" aria-label="Village places">
          {places.map((p) => {
            const PlaceIcon = p.icon;
            return (
              <button
                key={p.id}
                onClick={() => select(p.id)}
                className={selected === p.id ? "is-selected" : ""}
                aria-pressed={selected === p.id}
              >
                <PlaceIcon size={24} strokeWidth={1.8} />
                <span>{p.title}</span>
                <ChevronRight size={17} />
              </button>
            );
          })}
        </nav>
      </div>
      <aside className="exp-place-panel" aria-labelledby="place-title">
        <div className="exp-place-introduction">
          <div className="exp-place-icon">
            <Icon size={36} strokeWidth={1.7} />
          </div>
          <p className="exp-eyebrow">{place.tag}</p>
          <h2 id="place-title">{place.title}</h2>
          <p className="exp-place-label">{place.label}</p>
        </div>
        <div className="exp-place-story">
          <p className="exp-place-description">{place.description}</p>
          <p className="exp-place-note">
            <Sparkles size={19} />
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
          >
            {expanded ? "Close this little extra" : place.button}
            <ArrowRight size={18} />
          </button>
          {expanded && selected === "reindeer" && (
            <div className="exp-reindeer-list">
              {reindeer.map(([name, bio], i) => (
                <div key={name}>
                  <span className={i === 8 ? "exp-rudolph" : ""}>
                    <Heart size={19} fill="currentColor" />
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
              <Sparkles size={24} />
              <h3>Look for a W in the sky</h3>
              <p>
                Five bright stars in Cassiopeia make a lovely W shape. We’ve
                drawn a little guide above — see if you can find it on your next
                clear night.
              </p>
              <a
                href="https://science.nasa.gov/photojournal/a-royal-celebration/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Take a closer look with NASA <ArrowUpRight size={16} />
              </a>
            </div>
          )}
          {expanded && selected === "post" && (
            <div className="exp-postcard-options">
              <label htmlFor="postcard-greeting">
                Choose a little greeting
              </label>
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
                <Download size={18} />
                Download your postcard
              </button>
              <p role="status">
                {downloaded
                  ? "Your postcard is ready. Look in your downloads!"
                  : "A picture to save or print, made right here on your device."}
              </p>
            </div>
          )}
        </div>
      </aside>
      <p className="exp-village-footnote">
        Our own make-believe corner of the North Pole. You’re always welcome
        here.
      </p>
    </section>
  );
}
