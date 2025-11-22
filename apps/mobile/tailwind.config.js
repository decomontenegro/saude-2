/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: '#78A8CF',
        primaryLight: '#A1C4E0',
        primaryDark: '#5A8CB8',
        secondary: '#A8D5BA',
        secondaryLight: '#C5E5D1',
        secondaryDark: '#8BC4A3',
        success: '#A8D5BA',
        warning: '#FFC857',
        error: '#FF6B6B',
        background: '#F6F9FB',
        backgroundLight: '#FFFFFF',
        text: '#1A1A1A',
        textSecondary: '#666666',
        textLight: '#999999',
      },
    },
  },
  plugins: [],
};

