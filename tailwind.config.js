/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        sans: ['Space Grotesk', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        canvas: '#03060E',
        card: '#070D19',
        terminal: '#060B16',
        ink: '#F8FAFC',
        primary: '#10B981',
        cyanAccent: '#06B6D4',
        safe: '#10B981',
        pii: {
          amber: '#F59E0B',
          amberBg: 'rgba(245, 158, 11, 0.16)',
          crimson: '#F43F5E',
          crimsonBg: 'rgba(244, 63, 94, 0.18)',
          cyan: '#06B6D4',
          cyanBg: 'rgba(6, 182, 212, 0.16)',
        },
      },
      boxShadow: {
        cyber: '0 8px 32px rgba(0, 0, 0, 0.45)',
        cyberHover: '0 0 28px rgba(16, 185, 129, 0.22)',
      },
    },
  },
  plugins: [],
}
