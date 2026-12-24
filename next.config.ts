import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Inlined at build time, so the browser knows this server cannot fetch transcripts (client/lib/transcripts.ts).
  env: { ON_VERCEL: process.env.VERCEL ? "1" : "" },
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        // YouTube refuses to play embeds that send no referrer, so the origin must stay.
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    },
  ],
  // Native / Node-heavy deps stay out of the bundle and load from node_modules.
  serverExternalPackages: ["pg", "youtubei.js", "youtube-transcript-plus"],
};

export default nextConfig;
