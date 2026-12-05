import type { NextConfig } from "next";
import { contentSecurityPolicy } from "./src/content/security";

const isDev = process.env.NODE_ENV === "development";

const csp = contentSecurityPolicy({ dev: isDev });

/** Versão estática para o GitHub Pages: páginas *.static.tsx no lugar das *.server.tsx. */
const pagesConfig: NextConfig = {
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? "",
  trailingSlash: true,
  pageExtensions: ["static.tsx", "static.ts", "tsx", "ts"],
  images: { unoptimized: true },
};

const serverConfig: NextConfig = {
  output: "standalone",
  pageExtensions: ["server.tsx", "server.ts", "tsx", "ts"],
  poweredByHeader: false,
  experimental: { serverActions: { bodySizeLimit: "26mb" } },
  serverExternalPackages: ["@libsql/client"],
  images: { remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" }] },
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        { key: "Content-Security-Policy", value: csp },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
      ],
    },
  ],
};

/** Cloudflare Workers: banco D1 e imagens servidas sem otimização (não há servidor de imagens). */
const cloudflareConfig: NextConfig = {
  ...serverConfig,
  images: { ...serverConfig.images, unoptimized: true },
  turbopack: {
    resolveAlias: {
      "@/server/db/driver": "./src/server/db/driver.cloudflare.ts",
      "./db/driver": "./src/server/db/driver.cloudflare.ts",
      "@/server/storage/driver": "./src/server/storage/driver.cloudflare.ts",
      "./storage/driver": "./src/server/storage/driver.cloudflare.ts",
    },
  },
};

export default process.env.NEXT_PUBLIC_STATIC === "1" ? pagesConfig : process.env.CLOUDFLARE === "1" ? cloudflareConfig : serverConfig;
