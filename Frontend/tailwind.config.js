/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#101113',
        ember: '#f45d22',
        blush: '#fff1e8',
        mist: '#f5f1ff',
      },
    },
  },
  plugins: [],
}
