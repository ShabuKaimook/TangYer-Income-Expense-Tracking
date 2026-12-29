import type { UsersService } from "@/modules/users/users.service";

export const createUsersHandler = (users: UsersService) => {
  const me = ({ userId }: { userId: string }) => users.get(userId);

  return { me };
};

export type UsersHandler = ReturnType<typeof createUsersHandler>;
