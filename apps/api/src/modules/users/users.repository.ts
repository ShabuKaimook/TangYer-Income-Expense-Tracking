import { eq } from "drizzle-orm";
import { first } from "@/db/first";
import type { Database } from "@/db/database";

export const createUsersRepository = ({ db, tables }: Database) => {
  const { users } = tables;

  const findById = (id: string) =>
    first(db.select({ id: users.id, name: users.name, email: users.email }).from(users).where(eq(users.id, id)));

  return { findById };
};

export type UsersRepository = ReturnType<typeof createUsersRepository>;
