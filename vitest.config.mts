import { defineConfig } from "vitest/config";

// Unit tests for the zone's pure logic (lib/**). Pages and Server Actions are covered by the workspace e2e suite.
export default defineConfig({
  test: {
    environment: "node",
    include: ["lib/**/*.test.ts"],
  },
});
