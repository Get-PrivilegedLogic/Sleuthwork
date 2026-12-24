import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const SITE_TITLE = 'Sleuthwork - Daily Mystery Logic Puzzles';

/** Opens pages at the top. Back and Forward keep the browser's saved position. */
export function useScrollToTop() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const lastPath = useRef(pathname);

  useLayoutEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);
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
