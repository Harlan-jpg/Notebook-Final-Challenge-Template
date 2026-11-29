import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// Unit tests only: files named *.test.ts(x) under app/ or __tests__/.
export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    include: ["{app,__tests__}/**/*.test.{ts,tsx}"],
  },
});
