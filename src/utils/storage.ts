/**
 * localStorage access that never throws. Reads and writes can fail when storage
 * is blocked or full, and stored values can be missing or malformed.
 */
export const readString = (key: string): string | null => {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
};

export const writeString = (key: string, value: string): boolean => {
    try {
        localStorage.setItem(key, value);
        return true;
    } catch {
        return false;
    }
};

export const removeKey = (key: string): void => {
    try {
        localStorage.removeItem(key);
    } catch {
        // Nothing to clean up if storage is unavailable
    }
};

/** Reads a non-negative whole number, or 0 when missing or malformed. */
export const readCount = (key: string): number => {
    const value = Number(readString(key) ?? 0);
    return Number.isSafeInteger(value) && value >= 0 ? value : 0;
};

export const readJson = (key: string): unknown => {
    try {
        return JSON.parse(readString(key) ?? 'null');
    } catch {
        return null;
    }
};

export const listKeys = (): string[] => {
    try {
        return Object.keys(localStorage);
    } catch {
        return [];
    }
};
