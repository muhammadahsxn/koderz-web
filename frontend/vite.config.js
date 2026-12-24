// defineConfig helps the editor suggest valid settings
import { defineConfig } from "vite";
// the plugin that lets Vite understand React's JSX
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],            // turn on React support
  server: {
    proxy: {
      // Any request starting with /api is forwarded to our Express backend on port 5000.
      // So React can call "/api/courses" without CORS problems or hard-coding the port
      "/api": "http://localhost:5000"
    }
  }
});