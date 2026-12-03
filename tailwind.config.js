/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cyber: {
          navy: '#080D1B',
          deep: '#111B35',
          card: '#162244',
          cyan: '#35D6F2',
          violet: '#8965FF',
          white: '#F4F6FC',
          grey: '#A8B2C7',
        },
      },
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          '"Inter"',
          '"Noto Sans Arabic"',
          '"Vazirmatn"',
          'system-ui',
          'sans-serif',
        ],
        arabic: [
          '"Noto Sans Arabic"',
          '"Vazirmatn"',
          '"Plus Jakarta Sans"',
          'system-ui',
          'sans-serif',
        ],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'cyber-card': '0 12px 32px -12px rgba(8, 13, 27, 0.55)',
        'cyber-focus': '0 0 0 3px rgba(53, 214, 242, 0.35)',
      },
    },
  },
  plugins: [],
};
