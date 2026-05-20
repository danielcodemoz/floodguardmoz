import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /** Minimal server bundle for the student USB / ZIP kit (see scripts/build-student-kit.ps1). */
  output: "standalone",
  outputFileTracingIncludes: {
    "/*": ["./prisma/**/*", "./node_modules/.prisma/**/*"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "recharts", "date-fns", "framer-motion"],
  },
};

export default nextConfig;
