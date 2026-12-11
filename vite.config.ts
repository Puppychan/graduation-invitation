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
          // A group also takes in what its modules import. React gets its own
          // group first, so the 3D groups can't pull it in and force the intro
          // page to load them. (Don't use includeDependenciesRecursively:
          // false here: it breaks module init order and crashes the scene.)
          groups: [
            {
              name: "react",
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 30,
            },
            { name: "three", test: /[\\/]node_modules[\\/]three[\\/]/, priority: 20 },
            {
              name: "react-three",
              priority: 10,
              test: /[\\/]node_modules[\\/](@react-three[\\/]|three-stdlib|troika-|postprocessing|camera-controls|n8ao|@monogrid[\\/]gainmap-js|bidi-js|webgl-sdf-generator)/,
            },
          ],
        },
      },
    },
  },
});
