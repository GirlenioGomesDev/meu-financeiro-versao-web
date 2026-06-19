import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        primary: '#2F8F6B',
        danger: '#E96C5F',
        warning: '#F5B84B',
        info: '#7DB7D9',
        ink: '#17201c'
      },
      boxShadow: {
        card: '0 12px 32px rgba(23, 32, 28, 0.07)'
      }
    }
  },
  plugins: []
};

export default config;
