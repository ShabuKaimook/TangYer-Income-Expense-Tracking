/** What a handler gets from the router. */
export type WithUser = { userId: string };
export type WithId = WithUser & { params: { id: string } };
export type WithImage = { body: { image: File } };
