import { Elysia } from "elysia";
import type { Database } from "@/db/database";
import { AppError, statusOf } from "@/lib/errors";
import { createFakeAuth } from "@/lib/fake-auth";
import type { ImageStorage } from "@/lib/image-storage";
import { createAccountsHandler } from "@/modules/accounts/accounts.handler";
import { createAccountsRepository } from "@/modules/accounts/accounts.repository";
import { createAccountsRouter } from "@/modules/accounts/accounts.router";
import { createAccountsService } from "@/modules/accounts/accounts.service";
import { createAnalyticsHandler } from "@/modules/analytics/analytics.handler";
import { createAnalyticsRepository } from "@/modules/analytics/analytics.repository";
import { createAnalyticsRouter } from "@/modules/analytics/analytics.router";
import { createAnalyticsService } from "@/modules/analytics/analytics.service";
import { createBudgetsHandler } from "@/modules/budgets/budgets.handler";
import { createBudgetsRepository } from "@/modules/budgets/budgets.repository";
import { createBudgetsRouter } from "@/modules/budgets/budgets.router";
import { createBudgetsService } from "@/modules/budgets/budgets.service";
import { createCategoriesHandler } from "@/modules/categories/categories.handler";
import { createCategoriesRepository } from "@/modules/categories/categories.repository";
import { createCategoriesRouter } from "@/modules/categories/categories.router";
import { createCategoriesService } from "@/modules/categories/categories.service";
import { createPayeesHandler } from "@/modules/payees/payees.handler";
import { createPayeesRepository } from "@/modules/payees/payees.repository";
import { createPayeesRouter } from "@/modules/payees/payees.router";
import { createPayeesService } from "@/modules/payees/payees.service";
import { createSlipImages } from "@/modules/slips/slip-images.service";
import { createSlipsHandler } from "@/modules/slips/slips.handler";
import { createSlipsRepository } from "@/modules/slips/slips.repository";
import { createSlipsRouter } from "@/modules/slips/slips.router";
import { createSlipsService } from "@/modules/slips/slips.service";
import { createTransactionsHandler } from "@/modules/transactions/transactions.handler";
import { createTransactionsRepository } from "@/modules/transactions/transactions.repository";
import { createTransactionsRouter } from "@/modules/transactions/transactions.router";
import { createTransactionsService } from "@/modules/transactions/transactions.service";
import { createUsersHandler } from "@/modules/users/users.handler";
import { createUsersRepository } from "@/modules/users/users.repository";
import { createUsersRouter } from "@/modules/users/users.router";
import { createUsersService } from "@/modules/users/users.service";

const errorBody = (code: string, message: string) => ({ error: { code, message } });

/** Builds every module: repository, then service, then handler, then router. */
export const createApp = (database: Database, storage: ImageStorage) => {
  const users = createUsersService(createUsersRepository(database));
  const accounts = createAccountsService(createAccountsRepository(database));
  const categories = createCategoriesService(createCategoriesRepository(database));
  const slipsRepository = createSlipsRepository(database);
  const images = createSlipImages(slipsRepository, storage);
  const transactions = createTransactionsService({
    transactions: createTransactionsRepository(database),
    accounts,
    categories,
    images,
  });
  const slips = createSlipsService({ slips: slipsRepository, images, transactions });
  const budgets = createBudgetsService({ budgets: createBudgetsRepository(database), categories });
  const payees = createPayeesService({ payees: createPayeesRepository(database), categories });
  const analytics = createAnalyticsService(createAnalyticsRepository(database));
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
    .use(createUsersRouter(auth, createUsersHandler(users)))
    .use(createAccountsRouter(auth, createAccountsHandler(accounts)))
    .use(createCategoriesRouter(auth, createCategoriesHandler(categories)))
    .use(createTransactionsRouter(auth, createTransactionsHandler(transactions)))
    .use(createBudgetsRouter(auth, createBudgetsHandler(budgets)))
    .use(createAnalyticsRouter(auth, createAnalyticsHandler(analytics)))
    .use(createSlipsRouter(auth, createSlipsHandler(slips)))
    .use(createPayeesRouter(auth, createPayeesHandler(payees)));
};

export type App = ReturnType<typeof createApp>;
