import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  // CLAUDE.md is the only instructions file, so Next.js doesn't write its own.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // The module of before is now two. Phones may still have its addresses.
  redirects: async () => [
    { source: "/body", destination: "/fitness", permanent: false },
    {
      source: "/body/health",
      destination: "/health/wellbeing",
      permanent: false,
    },
    { source: "/body/:page", destination: "/fitness/:page", permanent: false },
  ],
  // The other corner holds the menu of the person.
  devIndicators: { position: "bottom-right" },
};

const withNextIntl = createNextIntlPlugin("./src/shared/i18n/request.ts");

export default withNextIntl(nextConfig);
