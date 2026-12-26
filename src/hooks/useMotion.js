import { useEffect, useState } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export { gsap, ScrollTrigger, useGSAP };

export const MOTION_OK = '(prefers-reduced-motion: no-preference)';

// Pages opened since the website was loaded or refreshed.
const visited = new Set();

/** True when Back or Forward opened this page: the shopper has seen it, so it shows at once. */
export function useReturning() {
  const { key } = useLocation();
  const type = useNavigationType();
  const [returning] = useState(() => type === 'POP' && visited.has(key));
  useEffect(() => { visited.add(key); }, [key]);
  return returning;
}

/**
 * Everything marked `data-reveal` inside `scope` rises gently as it scrolls into view, once.
 * GSAP hides the items itself, so nothing is lost without it, and what is already on screen
 * never blinks. Only opacity changes (not visibility), so the keyboard still reaches links.
 */
export function useReveal(scope) {
  const returning = useReturning();
  useGSAP(() => {
    if (returning) return;
    gsap.matchMedia().add(MOTION_OK, (context) => {
      // Measured from the top of the page: the window may still be scrolled down from the last one.
      const items = gsap.utils
        .toArray('[data-reveal]', scope.current)
        .filter((el) => el.getBoundingClientRect().top + window.scrollY > window.innerHeight * 0.9);
      if (!items.length) return;
      gsap.set(items, { opacity: 0, y: 28 });
      ScrollTrigger.batch(items, {
        start: 'top 90%',
        once: true,
        batchMax: 6,
        // Tied to this inner context. The outer one would hold it and be held by it, and cleanup would never end.
        onEnter: context.add(null, (batch) =>
          gsap.to(batch, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out', stagger: 0.08, overwrite: true, clearProps: 'opacity,transform' })),
      });
    });
  }, { scope });
}
