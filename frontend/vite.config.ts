import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
    },
  },
  build: {
    // Three.js is intentionally isolated in a lazy lab chunk (~720 kB) and is
    // never part of the landing or lesson-text critical path.
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          three: ["three"],
          "react-three": ["@react-three/fiber", "@react-three/drei"],
        },
      },
    },
  },
});
