import { useRef } from 'react';
import { Flip } from 'gsap/Flip';
import { MOTION_OK, gsap, useGSAP } from './useMotion.js';

gsap.registerPlugin(Flip);

/** Only the items near the screen move, so a long list stays light on a phone. */
const nearScreen = (list) =>
  [...(list?.children ?? [])].filter((el) => {
    const { top, bottom } = el.getBoundingClientRect();
    return bottom > -200 && top < window.innerHeight + 200;
  });

/**
 * Items glide to their new places when a list is filtered or sorted, and new ones fade in.
 * Call the returned function just before the change; `key` must be different after it.
 */
export function useGlide(list, key) {
  const before = useRef(null);
  useGSAP(() => {
    const state = before.current;
    before.current = null;
    const targets = nearScreen(list.current);
    if (!state || !targets.length) return;
    Flip.from(state, {
      targets,
      duration: 0.5,
      ease: 'power2.inOut',
      simple: true,
      onEnter: (items) => gsap.fromTo(items, { opacity: 0 }, { opacity: 1, duration: 0.45, clearProps: 'opacity' }),
    });
  }, { dependencies: [key] });

  return () => {
    const items = window.matchMedia(MOTION_OK).matches ? nearScreen(list.current) : [];
    before.current = items.length ? Flip.getState(items, { simple: true }) : null;
  };
}
