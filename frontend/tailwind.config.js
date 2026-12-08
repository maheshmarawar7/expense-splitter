/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#2563eb',
        primaryDark: '#1d4ed8',
        accent: '#059669',
        danger: '#dc2626',
        dark: '#1f2937',
      },
    },
  },
  plugins: [],
}
