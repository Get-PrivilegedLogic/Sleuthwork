import React, { createContext, useContext, useEffect, useState } from 'react';
import { readString, removeKey, writeString } from '../utils/storage';

type Theme = 'light' | 'dark';

interface ThemeContextType {
    theme: Theme;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const DARK_QUERY = '(prefers-color-scheme: dark)';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [systemTheme, setSystemTheme] = useState<Theme>(() =>
        window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light'
    );
    // Null means the player hasn't chosen, so the site follows the system
    const [chosenTheme, setChosenTheme] = useState<Theme | null>(() => {
        const saved = readString('theme');
        return saved === 'light' || saved === 'dark' ? saved : null;
    });
    const theme = chosenTheme ?? systemTheme;

    useEffect(() => {
        const query = window.matchMedia(DARK_QUERY);
        const update = () => setSystemTheme(query.matches ? 'dark' : 'light');
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, []);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
    }, [theme]);

    const toggleTheme = () => {
        const next: Theme = theme === 'light' ? 'dark' : 'light';
        // Toggling back to the system's theme resumes following the system
        if (next === systemTheme) {
            setChosenTheme(null);
            removeKey('theme');
        } else {
            setChosenTheme(next);
            writeString('theme', next);
        }
    };

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};
