/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFBF7',
          100: '#F8F5EE',
          200: '#EFE9DC',
          300: '#E3DAC6',
          400: '#CFC2A7',
        },
        forest: {
          50: '#F0F7F4',
          100: '#DBEFE5',
          200: '#B8DFCB',
          600: '#2D6A4F',
          700: '#1F523C',
          800: '#1B4332',
          900: '#0F291E',
          950: '#081812',
        },
        terracotta: {
          50: '#FAF0EC',
          100: '#F5DDD4',
          200: '#ECC0B0',
          500: '#D96B43',
          600: '#C85A32',
          700: '#A74523',
        },
        amberGold: {
          400: '#E9C46A',
          500: '#D4A373',
          600: '#BA8855',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Outfit"', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
