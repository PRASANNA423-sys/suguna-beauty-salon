/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        alabaster: '#F7F5F0',
        travertine: '#EFECE6',
        espresso: '#1C1B1A',
        champagne: '#A67B5B',
        hairline: '#DCD6CC',
        mutedInk: '#5C5852',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      letterSpacing: {
        editorial: '-0.025em',
        widestLabel: '0.18em',
      },
      lineHeight: {
        relaxedBody: '1.75',
      },
    },
  },
  plugins: [],
};
