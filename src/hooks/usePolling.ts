import { useEffect, useRef } from "react";

/**
 * Hook that calls a function immediately on mount and then every `intervalMs` milliseconds.
 * Cleans up the interval on unmount.
 * 
 * @param callback - The function to call periodically
 * @param intervalMs - Interval in milliseconds (default: 5000 = 5 seconds)
 * @param enabled - Whether polling is active (default: true). Set to false to pause.
 */
export function usePolling(
  callback: () => void | Promise<void>,
  intervalMs: number = 5000,
  enabled: boolean = true,
) {
  const savedCallback = useRef(callback);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    savedCallback.current();

    const tick = () => {
      savedCallback.current();
    };

    intervalRef.current = setInterval(tick, intervalMs);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [intervalMs, enabled]);
}