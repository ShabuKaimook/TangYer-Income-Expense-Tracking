/** The only file that reads `process.env`. Everything else imports `env`. */
const loadEnv = () => {
  const read = (name: string, fallback: string) => process.env[name] || fallback;

  const readPort = () => {
    const port = Number(read("PORT", "3000"));
    if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new Error("PORT must be from 1 to 65535");
    return port;
  };

  return {
    databaseUrl: read("DATABASE_URL", "file:./data/dev.db"),
    databaseAuthToken: process.env.DATABASE_AUTH_TOKEN || undefined,
    imageDir: read("IMAGE_DIR", "./data/slips"),
    port: readPort(),
    isProduction: process.env.NODE_ENV === "production",
  };
};

export const env = loadEnv();
