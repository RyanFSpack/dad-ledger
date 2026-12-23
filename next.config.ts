import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

const nextConfig: NextConfig = {
  transpilePackages: ["next-mdx-remote"],
  images: {
    minimumCacheTTL: 2678400,
    formats: ["image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/vi/**",
      },
    ],
  },
  async redirects() {
    return [
      // /blog?tag=* is a 301 in src/proxy.ts. A next.config redirect
      // keeps the original query, so /blog?tag=faith would redirect to itself.
      { source: "/crypto", destination: "/", statusCode: 301 },
      { source: "/store", destination: "/", statusCode: 301 },
      { source: "/contact", destination: "/about", statusCode: 301 },
      { source: "/library", destination: "/", statusCode: 301 },
      { source: "/login", destination: "/", statusCode: 301 },
    ];
  },
};

const hasSentryAuthToken = Boolean(process.env.SENTRY_AUTH_TOKEN);

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: true,
  sourcemaps: {
    upload: hasSentryAuthToken,
    injectDebugIds: hasSentryAuthToken,
  },
});
