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
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      maxWidth: {
        content: '1240px',
      },
      borderRadius: {
        card: '12px',
        btn: '7px',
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
