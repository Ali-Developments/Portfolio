import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

function buildCsp({
  frameSrc = "'none'",
  frameAncestors = "'none'",
  objectSrc = "'none'",
}: {
  frameSrc?: string;
  frameAncestors?: string;
  objectSrc?: string;
} = {}) {
  return [
    "default-src 'self'",
    isDev
      ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
      : "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "media-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "worker-src 'self' blob:",
    `frame-src ${frameSrc}`,
    `frame-ancestors ${frameAncestors}`,
    `object-src ${objectSrc}`,
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

const cspDirectives = buildCsp();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
          },
          { key: "Content-Security-Policy", value: cspDirectives },
        ],
      },
      {
        source: "/resume",
        headers: [
          {
            key: "Content-Security-Policy",
            value: buildCsp({ frameSrc: "'self'", frameAncestors: "'none'", objectSrc: "'self'" }),
          },
        ],
      },
      {
        source: "/Ali_Mostafa_Resume.pdf",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Type", value: "application/pdf" },
          {
            key: "Content-Disposition",
            value: 'inline; filename="Ali_Mostafa_Resume.pdf"',
          },
          {
            key: "Content-Security-Policy",
            value: buildCsp({ frameSrc: "'self'", frameAncestors: "'self'", objectSrc: "'self'" }),
          },
        ],
      },
      {
        source: "/videos/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, must-revalidate" }],
      },
    ];
  },
  transpilePackages: ["three"],
  devIndicators: false,
};

export default nextConfig;
