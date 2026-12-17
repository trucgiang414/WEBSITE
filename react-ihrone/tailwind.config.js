/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Roboto', 'Segoe UI', 'Arial', 'sans-serif'],
      },
      colors: {
        navy: {
          900: '#0F172A',
          950: '#090D16',
        },
        primary: {
          50: '#eef6fa',
          100: '#d5e9f3',
          200: '#add3e7',
          500: '#1a6f9c',
          600: '#0f5679',
          700: '#0c4663',
        },
        brand: {
          50: '#eef6fa',
          100: '#d5e9f3',
          200: '#add3e7',
          300: '#75b4d6',
          400: '#3d90be',
          500: '#1a6f9c',
          600: '#0f5679',
          700: '#0c4663',
          800: '#093951',
          900: '#082f44',
          950: '#052030',
        },
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.03)',
        soft: '0 10px 30px -10px rgba(15, 86, 121, 0.16)',
      },
    },
  },
  plugins: [],
};
