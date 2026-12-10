import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  skipTrailingSlashRedirect: true,
  async redirects() {
    return [
      {
        source: "/services/customs-clearance",
        destination: "/tarkhis-kala/",
        statusCode: 301,
      },
      {
        source: "/services/customs-clearance/",
        destination: "/tarkhis-kala/",
        statusCode: 301,
      },
    ];
  },
};

export default nextConfig;
