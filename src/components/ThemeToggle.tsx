import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { Moon, Sun } from 'lucide-react';

export const ThemeToggle: React.FC = () => {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className="flex h-[44px] w-[44px] items-center justify-center rounded-lg bg-white hover:bg-indigo-50 dark:bg-gray-900/80 dark:hover:bg-gray-800 border border-slate-400 dark:border-gray-300/30 transition-colors"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
            <span
                className={`transition-transform duration-300 motion-reduce:transition-none ${theme === 'dark' ? 'rotate-0' : 'rotate-[360deg]'}`}
            >
                {theme === 'dark' ? (
                    <Sun className="w-5 h-5 text-yellow-400" />
                ) : (
                    <Moon className="w-5 h-5 text-indigo-700" />
                )}
            </span>
        </button>
    );
};
