import type { UsersService } from "@/modules/users/users.service";

export const createUsersHandler = (users: UsersService) => ({
  me: ({ userId }: { userId: string }) => users.get(userId),
});

export type UsersHandler = ReturnType<typeof createUsersHandler>;
