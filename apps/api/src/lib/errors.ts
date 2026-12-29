const statuses = { unauthorized: 401, not_found: 404, conflict: 409, invalid: 422 } as const;

export type ErrorCode = keyof typeof statuses;

/** Thrown by services. The app turns it into a response, so services do not know about HTTP. */
export class AppError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string,
  ) {
    super(message);
  }
}

export const statusOf = (code: ErrorCode) => statuses[code];

/** Also used for data of another user, so nobody learns that it exists. */
export const notFound = (what: string) => new AppError("not_found", `${what} not found`);
