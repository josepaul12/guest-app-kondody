
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  base: "/kondody_hotels/",
  server: {
    host: "::",
    port: 8080,
  },
  build: {
    outDir: "dist", // Use a different output directory
    emptyOutDir: true,
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(
    Boolean
  ),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // Explicitly set the environment mode
  mode,
  // Make sure environment variables are properly loaded
  envDir: process.cwd(),
}));
