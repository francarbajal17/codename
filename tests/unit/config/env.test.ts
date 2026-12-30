import { describe, expect, it } from "vitest";

import { parseServerEnv } from "@/lib/config/env";

describe("parseServerEnv", () => {
  it("uses the local file store when development credentials are absent", () => {
    expect(parseServerEnv({ NODE_ENV: "development" })).toMatchObject({
      appOrigin: "http://192.168.1.234:3000",
      useLocalStore: true,
    });
  });

  it("rejects a partial Redis configuration", () => {
    expect(() =>
      parseServerEnv({
        NODE_ENV: "development",
        UPSTASH_REDIS_REST_URL: "https://example.upstash.io",
      }),
    ).toThrow("UPSTASH_REDIS_REST_TOKEN");
  });

  it("accepts local development without an explicit origin", () => {
    expect(
      parseServerEnv({
        NODE_ENV: "development",
        UPSTASH_REDIS_REST_URL: "https://example.upstash.io",
        UPSTASH_REDIS_REST_TOKEN: "token",
      }),
    ).toMatchObject({
      appOrigin: "http://192.168.1.234:3000",
      useLocalStore: false,
    });
  });

  it("requires a trusted HTTPS origin in production", () => {
    expect(() =>
      parseServerEnv({
        NODE_ENV: "production",
        UPSTASH_REDIS_REST_URL: "https://example.upstash.io",
        UPSTASH_REDIS_REST_TOKEN: "token",
      }),
    ).toThrow("APP_ORIGIN");
  });

  it("uses the current Vercel deployment URL when APP_ORIGIN is absent", () => {
    expect(
      parseServerEnv({
        NODE_ENV: "production",
        VERCEL_URL: "codename-preview.vercel.app",
        UPSTASH_REDIS_REST_URL: "https://example.upstash.io",
        UPSTASH_REDIS_REST_TOKEN: "token",
      }),
    ).toMatchObject({ appOrigin: "https://codename-preview.vercel.app" });
  });

  it("does not include credential values in errors", () => {
    expect(() =>
      parseServerEnv({
        NODE_ENV: "production",
        UPSTASH_REDIS_REST_URL: "not-a-url",
        UPSTASH_REDIS_REST_TOKEN: "super-secret-token",
        APP_ORIGIN: "https://codename.example",
      }),
    ).toThrowError(/UPSTASH_REDIS_REST_URL/);

    try {
      parseServerEnv({
        NODE_ENV: "production",
        UPSTASH_REDIS_REST_URL: "not-a-url",
        UPSTASH_REDIS_REST_TOKEN: "super-secret-token",
        APP_ORIGIN: "https://codename.example",
      });
    } catch (error) {
      expect(String(error)).not.toContain("super-secret-token");
    }
  });
});
