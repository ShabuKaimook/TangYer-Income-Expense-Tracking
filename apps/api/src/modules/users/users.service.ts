import { notFound } from "@/lib/errors";
import type { UsersRepository } from "@/modules/users/users.repository";

export const createUsersService = (repo: UsersRepository) => {
  const exists = async (id: string) => (await repo.findById(id)) !== undefined;

  const get = async (id: string) => {
    const user = await repo.findById(id);
    if (!user) throw notFound("User");
    return { name: user.name, email: user.email };
  };

  return { exists, get };
};

export type UsersService = ReturnType<typeof createUsersService>;
