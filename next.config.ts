import type { NextConfig } from "next";
import { config, isProductionSite } from "./lib/config.ts";

const wordpressOrigin = new URL(
  process.env.WORDPRESS_SITE_URL ?? "https://medicinasagrada.com.br",
);

const allowedPlayers = "https://www.youtube.com https://youtube.com https://www.youtube-nocookie.com https://player.vimeo.com";

// Observe tighter resource rules before enforcing them on legacy CMS content.
// Inline Next.js hydration needs nonces or hashes before script-src can be strict.
const reportOnlyCsp = [
  "default-src 'self'",
  `script-src 'self'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline' https://use.typekit.net https://p.typekit.net",
  "font-src 'self' data: https://use.typekit.net https://p.typekit.net",
  `img-src 'self' data: blob: ${wordpressOrigin.origin} https://i.ytimg.com https://img.youtube.com https://*.cdninstagram.com https://*.fbcdn.net`,
  `connect-src 'self'${process.env.NODE_ENV === "development" ? " ws: wss:" : ""}`,
  `frame-src ${allowedPlayers}`,
  "object-src 'none'",
  "base-uri 'self'",
  "report-uri /api/csp-report/",
  "report-to csp",
].join("; ");

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  ...(Number.isInteger(Number(process.env.NEXT_BUILD_CPUS)) && Number(process.env.NEXT_BUILD_CPUS) > 0
    ? { experimental: { cpus: Number(process.env.NEXT_BUILD_CPUS) } }
    : {}),
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
  trailingSlash: true,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90],
    localPatterns: [
      {
        pathname: "/assets/**",
        search: "",
      },
      {
        pathname: "/assets/home/conexao-ancestral/conexao-ancestral-collage-*.webp",
        search: "?v=20261021-1",
      },
      {
        pathname: "/assets/ethnicity-headers/**",
      },
    ],
    remotePatterns: [
      ...[
        "medicinasagrada.com.br",
        "www.medicinasagrada.com.br",
        "checkout.medicinasagrada.com.br",
      ]
        .filter(hostname => hostname !== wordpressOrigin.hostname)
        .map(hostname => ({ protocol: "https" as const, hostname, pathname: "/wp-content/uploads/**" })),
      {
        protocol: wordpressOrigin.protocol.replace(":", "") as "http" | "https",
        hostname: wordpressOrigin.hostname,
        port: wordpressOrigin.port,
        pathname: "/wp-content/uploads/**",
      },
    ],
  },
  async rewrites() {
    // Preserve existing indexed media URLs after the public domain moves to Next.
    // Only uploads are proxied; WordPress administration and APIs are not exposed.
    if (wordpressOrigin.origin === new URL(config.siteUrl).origin) return [];
    return [{ source: "/wp-content/uploads/:path*", destination: `${wordpressOrigin.origin}/wp-content/uploads/:path*` }];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          ...(!isProductionSite ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : []),
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value: `frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self' https://medicinasagrada.us20.list-manage.com; script-src-attr 'none'; frame-src ${allowedPlayers}; report-uri /api/csp-report/; report-to csp`,
          },
          {
            key: "Content-Security-Policy-Report-Only",
            value: reportOnlyCsp,
          },
          {
            key: "Reporting-Endpoints",
            value: `csp="${config.siteUrl}/api/csp-report/"`,
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin",
          },
          ...(process.env.NODE_ENV === "production"
            ? [{ key: "Strict-Transport-Security", value: "max-age=86400" }]
            : []),
        ],
      },
    ];
  },
};

export default nextConfig;
