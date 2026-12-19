import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#252622',
        paper: '#f2f2ee',
        accent: '#e6f36b',
      },
    },
  },
  plugins: [],
};

export default config;
