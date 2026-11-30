import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Same floor as Tailwind v4: Chrome/Edge 111, Firefox 128, Safari 16.4.
  build: { target: ["es2022", "chrome111", "edge111", "firefox128", "safari16.4"] },
});
