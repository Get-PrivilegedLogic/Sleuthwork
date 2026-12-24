/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    // Tailwind's default widths in em, so enlarged text gets the narrower layout
    screens: { sm: '40em', md: '48em', lg: '64em', xl: '80em', '2xl': '96em' },
    extend: {
      // Each name has a light and a dark value in src/index.css, so these need no dark: pair
      colors: {
        ink: { DEFAULT: 'var(--ink)', soft: 'var(--ink-soft)' },
        card: { DEFAULT: 'var(--card)', quiet: 'var(--card-quiet)' },
        edge: { DEFAULT: 'var(--edge)', quiet: 'var(--edge-quiet)', story: 'var(--edge-story)' },
        story: 'var(--story)',
        finch: 'var(--finch)',
        done: { DEFAULT: 'var(--done)', soft: 'var(--done-soft)' },
      },
    },
  },
  plugins: [],
}