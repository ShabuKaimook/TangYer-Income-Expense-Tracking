import { Elysia } from "elysia";
import type { Db } from "@/db/client";
import { AppError, statusOf } from "@/lib/errors";
import { createFakeAuth } from "@/lib/fake-auth";
import { createUsersHandler } from "@/modules/users/users.handler";
import { createUsersRepository } from "@/modules/users/users.repository";
import { createUsersRouter } from "@/modules/users/users.router";
import { createUsersService } from "@/modules/users/users.service";

const errorBody = (code: string, message: string) => ({ error: { code, message } });

/** Builds every module: repository, then service, then handler, then router. */
export const createApp = (db: Db) => {
  const users = createUsersService(createUsersRepository(db));
  const auth = createFakeAuth(users.exists);

  return new Elysia({ prefix: "/api" })
    .onError(({ code, error, status }) => {
      if (error instanceof AppError) return status(statusOf(error.code), errorBody(error.code, error.message));
      if (code === "VALIDATION") return status(422, errorBody("invalid", "The request is not valid"));
      if (code === "PARSE") return status(400, errorBody("invalid", "The request body could not be read"));
      if (code === "NOT_FOUND") return status(404, errorBody("not_found", "Not found"));
      // The message only: request bodies and slip data must never reach the logs.
      console.error(error instanceof Error ? `${error.name}: ${error.message}` : "Unknown error");
      return status(500, errorBody("failed", "Something went wrong"));
    })
    .get("/health", () => ({ ok: true }))
    .use(createUsersRouter(auth, createUsersHandler(users)));
};

export type App = ReturnType<typeof createApp>;
