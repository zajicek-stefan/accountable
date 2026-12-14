import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// The backend's address; the end-to-end tests point this at their own server.
const apiTarget = process.env.ACCOUNTABLE_API ?? "http://127.0.0.1:8000";

export default defineConfig({
  plugins: [react()],
  server: {
    port: Number(process.env.ACCOUNTABLE_WEB_PORT ?? 5173),
    strictPort: true,
    proxy: { "/api": apiTarget },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test-setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
