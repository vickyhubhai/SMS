// ============================================
// Academy Ledger - Centralized Logger Utility
// ============================================

export const logger = {
  info: (msg: string, details?: any) => {
    console.info(
      `[INFO] [${new Date().toISOString()}] ${msg}`,
      details ? JSON.stringify(details, null, 2) : ""
    );
  },
  warn: (msg: string, details?: any) => {
    console.warn(
      `[WARN] [${new Date().toISOString()}] ${msg}`,
      details ? JSON.stringify(details, null, 2) : ""
    );
  },
  error: (msg: string, error?: any) => {
    console.error(
      `[ERROR] [${new Date().toISOString()}] ${msg}`,
      error instanceof Error ? error.stack : error ? JSON.stringify(error, null, 2) : ""
    );
  },
};
