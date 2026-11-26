import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/characters": "http://localhost:3000",
      "/catalog": "http://localhost:3000",
    },
  },
});
