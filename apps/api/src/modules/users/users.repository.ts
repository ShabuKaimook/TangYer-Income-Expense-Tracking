import { eq } from "drizzle-orm";
import type { Db } from "@/db/client";
import { users } from "@/db/schema";

export const createUsersRepository = (db: Db) => {
  const findById = (id: string) =>
    db.query.users.findFirst({ where: eq(users.id, id), columns: { id: true, name: true, email: true } });

  return { findById };
};

export type UsersRepository = ReturnType<typeof createUsersRepository>;
