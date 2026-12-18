/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Palette industrielle : slate-900 en fond, accents contrastés
        shop: {
          950: '#0b1120',
          900: '#0f172a',
          850: '#141d33',
          800: '#1e293b',
          700: '#334155'
        },
        brand: {
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace']
      },
      minHeight: {
        touch: '44px'
      },
      boxShadow: {
        fab: '0 10px 30px -8px rgba(245, 158, 11, 0.55)'
      }
    }
  },
  plugins: []
}
