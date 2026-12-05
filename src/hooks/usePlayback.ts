import { useCallback, useEffect, useRef, useState } from "react";

type FrameUpdate = number | ((index: number) => number | void);

export function usePlayback({
  min = 0,
  max = 1,
  step = 0.01,
  speed = 0.25,
  interval,
}: {
  min?: number;
  max?: number;
  step?: number;
  speed?: number;
  interval?: number;
}) {
  const [value, setValue] = useState(min);
  const [playing, setPlaying] = useState(false);
  const [direction, setDirection] = useState<1 | -1>(1);
  const frame = useRef<number | null>(null);
  const last = useRef<number | null>(null);
  const updater = useRef<FrameUpdate>(undefined);
  const cursor = useRef(min);

  const stop = useCallback(() => {
    setPlaying(false);
    if (frame.current !== null && interval === undefined)
      cancelAnimationFrame(frame.current);
    if (frame.current !== null && interval !== undefined)
      window.clearInterval(frame.current);
    frame.current = null;
    last.current = null;
  }, [interval]);

  const play = useCallback(
    (onFrame?: FrameUpdate, nextDirection: 1 | -1 = direction) => {
      updater.current = onFrame;
      cursor.current = value;
      if (onFrame) stop();
      setDirection(nextDirection);
      setPlaying(true);
    },
    [direction, stop, value],
  );

  useEffect(() => {
    if (!playing) return;
    if (interval !== undefined) {
      frame.current = window.setInterval(() => {
        if (updater.current) {
          const current = cursor.current;
          const next =
            typeof updater.current === "function"
              ? updater.current(current)
              : updater.current;
          if (typeof next === "number") {
            cursor.current = next;
            if (typeof updater.current !== "function") setValue(next);
          } else {
            cursor.current = current + 1;
          }
        }
      }, interval);
      return () => {
        if (frame.current !== null) window.clearInterval(frame.current);
        frame.current = null;
      };
    }
    const tick = (time: number) => {
      if (last.current === null) last.current = time;
      const delta = Math.min(64, time - last.current) / 1000;
      last.current = time;
      if (updater.current) {
        const current = cursor.current;
        const next =
          typeof updater.current === "function"
            ? updater.current(current)
            : updater.current;
        if (typeof next === "number") {
          cursor.current = next;
          if (typeof updater.current !== "function") setValue(next);
        } else {
          cursor.current = current + 1;
        }
      } else {
        setValue((current) => {
          const next = current + direction * speed * delta;
          if (next >= max) {
            setDirection(-1);
            return max;
          }
          if (next <= min) {
            setDirection(1);
            return min;
          }
          return next;
        });
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;
      last.current = null;
    };
  }, [playing, direction, speed, min, max, interval, updater]);

  const reset = useCallback(() => {
    stop();
    setValue(min);
    setDirection(1);
    cursor.current = min;
    updater.current = undefined;
  }, [min, stop]);

  const nudge = useCallback(
    (amount: number) => {
      stop();
      setValue((current) =>
        Math.min(max, Math.max(min, current + amount * step)),
      );
    },
    [max, min, step, stop],
  );

  return { value, setValue, playing, direction, play, stop, reset, nudge };
}
