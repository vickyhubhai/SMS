// ============================================
// Academy Ledger - Environment Variable Validator
// ============================================

import { logger } from "./logger";

const REQUIRED_SERVER_ENVS = [
  "MONGODB_URI",
  "JWT_SECRET",
];

const REQUIRED_PUBLIC_ENVS = [
  "NEXT_PUBLIC_APP_URL",
];

export function validateEnv() {
  const missingServer: string[] = [];
  const missingPublic: string[] = [];

  // Server-only checks
  if (typeof window === "undefined") {
    for (const env of REQUIRED_SERVER_ENVS) {
      if (!process.env[env]) {
        missingServer.push(env);
      }
    }
  }

  // Public checks (both client and server)
  for (const env of REQUIRED_PUBLIC_ENVS) {
    if (!process.env[env]) {
      missingPublic.push(env);
    }
  }

  if (missingServer.length > 0 || missingPublic.length > 0) {
    const errorMsg = `Missing environment variables! Server: [${missingServer.join(
      ", "
    )}], Public: [${missingPublic.join(", ")}]`;
    logger.error(errorMsg);
    
    // In production build or server-side, fail-fast for critical security keys if server-side
    if (typeof window === "undefined" && missingServer.some(env => ["MONGODB_URI", "JWT_SECRET"].includes(env))) {
      if (process.env.NEXT_PHASE === "phase-production-build" || process.env.NEXT_BUILD) {
        logger.warn(`Bypassing environment validation error during build: ${errorMsg}`);
        return;
      }
      throw new Error(`CRITICAL CONFIGURATION ERROR: ${errorMsg}`);
    }
  } else {
    logger.info("Environment configuration validated successfully.");
  }
}
