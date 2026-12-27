import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'var(--font-inter)', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['var(--font-serif)', 'Iowan Old Style', 'Palatino Linotype', 'Georgia', 'serif'],
      },
      colors: {
        atelier: {
          bg: 'var(--atelier-bg)',
          surface: 'var(--atelier-surface)',
          elevated: 'var(--atelier-surface-elevated)',
          ink: 'var(--atelier-ink)',
          soft: 'var(--atelier-ink-soft)',
          border: 'var(--atelier-border)',
          accent: 'var(--atelier-accent)',
          correction: 'var(--atelier-correction)',
        },
        // Schul-Assistent Design System
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
      },
      borderRadius: {
        xl: '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
}

export default config
