/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Cinzel', 'Syne', 'Georgia', 'serif'],
        sans: ['Outfit', 'Space Grotesk', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        canvas: '#140d0b',
        card: '#1c1411',
        mahogany: '#241410',
        terminal: '#110b09',
        ink: '#f5ebd6',
        brass: '#d4af37',
        brassDeep: '#c59b27',
        primary: '#d4af37',
        safe: '#2e8b57',
      },
      boxShadow: {
        cyber: '0 10px 32px rgba(0, 0, 0, 0.55)',
        cyberHover: '0 0 26px rgba(212, 175, 55, 0.24)',
      },
    },
  },
  plugins: [],
}
