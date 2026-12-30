import { networkInterfaces } from "node:os";

/** IPv4 addresses other devices on the same network can use, Wi-Fi first. */
export function getLanAddresses(interfaces = networkInterfaces()): string[] {
  const isPhysical = (name: string) => /^(en|eth|wl)/.test(name);
  return Object.entries(interfaces)
    .sort(([a], [b]) => Number(isPhysical(b)) - Number(isPhysical(a)))
    .flatMap(([, addresses]) => addresses ?? [])
    .filter(({ family, internal }) => family === "IPv4" && !internal)
    .map(({ address }) => address);
}
