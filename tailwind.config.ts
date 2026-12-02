import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        unist: {
          navy: '#0B1F3A',
          deep: '#061428',
          emerald: '#0D9488',
        },
      },
    },
  },
  plugins: [],
};

export default config;
