import { describe, expect, it } from "vitest";
import {
  completeDelivery,
  createRound,
  sortGift,
  toggleRoundPause,
  type GiftRound,
} from "../src/core/gift-sort";

const playingRound = (): GiftRound => ({ ...createRound(), status: "playing" });

describe("Gift Sort learning and delivery", () => {
  it("keeps a wrongly matched gift available and supplies its matching symbol", () => {
    const initial = playingRound();
    const retry = sortGift(initial, "midnight");
    expect(retry.index).toBe(0);
    expect(retry.score).toBe(0);
    expect(retry.status).toBe("playing");
    expect(retry.feedback).toContain("snowflake");
    expect(initial.retriedGift).toBe(false);
    expect(retry.retriedGift).toBe(true);
  });

  it("awards points once after any number of retries and then advances", () => {
    let round = sortGift(playingRound(), "midnight");
    round = sortGift(round, "starlight");
    round = sortGift(round, "aurora");
    expect(round.index).toBe(1);
    expect(round.score).toBe(50);
    expect(round.status).toBe("delivering");
    expect(round.retriedGift).toBe(false);
    expect(sortGift(round, "midnight")).toBe(round);
    round = completeDelivery(round);
    expect(sortGift(round, "midnight").score).toBe(150);
  });

  it("ignores a rapid second submission while the first parcel is being delivered", () => {
    const delivered = sortGift(playingRound(), "aurora");
    expect(delivered.score).toBe(100);
    expect(sortGift(delivered, "midnight")).toBe(delivered);
    expect(sortGift(delivered, "aurora")).toBe(delivered);
  });

  it("does not accept answers before starting or while paused", () => {
    const ready = createRound();
    expect(sortGift(ready, "aurora")).toBe(ready);
    const paused = toggleRoundPause(playingRound());
    expect(sortGift(paused, "aurora")).toBe(paused);
    expect(toggleRoundPause(paused).status).toBe("playing");
  });

  it("can pause during delivery without losing or awarding the gift twice", () => {
    const paused = toggleRoundPause(sortGift(playingRound(), "aurora"));
    expect(completeDelivery(paused)).toBe(paused);
    const resumed = toggleRoundPause(paused);
    expect(resumed.status).toBe("playing");
    expect(resumed.index).toBe(1);
    expect(resumed.score).toBe(100);
  });

  it("finishes after twelve packed gifts and accepts no further input", () => {
    let round = playingRound();
    for (const destination of round.sequence) {
      round = completeDelivery(sortGift(round, destination));
    }
    expect(round.status).toBe("finished");
    expect(round.index).toBe(12);
    expect(round.score).toBe(1200);
    expect(sortGift(round, "aurora")).toBe(round);
    expect(toggleRoundPause(round)).toBe(round);
  });

  it("resumes a pause during the final delivery into the completed result", () => {
    let round = playingRound();
    for (const destination of round.sequence.slice(0, 11)) {
      round = completeDelivery(sortGift(round, destination));
    }
    round = toggleRoundPause(sortGift(round, round.sequence[11]));
    expect(round.status).toBe("paused");
    expect(toggleRoundPause(round).status).toBe("finished");
  });

  it("starts each shuffled round with exactly four of each symbol", () => {
    const round = createRound(true);
    expect(round.status).toBe("playing");
    for (const destination of ["aurora", "midnight", "starlight"]) {
      expect(
        round.sequence.filter((item) => item === destination),
      ).toHaveLength(4);
    }
  });
});
