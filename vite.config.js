import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// `npm run dev:worker` serves the API and uploaded images on this port.
const worker = "http://localhost:8787";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { "/api": worker, "/media": worker },
  },
});
