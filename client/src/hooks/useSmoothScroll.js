import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

/**
 * Enables silky, responsive Lenis smooth scrolling on the current view
 * while respecting prefers-reduced-motion and cleaning up on unmount.
 */
export default function useSmoothScroll({ anchorOffset = -76 } = {}) {
  const lenisRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return undefined;
    }

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.14,
      smoothWheel: true,
      wheelMultiplier: 1.05,
      syncTouch: false,
      anchors: anchorOffset
        ? {
            offset: anchorOffset,
            duration: 0.85,
          }
        : false,
    });

    lenisRef.current = lenis;

    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [anchorOffset]);

  return lenisRef;
}
