/** upload = iOS Shortcut, read = widgets. */
export type TokenScope = "upload" | "read";
export type Token = { id: string; name: string; scope: TokenScope; createdAt: string; lastUsedAt: string | null };
/** The secret is shown once. */
export type NewToken = { token: Token; secret: string };
