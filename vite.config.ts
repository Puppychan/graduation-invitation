import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import AutoImport from "unplugin-auto-import/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // React hooks/APIs and our utils/context exports need no import line
    AutoImport({
      imports: ["react"],
      dirs: ["./src/utils", "./src/context"],
      dts: "./src/auto-imports.d.ts",
    }),
  ],
  // Same floor as Tailwind v4: Chrome/Edge 111, Firefox 128, Safari 16.4.
  build: { target: ["es2022", "chrome111", "edge111", "firefox128", "safari16.4"] },
});
