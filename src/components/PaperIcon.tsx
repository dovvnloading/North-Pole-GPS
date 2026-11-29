import type { ReactNode } from "react";
import "../styles/paper-icons.css";

export type PaperIconName =
  | "compass"
  | "sleigh"
  | "village"
  | "passport"
  | "gift"
  | "star"
  | "letter"
  | "reindeer"
  | "tree"
  | "globe"
  | "mitten"
  | "bell";

const pine = "#284b40";
const red = "#a54636";
const gold = "#c8a25d";
const paper = "#fffaf0";
const sage = "#8caa91";

// A small family of cut-paper silhouettes. Broad shapes remain readable in
// navigation; the inset lines and irregular edges reveal themselves at 48px.
const artwork: Record<PaperIconName, ReactNode> = {
  compass: (
    <>
      <path
        d="M24 4 33 6 40 13 44 23 41 33 34 41 24 44 14 41 6 33 4 23 8 13 15 6Z"
        fill={gold}
      />
      <path
        d="M24 8 32 10 38 16 40 24 37 32 31 38 23 40 15 37 10 31 8 23 11 15 17 10Z"
        fill={paper}
      />
      <path d="M29 12 28 28 12 35 19 19Z" fill={red} />
      <path d="M29 12 28 28 12 35 24 24Z" fill={pine} />
      <circle cx="24" cy="24" r="2.5" fill={paper} />
      <path d="M24 9v3M36 24h3M24 36v3M9 24h3" stroke={gold} strokeWidth="2" />
    </>
  ),
  sleigh: (
    <>
      <path
        d="M7 23 12 25 14 17 28 18 31 26 37 24 39 19 43 20 40 33 13 34 7 30Z"
        fill={red}
      />
      <path d="M15 20 28 21 30 26 14 26Z" fill={paper} />
      <path d="M17 10 27 9 29 20 17 21Z" fill={pine} />
      <path d="m20 10 3-.4 1.5 11-3 .2Z" fill={gold} />
      <path d="M7 11 16 13 15 24 6 22Z" fill={gold} />
      <path d="m11 12 2 .5-1 11-2-.5Z" fill={paper} />
      <path
        d="m16 33-1 6m18-7-1 7M6 38q0 4 6 4h25q6 0 7-5"
        stroke={pine}
        strokeWidth="3"
        fill="none"
      />
      <path d="M16 30h17" stroke={gold} strokeWidth="1.5" />
    </>
  ),
  village: (
    <>
      <path d="M4 35 10 15 16 35Z" fill={pine} />
      <path d="m10 15-3 11 3-2 4 3Z" fill={paper} />
      <path d="M14 22 27 11 41 23 40 41 14 41Z" fill={red} />
      <path d="M11 23 27 8 44 23l-5 2-12-11-12 11Z" fill={paper} />
      <path d="M33 9h5v11l-5-5Z" fill={pine} />
      <path d="M30 26h7v7h-7Z" fill={gold} />
      <path d="M18 27h7v14h-7Z" fill={pine} />
      <path d="M33.5 26v7M30 29.5h7" stroke={paper} strokeWidth="1.5" />
      <path d="M9 41q16-2 34 0" stroke={paper} strokeWidth="3" fill="none" />
      <circle cx="23" cy="34" r="1" fill={gold} />
    </>
  ),
  passport: (
    <>
      <path d="M10 6 35 4q4 0 4 4v32q0 3-4 3L9 44 7 40V10Z" fill={pine} />
      <path d="M11 8 14 7v34l-4 1Z" fill={sage} />
      <path
        d="m17 10 17-1v28l-17 1"
        stroke={gold}
        strokeWidth="1.3"
        fill="none"
      />
      <circle cx="25" cy="22" r="7" fill={gold} />
      <path
        d="M18 22h14m-7-7q-6 7 0 14 6-7 0-14Z"
        stroke={pine}
        strokeWidth="1.4"
        fill="none"
      />
      <path d="M21 33h8" stroke={gold} strokeWidth="1.8" />
      <path d="m38 10 5 1-1 8-4-2Z" fill={red} />
    </>
  ),
  gift: (
    <>
      <path d="M8 19 40 18 39 42 9 43Z" fill={red} />
      <path d="M6 15 42 14 43 22 6 23Z" fill={red} />
      <path d="m22 15 6-.2-.5 27.5-6 .3Z" fill={gold} />
      <path d="M7 22 40 21" stroke="#762e29" strokeWidth="1.3" />
      <path
        d="M24 15C6 18 8 3 16 7q5 2 8 8ZM24 15C43 17 40 2 32 7q-5 2-8 8Z"
        fill={gold}
      />
      <path d="m14 10 10 5 10-5" stroke={paper} strokeWidth="1.4" fill="none" />
      <path d="m33 27 5 1-2 7-5-2Z" fill={paper} />
    </>
  ),
  star: (
    <>
      <path
        d="m23 4 7 13 14 3-10 10 2 15-13-7-13 6 2-15L2 19l15-2Z"
        fill={gold}
      />
      <path d="m23 4 1 22 12 19-13-7-13 6 14-18L2 19l15-2Z" fill="#b48c49" />
      <path d="m23 12 4 10 10 1-8 6 2 10-8-5-8 4 2-10-7-6 10-1Z" fill={gold} />
      <path d="m23 13 1 13 10-2" stroke={paper} strokeWidth="1.4" fill="none" />
    </>
  ),
  letter: (
    <>
      <path d="m4 13 39-2 2 29-39 2Z" fill={gold} />
      <path d="m6 15 35-2 2 25-35 2Z" fill={paper} />
      <path
        d="m6 15 19 14 16-16M8 39l13-14m7 0 15 13"
        stroke={gold}
        strokeWidth="1.7"
        fill="none"
      />
      <path d="m25 24 5 2 1 5-4 5-5-1-3-5 2-4Z" fill={red} />
      <path
        d="m25 27 1 2 3 .5-2 1.5.5 3-2.5-1.5-2 1 .5-2.5-2-1.5 2.5-.5Z"
        fill={paper}
      />
    </>
  ),
  reindeer: (
    <>
      <path
        d="m16 22-5-9 1-9m-1 9-6-3V5m6 10-6 2m27 5 5-9-1-9m1 9 6-3V5m-6 10 6 2"
        stroke={pine}
        strokeWidth="3"
        fill="none"
      />
      <path d="M17 20 9 18q-3 8 7 9m16-7 8-2q3 8-7 9" fill={gold} />
      <path d="M15 24q2-7 9-7t10 7l-2 12q-7 12-15 0Z" fill={gold} />
      <path d="M18 31q6-5 12 0l1 5q-7 10-14 0Z" fill={paper} />
      <circle cx="19" cy="27" r="1.6" fill={pine} />
      <circle cx="29" cy="27" r="1.6" fill={pine} />
      <ellipse cx="24" cy="33" rx="4" ry="3" fill={red} />
      <path d="m18 41 13-1-1 4-11 1Z" fill={red} />
    </>
  ),
  tree: (
    <>
      <path d="m21 33 7-.5 1 12h-8Z" fill={gold} />
      <path d="m24 4 10 16-5-1 12 20-34 1 12-20-6 1Z" fill={pine} />
      <path d="m24 4 10 16-10-4-11 5Z" fill={sage} />
      <path d="m24 6 5 8-5-2-6 4Z" fill={paper} />
      <path d="m14 32 10-3 12 4" stroke={gold} strokeWidth="1.7" fill="none" />
      <circle cx="25" cy="23" r="2.3" fill={red} />
      <circle cx="18" cy="34" r="2.2" fill={red} />
      <circle cx="31" cy="35" r="1.8" fill={paper} />
    </>
  ),
  globe: (
    <>
      <path
        d="m12 5-5 8-2 12 5 12 9 6 13-1 10-8"
        stroke={gold}
        strokeWidth="3"
        fill="none"
      />
      <path d="M24 40v5m-7 0h14" stroke={pine} strokeWidth="3" />
      <circle cx="25" cy="23" r="17" fill={paper} />
      <path
        d="m12 13 7-5 5-1 3 6-5 5-1 7-4 2-1-5-5-2Zm12 14 4-4 6 2 3 6-5 5-3-2-1-4Zm11-15 5 5 2 7-4-1-4-5Z"
        fill={sage}
      />
      <circle
        cx="25"
        cy="23"
        r="17"
        stroke={pine}
        strokeWidth="1.6"
        fill="none"
      />
      <path
        d="M9 24q16 6 32 0M24 6q-10 17 0 34"
        stroke={pine}
        strokeWidth="1"
        opacity=".35"
        fill="none"
      />
    </>
  ),
  mitten: (
    <>
      <path
        d="M14 35 9 23q-3-7 2-9 4-1 8 7l-1-11q0-7 8-7 10 0 11 9l2 14q1 8-6 12Z"
        fill={red}
      />
      <path d="m13 33 22-3 4 11-23 4Z" fill={paper} />
      <path
        d="m17 37 1 5m5-6 1 5m5-6 1 5m4-6 1 5"
        stroke={gold}
        strokeWidth="1.5"
      />
      <path
        d="m27 11 1 12m-6-9 11 7m-12 0 12-7"
        stroke={paper}
        strokeWidth="1.8"
        fill="none"
      />
    </>
  ),
  bell: (
    <>
      <path
        d="M20 10q-1-8 4-8t4 8"
        stroke={pine}
        strokeWidth="2.6"
        fill="none"
      />
      <path d="M13 19q0-10 11-10t12 11l1 11 5 5-36 1 5-6Z" fill={gold} />
      <path
        d="M15 31 16 20q0-7 5-8"
        stroke={paper}
        strokeWidth="2"
        fill="none"
      />
      <path d="m7 35 34-1 1 4-36 1Z" fill={pine} />
      <path d="M19 40h11q-1 6-6 6t-5-6Z" fill={gold} />
      <path
        d="M23 11q-10 2-11-4 8-4 12 2 5-7 12-3-1 7-11 5l6 10-6-2-3-7Z"
        fill={red}
      />
    </>
  ),
};

export default function PaperIcon({
  name,
  size = 32,
  className = "",
}: {
  name: PaperIconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={`paper-icon paper-icon--${name}${className ? ` ${className}` : ""}`}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {artwork[name]}
    </svg>
  );
}
