/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef9ff",
          100: "#d8f1ff",
          400: "#23b3ff",
          500: "#0095e8",
          700: "#006aa6",
          900: "#0b2942"
        }
      },
      boxShadow: {
        soft: "0 10px 30px rgba(2, 44, 84, 0.12)"
      }
    }
  },
  plugins: []
};

