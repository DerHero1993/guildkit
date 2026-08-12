import type { NextConfig } from "next";
import { resolve } from "node:path";

function loadEnv(file: string) {
  try {
    process.loadEnvFile(resolve(process.cwd(), file));
  } catch {
    // optional in production where env is injected
  }
}

loadEnv("../../.env");
loadEnv(".env.local");

const nextConfig: NextConfig = {
  transpilePackages: ["@guildkit/db", "@guildkit/shared"],
  serverExternalPackages: ["@prisma/client", "prisma"],
};

export default nextConfig;
