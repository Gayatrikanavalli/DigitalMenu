/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    '../src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        maroon: {
          50: '#fdf2f2',
          100: '#fce7e7',
          200: '#fbc6c6',
          300: '#f8a5a5',
          400: '#f48484',
          500: '#7B2026',
          600: '#5F1A1F',
          700: '#471318',
          800: '#360F12',
          900: '#260B0D',
        },
        gold: {
          50: '#fdf7ec',
          100: '#fbecd2',
          200: '#f8ddae',
          300: '#f5cc8b',
          400: '#f1bb67',
          500: '#E5AC42',
          600: '#b78a35',
          700: '#8e6d2a',
          800: '#705722',
          900: '#58431b',
        },
        stone: {
          soft: '#EFE7DC',
          'bg-soft': '#FAF5EC',
        },
      },
    },
  },
  plugins: [],
};
