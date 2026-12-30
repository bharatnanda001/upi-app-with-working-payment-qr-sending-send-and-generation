/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        elevated: 'var(--bg-elevated)',
        muted: 'rgb(var(--bg-muted-rgb) / <alpha-value>)',
        primary: 'var(--text-primary)',
        secondary: 'rgb(var(--text-secondary-rgb) / <alpha-value>)',
        subtle: 'rgb(var(--border-rgb) / <alpha-value>)',
        brand: {
          DEFAULT: 'rgb(var(--brand-rgb) / <alpha-value>)',
          hover: 'var(--brand-hover)',
          accent: 'var(--brand-accent)',
          soft: 'var(--brand-soft)',
          border: 'var(--brand-border)',
        },
        status: {
          success: '#16A34A',
          error: '#DC2626',
          warning: '#D97706',
        },
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        standee: 'var(--shadow-standee)',
        subtle: '0 1px 2px 0 rgba(17, 24, 39, 0.04)',
      },
      borderRadius: {
        xl: '12px',
        '2xl': '16px',
      },
    },
  },
  plugins: [],
};
