import React, { useRef } from 'react';
import { usePageArrival } from '../hooks/usePageArrival';
import { ThemeToggle } from './ThemeToggle';

interface LayoutProps {
    children: React.ReactNode;
    maxWidth?: '4xl' | '5xl' | '6xl';
    /** Full-width content above the page column */
    hero?: React.ReactNode;
    /** Names the browser tab. Leave out on the home page */
    title?: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, maxWidth = '4xl', hero, title }) => {
    const mainRef = useRef<HTMLElement>(null);
    usePageArrival(mainRef, title);

    const maxWidthClass = {
        '4xl': 'max-w-4xl',
        '5xl': 'max-w-5xl',
        '6xl': 'max-w-6xl',
    }[maxWidth];

    return (
        <div
            className="relative min-h-screen transition-colors duration-500 bg-transparent text-ink"
        >
            {/* Scrolls away where it would cover the page column. In px, so enlarged text keeps its room */}
            <div className="absolute top-[16px] right-[16px] z-50 xl:fixed">
                <ThemeToggle />
            </div>

            {hero && <div className="relative z-10">{hero}</div>}

            <main ref={mainRef} tabIndex={-1} className={`${maxWidthClass} mx-auto px-4 py-8 md:py-12 relative z-10 outline-none`}>
                {children}
            </main>

            {/* Persistent Background Decorations (Optional, can be tailored per page if needed) */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
                <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/5 dark:bg-blue-500/10 rounded-full blur-3xl"></div>
                <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/5 dark:bg-purple-500/10 rounded-full blur-3xl"></div>
            </div>
        </div>
    );
};
