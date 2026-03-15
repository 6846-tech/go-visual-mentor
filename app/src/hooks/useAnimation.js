/**
 * Shared animation hooks for visualization components.
 *
 * useStepAnimation — Step through a timeline with play/pause/reset.
 * useIntervalAnimation — Run a callback on an interval with cleanup.
 */

import { useState, useRef, useEffect, useCallback } from 'react';

/**
 * Step-through animation hook.
 *
 * @param {number} totalSteps - Number of steps in the timeline
 * @param {number} intervalMs - Milliseconds between steps (default 800)
 * @returns {{ step, isPlaying, play, pause, reset, goToStep }}
 *
 * Usage:
 *   const { step, isPlaying, play, reset, goToStep } = useStepAnimation(6, 800);
 */
export function useStepAnimation(totalSteps, intervalMs = 800) {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef(null);

  const cleanup = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const play = useCallback(() => {
    cleanup();
    setStep(0);
    setIsPlaying(true);
    let s = 0;
    timerRef.current = setInterval(() => {
      s++;
      if (s >= totalSteps) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        setIsPlaying(false);
        return;
      }
      setStep(s);
    }, intervalMs);
  }, [totalSteps, intervalMs, cleanup]);

  const pause = useCallback(() => {
    cleanup();
    setIsPlaying(false);
  }, [cleanup]);

  const reset = useCallback(() => {
    cleanup();
    setStep(0);
    setIsPlaying(false);
  }, [cleanup]);

  const goToStep = useCallback((s) => {
    cleanup();
    setIsPlaying(false);
    setStep(Math.max(0, Math.min(s, totalSteps - 1)));
  }, [totalSteps, cleanup]);

  useEffect(() => cleanup, [cleanup]);

  return { step, isPlaying, play, pause, reset, goToStep };
}

/**
 * Interval-based animation with auto-cleanup.
 *
 * @param {Function} callback - Called each tick
 * @param {number|null} delay - Ms between ticks, or null to stop
 *
 * Usage:
 *   useIntervalAnimation(() => setFrame(f => f + 1), isRunning ? 100 : null);
 */
export function useIntervalAnimation(callback, delay) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay === null || delay === undefined) return;
    const id = setInterval(() => savedCallback.current(), delay);
    return () => clearInterval(id);
  }, [delay]);
}
