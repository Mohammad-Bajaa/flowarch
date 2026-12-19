import { useCallback, useEffect, useRef, useState } from "react";
import { durationOf, evaluateTimeline, stepStart } from "./evaluate";
import type { ScenarioVariant } from "../scenarios/model";

export function usePlayback(variant: ScenarioVariant) {
  const duration = durationOf(variant);
  const [timeMs, setTimeMs] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [pausedStep, setPausedStep] = useState<number | undefined>(0);
  const clock = useRef(0);
  const seek = useCallback(
    (time: number) => {
      clock.current = Math.min(duration, Math.max(0, time));
      setTimeMs(clock.current);
      setPlaying(false);
      setPausedStep(undefined);
    },
    [duration],
  );
  useEffect(() => {
    if (!playing) return;
    let request = 0;
    let previous: number | undefined;
    let lastPaint = 0;
    const tick = (now: number) => {
      // Start a fresh wall-clock anchor after pause, speed changes or tab visibility changes.
      if (previous !== undefined)
        clock.current = Math.min(
          duration,
          clock.current + (now - previous) * speed,
        );
      previous = now;
      if (now - lastPaint >= 1000 / 30 || clock.current >= duration) {
        setTimeMs(clock.current);
        lastPaint = now;
      }
      if (clock.current >= duration) {
        setPlaying(false);
        return;
      }
      request = requestAnimationFrame(tick);
    };
    const visibility = () => {
      previous = undefined;
    };
    document.addEventListener("visibilitychange", visibility);
    request = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(request);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [duration, playing, speed]);
  const frame = evaluateTimeline(variant, timeMs, pausedStep);
  const toggle = useCallback(() => {
    if (clock.current >= duration) {
      clock.current = 0;
      setTimeMs(0);
    }
    setPausedStep(undefined);
    setPlaying((value) => !value);
  }, [duration]);
  const restart = useCallback(() => {
    clock.current = 0;
    setTimeMs(0);
    setPlaying(false);
    setPausedStep(0);
  }, []);
  const goToStep = useCallback(
    (index: number) => {
      const step = Math.min(variant.steps.length - 1, Math.max(0, index));
      seek(stepStart(variant, step));
      setPausedStep(step);
    },
    [seek, variant],
  );
  return { frame, playing, speed, setSpeed, seek, toggle, restart, goToStep };
}
