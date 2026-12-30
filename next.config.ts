import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  // CLAUDE.md is the only instructions file, so Next.js doesn't write its own.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // The other corner holds the menu of the person.
  devIndicators: { position: "bottom-right" },
};

const withNextIntl = createNextIntlPlugin("./src/shared/i18n/request.ts");

export default withNextIntl(nextConfig);
