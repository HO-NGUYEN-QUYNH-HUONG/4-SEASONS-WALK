import { useEffect, useRef, useState } from 'react';

const DEFAULT_IDLE_MS = 3000;

export function useIdleTimer(timeoutMs: number = DEFAULT_IDLE_MS): boolean {
  const [isIdle, setIsIdle] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const resetTimer = () => {
      setIsIdle((prev) => (prev ? false : prev));
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setIsIdle(true);
      }, timeoutMs);
    };

    const events: Array<keyof WindowEventMap> = [
      'mousemove',
      'mousedown',
      'keydown',
      'touchstart',
      'touchmove',
      'pointerdown',
      'wheel',
    ];

    events.forEach((eventName) => {
      window.addEventListener(eventName, resetTimer, { passive: true });
    });

    timerRef.current = window.setTimeout(() => {
      setIsIdle(true);
    }, timeoutMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      events.forEach((eventName) => {
        window.removeEventListener(eventName, resetTimer);
      });
    };
  }, [timeoutMs]);

  return isIdle;
}
