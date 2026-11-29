/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        main: 'var(--bg-main)',
        sidebar: 'var(--bg-sidebar)',
        header: 'var(--bg-header)',
        card: {
          DEFAULT: 'var(--bg-card)',
          secondary: 'var(--bg-card-secondary)',
          elevated: 'var(--bg-card-elevated)',
        },
        border: {
          DEFAULT: 'var(--border-main)',
          main: 'var(--border-main)',
          subtle: 'var(--border-subtle)',
        },
        content: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        },
        primary: {
          DEFAULT: '#2563EB',
          50: '#EFF6FF',
          100: '#DBEAFE',
          500: '#2563EB',
          600: '#1D4ED8',
          700: '#1E40AF',
        },
        electric: '#3B82F6',
        azure: '#0EA5E9',
        cyan: '#06B6D4',
        indigo: '#6366F1',
        violet: '#8B5CF6',
        status: {
          success: '#16A34A',
          warning: '#F59E0B',
          critical: '#DC2626',
        }
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
        mono: ['JetBrains Mono', 'SF Mono', 'Menlo', 'Monaco', 'Courier New', 'monospace'],
      },
      boxShadow: {
        'card': 'var(--card-shadow)',
        'card-hover': 'var(--card-shadow-hover)',
        'glow-azure': '0 0 20px -2px rgba(14, 165, 233, 0.35)',
        'glow-primary': '0 0 20px -2px rgba(37, 99, 235, 0.35)',
      },
    },
  },
  plugins: [],
}
