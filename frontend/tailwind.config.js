/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Deep modern SaaS color palette
        brand: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bae2fd',
          300: '#7cc8fb',
          400: '#38a9f8',
          500: '#0e8ce6',
          600: '#026fc1',
          700: '#03599c',
          800: '#074c80',
          900: '#0b3f6b',
          950: '#072847',
        },
        dark: {
          50: '#f6f6f7',
          100: '#eef0f2',
          200: '#d9dde2',
          300: '#b8c0cc',
          400: '#919db0',
          500: '#717e94',
          600: '#59657a',
          700: '#485264',
          800: '#3f4654',
          900: '#1e222b',
          950: '#0f1115',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
