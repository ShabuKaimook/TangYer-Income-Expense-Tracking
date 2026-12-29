/** Drizzle wraps the database error, so the code is looked up through its causes. */
export const isUniqueError = (error: unknown): boolean => {
  if (!(error instanceof Error)) return false;
  if (/UNIQUE constraint failed/.test(error.message)) return true;
  return isUniqueError(error.cause);
};
