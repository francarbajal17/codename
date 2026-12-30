import { describe, expect, it } from "vitest";

import { parseServerEnv } from "@/lib/config/env";

describe("parseServerEnv", () => {
  it("uses the local file store when development credentials are absent", () => {
    expect(parseServerEnv({ NODE_ENV: "development" })).toMatchObject({
      appOrigin: undefined,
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
      appOrigin: undefined,
      useLocalStore: false,
    });
  });

  it("rejects a configured origin without HTTPS in production", () => {
    expect(() =>
      parseServerEnv({
        NODE_ENV: "production",
        APP_ORIGIN: "http://codigo.example",
        UPSTASH_REDIS_REST_URL: "https://example.upstash.io",
        UPSTASH_REDIS_REST_TOKEN: "token",
      }),
    ).toThrow("APP_ORIGIN");
  });

  it("requires Redis in production", () => {
    expect(() => parseServerEnv({ NODE_ENV: "production" })).toThrow(
      "UPSTASH_REDIS_REST_URL",
    );
  });

  it("accepts the variable names set by the Vercel Marketplace", () => {
    expect(
      parseServerEnv({
        NODE_ENV: "production",
        KV_REST_API_URL: "https://example.upstash.io",
        KV_REST_API_TOKEN: "token",
      }),
    ).toMatchObject({
      redisUrl: "https://example.upstash.io",
      redisToken: "token",
      useLocalStore: false,
    });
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
