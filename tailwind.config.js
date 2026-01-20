/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'meet-bg': '#202124',
        'meet-surface': '#3c4043',
        'meet-hover': '#5f6368',
        'meet-blue': '#8ab4f8',
        'meet-red': '#ea4335',
        'meet-green': '#34a853',
        'meet-text': '#e8eaed',
        'meet-text-secondary': '#9aa0a6',
      },
      fontFamily: {
        sans: ['var(--font-roboto)', 'Roboto', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

