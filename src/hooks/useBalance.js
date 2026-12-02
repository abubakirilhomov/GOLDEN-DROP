import { useEffect, useRef, useState } from 'react';

/**
 * Хук плавной анимации числа баланса (requestAnimationFrame) + тренд ('up' | 'down' | null).
 */
export function useAnimatedBalance(targetBalance, duration = 450) {
  const [displayBalance, setDisplayBalance] = useState(targetBalance);
  const [trend, setTrend] = useState(null); // 'up' | 'down' | null

  const prevTargetRef = useRef(targetBalance);
  const currentValRef = useRef(targetBalance);
  const rafRef = useRef(null);
  const flashTimerRef = useRef(null);

  useEffect(() => {
    const prev = prevTargetRef.current;
    if (prev === targetBalance) return;

    const direction = targetBalance > prev ? 'up' : 'down';
    prevTargetRef.current = targetBalance;
    setTrend(direction);

    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    flashTimerRef.current = setTimeout(() => setTrend(null), 850);

    const startVal = currentValRef.current;
    const diff = targetBalance - startVal;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextVal = Math.round(startVal + diff * eased);

      currentValRef.current = nextVal;
      setDisplayBalance(nextVal);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        currentValRef.current = targetBalance;
        setDisplayBalance(targetBalance);
      }
    };

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [targetBalance, duration]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return { displayBalance, trend };
}
