// vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // base: "./",
  build: {
    outDir: "dist",
    chunkSizeWarningLimit: 10000
  },
  server: {
    proxy: {
      "/auth": "https://quotation-backend-hjv3.onrender.com",
      "/api": "https://quotation-backend-hjv3.onrender.com",
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "@components": path.resolve(__dirname, "src/components"),
      "@utils": path.resolve(__dirname, "src/lib/utils"),
      "@ui": path.resolve(__dirname, "src/components/ui"),
      "@lib": path.resolve(__dirname, "src/lib"),
      "@hooks": path.resolve(__dirname, "src/hooks"),
    },
  },

  // 🔥 IMPORTANT FOR RENDER
  preview: {
    host: "0.0.0.0",         // required on Render
    port: process.env.PORT,  // Render assigns port dynamically
    allowedHosts: ["quotation-frontend.onrender.com"],
  },
});
