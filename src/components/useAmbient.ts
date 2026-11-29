import { useEffect, useRef, useState } from "react";

// A tiny original bell soundscape. All sound is synthesized locally after a click.
export function useAmbient() {
  const [enabled, setEnabled] = useState(false);
  const context = useRef<AudioContext | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const index = useRef(0);
  const requested = useRef(false);
  const activation = useRef(0);
  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    void context.current?.suspend();
  };
  const play = (ctx: AudioContext) => {
    if (document.hidden || ctx.state !== "running" || !requested.current)
      return;
    const notes = [659.25, 880, 987.77, 783.99, 659.25, 523.25, 587.33, 783.99];
    const frequency = notes[index.current++ % notes.length];
    [1, 2.01, 3.99].forEach((partial, i) => {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency * partial;
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(
        0.025 / (i + 1),
        ctx.currentTime + 0.01,
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.7);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start();
      oscillator.stop(ctx.currentTime + 2.8);
      oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();
      };
    });
  };
  const toggle = async () => {
    requested.current = !requested.current;
    const generation = ++activation.current;
    if (!requested.current) {
      stop();
      setEnabled(false);
      return;
    }
    try {
      const ctx =
        context.current && context.current.state !== "closed"
          ? context.current
          : new AudioContext();
      context.current = ctx;
      await ctx.resume();
      if (generation !== activation.current || !requested.current) return;
      if (timer.current) clearInterval(timer.current);
      play(ctx);
      timer.current = setInterval(() => play(ctx), 1900);
      setEnabled(true);
    } catch {
      if (generation === activation.current) {
        requested.current = false;
        stop();
        setEnabled(false);
      }
    }
  };
  useEffect(
    () => () => {
      requested.current = false;
      activation.current++;
      stop();
      void context.current?.close();
    },
    [],
  );
  return { enabled, toggle };
}
