import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        surface2: 'var(--surface2)',
        surface3: 'var(--surface3)',
        tint: 'var(--tint)',
        line: 'var(--line)',
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        faint: 'var(--faint)',
        brand: '#1B9BEF',
        'brand-dark': '#0E78C4',
        'brand-light': '#7CC8F8',
        charcoal: '#231F20',
        navy: '#1C3345',
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      boxShadow: {
        card: 'var(--shadow-card)',
        pop: '0 8px 24px rgba(0,0,0,0.22)',
      },
      borderRadius: { '2xl': '16px', xl: '12px' },
    },
  },
  plugins: [],
};
export default config;
