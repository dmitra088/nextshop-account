import { describe, expect, it } from "vitest";
import { parseEnv } from "./env";

describe("parseEnv", () => {
  it("falls back to the local defaults outside production", () => {
    expect(parseEnv({ NODE_ENV: "development" })).toEqual({
      PUBLIC_URL: "http://localhost:3000",
      AUTH_INTERNAL_URL: "http://localhost:4000",
      GIT_SHA: "dev",
    });
  });

  it("treats blank values as unset", () => {
    expect(parseEnv({ NODE_ENV: "development", PUBLIC_URL: "", GIT_SHA: "" }).PUBLIC_URL).toBe("http://localhost:3000");
  });

  it("requires both URLs in production", () => {
    expect(() => parseEnv({ NODE_ENV: "production" })).toThrow(/PUBLIC_URL is required.*AUTH_INTERNAL_URL is required/);
    expect(
      parseEnv({
        NODE_ENV: "production",
        PUBLIC_URL: "https://d111111abcdef8.cloudfront.net",
        AUTH_INTERNAL_URL: "http://auth-service:4000",
        GIT_SHA: "1a2b3c4",
      })
    ).toEqual({
      PUBLIC_URL: "https://d111111abcdef8.cloudfront.net",
      AUTH_INTERNAL_URL: "http://auth-service:4000",
      GIT_SHA: "1a2b3c4",
    });
  });

  it("rejects URLs that aren't http(s)", () => {
    expect(() => parseEnv({ NODE_ENV: "development", AUTH_INTERNAL_URL: "auth-service:4000" })).toThrow(
      /AUTH_INTERNAL_URL/
    );
    expect(() => parseEnv({ NODE_ENV: "development", PUBLIC_URL: "ftp://example.com" })).toThrow(/PUBLIC_URL/);
  });
});
