import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const SITE_TITLE = 'Sleuthwork - Daily Mystery Logic Puzzles';

/**
 * Opens pages at the top. Back and Forward return to where the player was: the
 * browser does this itself, but too early, while the old page is still showing.
 */
export function useScrollPosition() {
  const { pathname, key } = useLocation();
  const navigationType = useNavigationType();
  const lastPath = useRef(pathname);
  const currentKey = useRef(key);
  const isLeaving = useRef(false);
  const positions = useRef(new Map<string, number>());

  useEffect(() => {
    const save = () => {
      if (!isLeaving.current) positions.current.set(currentKey.current, window.scrollY);
    };
    const leave = () => {
      isLeaving.current = true;
    };
    window.addEventListener('scroll', save, { passive: true });
    window.addEventListener('popstate', leave);
    return () => {
      window.removeEventListener('scroll', save);
      window.removeEventListener('popstate', leave);
    };
  }, []);

  useLayoutEffect(() => {
    currentKey.current = key;
    isLeaving.current = false;
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    if (navigationType !== 'POP') window.scrollTo(0, 0);
    else if (positions.current.has(key)) window.scrollTo(0, positions.current.get(key)!);
  }, [pathname, key, navigationType]);
}

let isFirstPage = true;

/** Names the browser tab, and moves focus to the new page so screen readers follow the link. */
export function usePageArrival(main: RefObject<HTMLElement>, title?: string) {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = title ? `${title} | Sleuthwork` : SITE_TITLE;
  }, [title]);

  useEffect(() => {
    if (isFirstPage) {
      isFirstPage = false;
      return;
    }
    main.current?.focus({ preventScroll: true });
  }, [pathname, main]);
}
