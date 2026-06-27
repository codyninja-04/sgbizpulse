import type { Config } from 'tailwindcss';

// Dark, information-dense palette. Bloomberg terminal meets startup tool.
// Significance colours double as the only real accents, so a glance at the
// dashboard reads as "how much should I care" before you read any words.
const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#0F172A', // page background
        surface: '#1E293B', // cards and panels
        edge: '#334155', // borders
        signal: {
          high: '#EF4444', // urgent, act this week
          medium: '#F59E0B', // worth noting
          low: '#94A3B8', // background noise
        },
        opportunity: '#22D3EE', // market opening, the one good-news colour
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
