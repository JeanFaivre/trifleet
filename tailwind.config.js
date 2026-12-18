/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Tokens sémantiques pilotés par variables CSS (clair ↔ sombre).
        bg: 'rgb(var(--c-bg) / <alpha-value>)',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
        'surface-2': 'rgb(var(--c-surface-2) / <alpha-value>)',
        line: 'rgb(var(--c-line) / <alpha-value>)',
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
        subtle: 'rgb(var(--c-subtle) / <alpha-value>)',

        // Charte Yokler : rouge signature #F41E43 + noir/blanc.
        brand: {
          50: '#fff1f4',
          100: '#ffe0e6',
          200: '#ffc6d1',
          300: '#ff9db0',
          400: '#fb5c80',
          500: '#f41e43',
          600: '#e00b34',
          700: '#bd0730',
          800: '#9e0a2e',
          900: '#870d2d'
        },
        // Secondaire : bleu marine des supports de marque.
        navy: {
          400: '#5a72d6',
          500: '#1b3a93',
          600: '#16307a',
          700: '#122563',
          800: '#0f1f52'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        // Police de marque, proche du wordmark du logo Yokler (géométrique, très grasse).
        brand: ['Poppins', 'Montserrat', 'Century Gothic', 'Futura', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace']
      },
      minHeight: {
        touch: '44px'
      },
      boxShadow: {
        fab: '0 10px 30px -8px rgba(244, 30, 67, 0.55)'
      }
    }
  },
  plugins: []
}
