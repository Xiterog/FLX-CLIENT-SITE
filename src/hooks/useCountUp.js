import { useEffect, useState } from 'react';
import usePrefersReducedMotion from './usePrefersReducedMotion.js';

/* Counts from 0 to `target` when `start` becomes true. */
export default function useCountUp(target, start, duration = 1200) {
  const reducedMotion = usePrefersReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (reducedMotion) {
      setValue(target);
      return undefined;
    }
    if (!start) return undefined;

    let frame = 0;
    let begin = null;
    const tick = (now) => {
      if (begin === null) begin = now;
      const progress = Math.min(1, (now - begin) / duration);
      const eased = 1 - (1 - progress) ** 3;
      setValue(Math.round(target * eased));
      if (progress < 1) frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [target, start, duration, reducedMotion]);

  return value;
}
