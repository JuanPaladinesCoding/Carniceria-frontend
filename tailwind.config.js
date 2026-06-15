/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fff1f2',
          100: '#ffe4e6',
          200: '#fecdd3',
          300: '#fda4af',
          400: '#fb7185',
          500: '#f43f5e',
          600: '#e11d48',
          700: '#be123c',
          800: '#9f1239',
          900: '#881337',
          DEFAULT: '#991b1b', // Crimson red
        },
        cream: {
          50: '#fffbf7',
          100: '#fdf6ed',
          200: '#fbeedb',
          DEFAULT: '#faf5f0', // Soft background cream
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Outfit', 'Inter', 'sans-serif'],
        display: ['Oswald', 'sans-serif'],
        admin: ['"Space Grotesk"', 'sans-serif'],
      }
      
    },
  },
  plugins: [],
}