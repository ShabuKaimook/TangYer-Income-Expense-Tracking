/** The only file that reads `process.env`. Everything else imports `env`. */
const loadEnv = () => {
  const read = (name: string, fallback: string) => process.env[name] || fallback;

  const databaseUrl = read("DATABASE_URL", "file:./data/dev.db");

  /** The start of the URL says which database it is. */
  const readDialect = () => {
    if (/^postgres(ql)?:/.test(databaseUrl)) return "postgres";
    if (/^(file|libsql|https?|wss?):/.test(databaseUrl)) return "sqlite";
    // The URL can hold a password, so it is never part of the message.
    throw new Error("DATABASE_URL must start with file:, libsql: or postgres:");
  };

  const readPort = () => {
    const port = Number(read("PORT", "3000"));
    if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new Error("PORT must be from 1 to 65535");
    return port;
  };

  return {
    databaseUrl,
    databaseDialect: readDialect(),
    databaseAuthToken: process.env.DATABASE_AUTH_TOKEN || undefined,
    imageDir: read("IMAGE_DIR", "./data/slips"),
    port: readPort(),
    isProduction: process.env.NODE_ENV === "production",
  };
};

export const env = loadEnv();
