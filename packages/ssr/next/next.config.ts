import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // the smoke test serves the production build on its own port
  poweredByHeader: false,
};

export default nextConfig;
