import type { NextConfig } from "next";

const API_URL = (process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  /**
   * BetterAuth lives on the Express server. Proxying /api/auth/* through THIS origin makes the
   * session cookie first-party (reload-safe, Safari-safe, visible to proxy.ts and server components).
   * Google's OAuth redirect URI is therefore `<this origin>/api/auth/callback/google`.
   */
  async rewrites() {
    return [{ source: "/api/auth/:path*", destination: `${API_URL}/api/auth/:path*` }];
  },

  images: {
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" }, // Google profile photos
      { protocol: "https", hostname: "i.ibb.co" }, // ImgBB uploads
    ],
  },
};

export default nextConfig;
