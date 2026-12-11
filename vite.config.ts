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
  build: {
    target: ["es2022", "chrome111", "edge111", "firefox128", "safari16.4"],
    // three.js alone is ~690 kB minified and can't be split further; the 3D
    // scene is lazy-loaded during the intro, so this size is expected.
    chunkSizeWarningLimit: 700,
    rolldownOptions: {
      output: {
        // Keep libraries in their own chunks so a redeploy of app code
        // doesn't make visitors re-download three.js.
        codeSplitting: {
          // Don't drag shared deps like React into these chunks, or the
          // intro page would have to load them up front.
          includeDependenciesRecursively: false,
          groups: [
            { name: "three", test: /[\\/]node_modules[\\/]three[\\/]/ },
            {
              name: "react-three",
              test: /[\\/]node_modules[\\/](@react-three[\\/]|three-stdlib|troika-|postprocessing|camera-controls|n8ao|@monogrid[\\/]gainmap-js|bidi-js|webgl-sdf-generator)/,
            },
          ],
        },
      },
    },
  },
});
