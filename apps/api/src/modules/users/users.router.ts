import { Elysia } from "elysia";
import type { Auth } from "@/lib/fake-auth";
import type { UsersHandler } from "@/modules/users/users.handler";

export const createUsersRouter = (auth: Auth, handler: UsersHandler) =>
  new Elysia({ prefix: "/me" }).use(auth).get("/", handler.me);
