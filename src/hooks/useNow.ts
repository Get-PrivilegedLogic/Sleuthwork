import { useEffect, useState } from 'react';

const REFRESH_MS = 30_000;

/**
 * Re-renders periodically, and whenever the page returns to view or another
 * tab saves progress, so dates and saved progress stay current.
 */
export function useNow(): void {
    const [, refresh] = useState(0);

    useEffect(() => {
        const update = () => refresh((n) => n + 1);
        const interval = setInterval(update, REFRESH_MS);
        window.addEventListener('focus', update);
        window.addEventListener('pageshow', update);
        window.addEventListener('storage', update);
        document.addEventListener('visibilitychange', update);
        return () => {
            clearInterval(interval);
            window.removeEventListener('focus', update);
            window.removeEventListener('pageshow', update);
            window.removeEventListener('storage', update);
            document.removeEventListener('visibilitychange', update);
        };
    }, []);
}
