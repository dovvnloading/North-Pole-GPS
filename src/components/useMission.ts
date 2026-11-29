import { useCallback, useEffect, useRef, useState } from "react";
import { RETURN_TIME, PREVIEW_TIME } from "../core/mission";
import {
  changeRehearsalSpeed,
  sampleRehearsal,
  seekRehearsal,
  startRehearsalAt,
  toggleRehearsal,
  type RehearsalClock,
} from "../core/clock";

export type TimeMode = "current" | "rehearsal";

export function useMissionClock() {
  const mode = useRef<TimeMode>("current");
  const virtual = useRef<RehearsalClock>({
    epoch: PREVIEW_TIME,
    monotonicAt: performance.now(),
    speed: 60,
    playing: false,
  });
  const [snapshot, setSnapshot] = useState(() => ({
    now: Date.now(),
    mode: "current" as TimeMode,
    epoch: PREVIEW_TIME,
    playing: false,
    speed: 60,
  }));
  const publish = useCallback(() => {
    const monotonicNow = performance.now();
    const epoch = sampleRehearsal(virtual.current, monotonicNow);
    if (epoch >= RETURN_TIME && virtual.current.playing)
      virtual.current = {
        ...virtual.current,
        epoch: RETURN_TIME,
        monotonicAt: monotonicNow,
        playing: false,
      };
    setSnapshot({
      now: Date.now(),
      mode: mode.current,
      epoch,
      playing: virtual.current.playing,
      speed: virtual.current.speed,
    });
  }, []);
  useEffect(() => {
    // One semantic UI tick per second. The renderer owns smooth animation;
    // hidden documents do no React work and catch up from the anchor on return.
    const update = () => {
      if (!document.hidden) publish();
    };
    const timer = window.setInterval(update, 1000);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("focus", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("focus", update);
    };
  }, [publish]);
  const seek = (value: number) => {
    virtual.current = seekRehearsal(virtual.current, value, performance.now());
    publish();
  };
  const startRehearsal = (value = PREVIEW_TIME) => {
    virtual.current = startRehearsalAt(
      value,
      performance.now(),
      virtual.current.speed,
    );
    mode.current = "rehearsal";
    publish();
  };
  const togglePlay = () => {
    if (mode.current !== "rehearsal") return;
    const now = performance.now();
    // The anchor may have reached the end between visible UI ticks.
    if (sampleRehearsal(virtual.current, now) >= RETURN_TIME)
      virtual.current = {
        ...virtual.current,
        epoch: RETURN_TIME,
        monotonicAt: now,
        playing: false,
      };
    virtual.current = toggleRehearsal(virtual.current, now);
    publish();
  };
  const changeSpeed = (value: number) => {
    virtual.current = changeRehearsalSpeed(
      virtual.current,
      value,
      performance.now(),
    );
    publish();
  };
  const returnToCurrent = () => {
    const now = performance.now();
    virtual.current = {
      ...virtual.current,
      epoch: sampleRehearsal(virtual.current, now),
      monotonicAt: now,
      playing: false,
    };
    mode.current = "current";
    publish();
  };
  return {
    ...snapshot,
    epoch: snapshot.mode === "current" ? snapshot.now : snapshot.epoch,
    startRehearsal,
    togglePlay,
    changeSpeed,
    seek,
    returnToCurrent,
  };
}

export function useStoredSetting<T>(
  key: string,
  initial: T,
  validate: (v: unknown) => v is T,
) {
  const [value, setValue] = useState<T>(() => {
    try {
      const v = JSON.parse(
        localStorage.getItem(`sleighsignal:${key}`) || "null",
      );
      return validate(v) ? v : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(`sleighsignal:${key}`, JSON.stringify(value));
    } catch {
      /* Preferences remain in memory when storage is unavailable. */
    }
  }, [key, value]);
  return [value, setValue] as const;
}
