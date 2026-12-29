const { DATABASE_URL, DATABASE_AUTH_TOKEN, PORT, IMAGE_DIR, NODE_ENV } = process.env;

const port = Number(PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new Error("PORT must be a number from 1 to 65535");

export const env = {
  databaseUrl: DATABASE_URL || "file:./data/dev.db",
  databaseAuthToken: DATABASE_AUTH_TOKEN || undefined,
  imageDir: IMAGE_DIR || "./data/slips",
  port,
  isProduction: NODE_ENV === "production",
};
