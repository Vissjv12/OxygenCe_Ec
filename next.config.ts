import type { NextConfig } from "next";
import { networkInterfaces } from "os";

const isDev = process.env.NODE_ENV !== "production";

function obtenerOrigenesDevLocales(): string[] {
  if (!isDev) return [];
  const origenes = new Set<string>(["localhost", "127.0.0.1"]);
  const interfaces = networkInterfaces();
  for (const entradas of Object.values(interfaces)) {
    for (const info of entradas ?? []) {
      if (info.family === "IPv4" && !info.internal) {
        origenes.add(info.address);
      }
    }
  }
  return Array.from(origenes);
}

const cspPublicDirectives = [
  "default-src 'self'",
  "img-src 'self' https://res.cloudinary.com data: blob:",
  "font-src 'self' https://fonts.gstatic.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  `connect-src 'self' https://api.cloudinary.com${isDev ? " ws: wss:" : ""}`,
  "object-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(!isDev ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeadersPublic = [
  ...(!isDev
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]
    : []),
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  {
    key: "Content-Security-Policy",
    value: cspPublicDirectives,
  },
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  allowedDevOrigins: obtenerOrigenesDevLocales(),
  outputFileTracingExcludes: {
    "/*": ["./scripts/**/*", "./documentacion/**/*", "./public/productos/**/*", "./tests/**/*"],
    "next-server": ["./scripts/**/*", "./documentacion/**/*", "./public/productos/**/*", "./tests/**/*"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  async headers() {
    return [
      {
        // Las rutas /admin/* reciben CSP estricta con nonce dinámico desde src/proxy.ts
        source: "/((?!admin).*)",
        headers: securityHeadersPublic,
      },
    ];
  },
};

export default nextConfig;
