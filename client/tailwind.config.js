/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6C47FF',
          dark: '#5638CC',
        },
        accent: {
          DEFAULT: '#1DB88E',
          dark: '#179674',
        }
      }
    },
  },
  plugins: [],
}
