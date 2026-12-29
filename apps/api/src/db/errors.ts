/** SQLite says "UNIQUE constraint failed", and Postgres "violates unique constraint". */
const UNIQUE = /unique constraint failed|violates unique constraint/i;

/** Drizzle wraps the database error, so its causes are checked too. */
export const isUniqueError = (error: unknown): boolean =>
  error instanceof Error && (UNIQUE.test(error.message) || isUniqueError(error.cause));
