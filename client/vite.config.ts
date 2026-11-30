import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"), // Use absolute path
    },
  },
  server: {
    strictPort: true,
    host: true,
  },
  build: {
    outDir: "dist",
    rollupOptions: {
      output: {
        // Stable vendor chunks cache across deploys and keep the app chunk small.
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          motion: ["framer-motion"],
          redux: ["@reduxjs/toolkit", "react-redux"],
        },
      },
    },
  },
});
