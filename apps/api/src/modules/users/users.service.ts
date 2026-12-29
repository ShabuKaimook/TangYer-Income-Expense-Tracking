import { notFound } from "@/lib/errors";
import type { UsersRepository } from "@/modules/users/users.repository";

export const createUsersService = (users: UsersRepository) => ({
  exists: async (id: string) => (await users.findById(id)) !== undefined,
  get: async (id: string) => {
    const user = await users.findById(id);
    if (!user) throw notFound("User");
    return { name: user.name, email: user.email };
  },
});

export type UsersService = ReturnType<typeof createUsersService>;
