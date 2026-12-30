import type { NextConfig } from "next";

import { getLanAddresses } from "./src/lib/config/network";

const nextConfig: NextConfig = {
  // Lets phones on the same Wi-Fi use the development server.
  allowedDevOrigins: ["127.0.0.1", ...getLanAddresses()],
};

export default nextConfig;
