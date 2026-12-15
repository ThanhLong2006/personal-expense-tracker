/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Màu sắc chủ đạo
      colors: {
        primary: {
          DEFAULT: '#0EA5E9',
          dark: '#0284C7',
          light: '#E0F2FE',
        },
        accent: {
          DEFAULT: '#F59E0B',  // Vàng cam cho cảnh báo
        },
        background: {
          light: '#FFFFFF',
          dark: '#0F172A',
        },
        text: {
          primary: '#00C4B4',
          secondary: '#64748B',
        },
      },
      // Bo góc 24px
      borderRadius: {
        'xl': '24px',
      },
      // Font chữ
      fontFamily: {
        sans: ['Inter', 'Manrope', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: [
      {
        light: {
          "primary": "#0EA5E9",
          "primary-focus": "#0284C7",
          "primary-content": "#ffffff",
          "base-100": "#ffffff",
          "base-200": "#f9fafb",
          "base-300": "#f3f4f6",
          "base-content": "#1e293b",
        },
        dark: {
          "primary": "#0EA5E9",
          "primary-focus": "#38BDF8",
          "primary-content": "#ffffff",
          "base-100": "#1E293B",
          "base-200": "#0F172A",
          "base-300": "#334155",
          "base-content": "#F1F5F9",
        },
      },
    ],
    darkTheme: "dark",
  },
}
