import { lazy, type ComponentType } from 'react';

type PageModule = { default: ComponentType };

const RELOADED_KEY = 'reloaded-for-new-version';

/** True once per failure, so a page that stays broken can't reload forever. */
const claimReload = (): boolean => {
    try {
        if (sessionStorage.getItem(RELOADED_KEY)) return false;
        sessionStorage.setItem(RELOADED_KEY, 'true');
        return true;
    } catch {
        return false;
    }
};

const clearReload = () => {
    try {
        sessionStorage.removeItem(RELOADED_KEY);
    } catch {
        // Nothing was stored
    }
};

/**
 * A page whose code loads when it's first opened.
 *
 * Each deploy deletes the previous version's files, so a tab left open across
 * one can ask for code that is gone. Reloading picks up the new version.
 */
export const lazyPage = (load: () => Promise<PageModule>) =>
    lazy(async () => {
        try {
            const page = await load();
            clearReload();
            return page;
        } catch (error) {
            if (!navigator.onLine || !claimReload()) throw error;
            window.location.reload();
            return new Promise<PageModule>(() => {});
        }
    });
