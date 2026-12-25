import { useEffect, useState, type RefObject } from 'react';

/** Whether a sideways-scrolling box has content wider than itself, and more still hidden to the right. */
export function useScrollsRight(ref: RefObject<HTMLElement>, contentKey: unknown) {
  const [scrolls, setScrolls] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const measure = () => {
      const hidden = box.scrollWidth - box.clientWidth;
      setScrolls(hidden > 4);
      setHasMore(hidden - box.scrollLeft > 4);
    };
    measure();
    box.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      box.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, [ref, contentKey]);

  return { scrolls, hasMore };
}
