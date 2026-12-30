import { describe, expect, it } from "vitest";

import { getLanAddresses } from "@/lib/config/network";
import { resolveOrigin } from "@/lib/config/origin";

describe("resolveOrigin", () => {
  it("prefers the configured origin", () => {
    expect(
      resolveOrigin({
        configured: "https://codigo.example",
        host: "other.example",
        protocol: "https",
      }),
    ).toBe("https://codigo.example");
  });

  it("uses the public host the visitor opened", () => {
    expect(
      resolveOrigin({ host: "codigo.vercel.app", protocol: "https" }),
    ).toBe("https://codigo.vercel.app");
  });

  it.each(["localhost:3000", "127.0.0.1:3000"])(
    "replaces %s with the computer's network address",
    (host) => {
      expect(
        resolveOrigin({ host, protocol: "http", lanAddress: "192.168.1.50" }),
      ).toBe("http://192.168.1.50:3000");
    },
  );
});

describe("getLanAddresses", () => {
  it("lists external IPv4 addresses with physical interfaces first", () => {
    const address = (value: string, internal = false) => ({
      address: value,
      family: "IPv4" as const,
      internal,
      netmask: "255.255.255.0",
      mac: "00:00:00:00:00:00",
      cidr: null,
    });
    expect(
      getLanAddresses({
        lo0: [address("127.0.0.1", true)],
        utun3: [address("10.8.0.2")],
        en0: [address("192.168.1.50")],
      }),
    ).toEqual(["192.168.1.50", "10.8.0.2"]);
  });
});
