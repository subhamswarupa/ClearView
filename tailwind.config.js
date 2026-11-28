/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg:       'var(--bg)',
        surface:  'var(--surface)',
        elevated: 'var(--elevated)',
        border:   'var(--border)',
        accent:   'var(--accent)',
        'accent-muted': 'var(--accent-muted)',
        'light-bg': 'var(--light-bg)',
        'light-surface': 'var(--light-surface)',
        'light-border':  'var(--light-border)',
        success:  'var(--success)',
        warning:  'var(--warning)',
        danger:   'var(--danger)',
        text: {
          DEFAULT: 'var(--text)',
          muted:   'var(--text-muted)',
          faint:   'var(--text-faint)',
          dark:    'var(--text-dark)',
          'dark-muted': 'var(--text-dark-muted)',
        },
        link: 'var(--link)',
        // Nevra theme palette direct tokens
        nevra: {
          bg: '#F6F0E9',
          surface: '#FFFFFF',
          sand: '#ECE2D2',
          border: '#DFD5C6',
          dark: '#110300',
          wine: '#611609',
          'wine-hover': '#7D1E0C',
          taupe: '#685C54',
          faint: '#8C7F76',
          'dark-surface': '#1C0804',
          'dark-border': '#2E120B',
        }
      },
      fontFamily: {
        sans: ['Manrope', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Source Serif 4', 'Georgia', 'serif'],
      },
      maxWidth: {
        content: '1240px',
      },
      borderRadius: {
        card: '14px',
        btn: '8px',
        pill: '999px',
      },
      spacing: {
        'section': '7rem',
        'section-sm': '5rem',
      }
    },
  },
  plugins: [],
}
