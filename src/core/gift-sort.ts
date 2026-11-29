export type Destination = "aurora" | "midnight" | "starlight";
export const DESTINATION_NAMES: Record<Destination, string> = {
  aurora: "Snowflake",
  midnight: "Moon",
  starlight: "Star",
};

export type GiftRound = {
  status: "ready" | "playing" | "delivering" | "paused" | "finished";
  index: number;
  score: number;
  feedback: string;
  lastCorrect: boolean | null;
  retriedGift: boolean;
  sequence: Destination[];
};

export function createRound(playing = false): GiftRound {
  const sequence: Destination[] = [
    "aurora",
    "midnight",
    "starlight",
    "aurora",
    "midnight",
    "starlight",
    "aurora",
    "midnight",
    "starlight",
    "aurora",
    "midnight",
    "starlight",
  ];
  if (playing) {
    for (let index = sequence.length - 1; index > 0; index--) {
      const swap = Math.floor(Math.random() * (index + 1));
      [sequence[index], sequence[swap]] = [sequence[swap], sequence[index]];
    }
  }
  return {
    status: playing ? "playing" : "ready",
    index: 0,
    score: 0,
    feedback: "",
    lastCorrect: null,
    retriedGift: false,
    sequence,
  };
}

export function sortGift(round: GiftRound, answer: Destination): GiftRound {
  // Delivery is a short, explicit state so rapid clicks cannot skip a gift.
  if (round.status !== "playing") return round;
  const target = round.sequence[round.index];
  if (answer !== target) {
    return {
      ...round,
      lastCorrect: false,
      retriedGift: true,
      feedback: `Try the ${DESTINATION_NAMES[target].toLowerCase()} bag.`,
    };
  }
  const points = round.retriedGift ? 50 : 100;
  return {
    ...round,
    status: "delivering",
    index: round.index + 1,
    score: round.score + points,
    lastCorrect: true,
    retriedGift: false,
    feedback: `+${points} points`,
  };
}

export function completeDelivery(round: GiftRound): GiftRound {
  if (round.status !== "delivering") return round;
  return {
    ...round,
    status: round.index === round.sequence.length ? "finished" : "playing",
    feedback: round.index === round.sequence.length ? "" : round.feedback,
  };
}

export function toggleRoundPause(round: GiftRound): GiftRound {
  if (round.status === "playing" || round.status === "delivering") {
    return { ...round, status: "paused" };
  }
  if (round.status === "paused") {
    return {
      ...round,
      status: round.index === round.sequence.length ? "finished" : "playing",
    };
  }
  return round;
}
