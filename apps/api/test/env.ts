/** The only test file that reads `process.env`. `bun run test` runs everything once for each database. */
const loadTestEnv = () => ({ usePostgres: process.env.TEST_DATABASE === "postgres" });

export const testEnv = loadTestEnv();
