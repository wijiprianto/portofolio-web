import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-plus-jakarta)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'monospace'],
      },
      colors: {
        canvas: {
          primary: '#FFFFFF',
          secondary: '#F8FAFC',
        },
        ink: {
          primary: '#0F172A',
          secondary: '#475569',
          muted: '#94A3B8',
          black: '#090D16',
        },
        brand: {
          blue: '#2563EB',
          orange: '#F97316',
          emerald: '#10B981',
          coral: '#F43F5E',
          lime: '#D9F99D',
        },
      },
      borderRadius: {
        pill: '9999px',
        bento: '24px',
        'bento-lg': '32px',
      },
      letterSpacing: {
        editorial: '-0.035em',
      },
      boxShadow: {
        bento: '0 10px 30px -10px rgba(15, 23, 42, 0.06)',
        'bento-hover': '0 20px 40px -12px rgba(15, 23, 42, 0.12)',
        glass: '0 8px 32px rgba(15, 23, 42, 0.08)',
        badge: '0 6px 18px rgba(15, 23, 42, 0.12)',
        dock: '0 16px 40px -8px rgba(15, 23, 42, 0.14)',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        marquee: 'marquee 28s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;