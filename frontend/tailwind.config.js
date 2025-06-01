/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        projexus: {
          blue: '#4FA2D4',
          dark: '#3b90c3',
        },
      },
      animation: {
        'fade-in': 'fadeIn 1s ease-in-out',
        'halo': 'halo 2s infinite',
        'fade-in-down': 'fadeInDown 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: 0, transform: 'translateY(20px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        halo: {
          '0%': { boxShadow: '0 0 0 0 rgba(79, 162, 212, 0.4)' },
          '100%': { boxShadow: '0 0 0 15px rgba(79, 162, 212, 0)' },
        },
        fadeInDown: {
          '0%': { opacity: 0, transform: 'translateY(20px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
  darkMode: 'class',
}
