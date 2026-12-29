import { Elysia, t } from "elysia";
import type { Auth } from "@/lib/fake-auth";
import type { CategoriesHandler } from "@/modules/categories/categories.handler";

/** Same keys as `lib/categories.ts` in the web app. Gray and the transfer icon belong to transfers. */
const icons = [
  "utensils",
  "coffee",
  "bag",
  "cart",
  "shirt",
  "gift",
  "house",
  "zap",
  "phone",
  "car",
  "bus",
  "fuel",
  "plane",
  "ticket",
  "game",
  "heart",
  "pill",
  "gym",
  "school",
  "book",
  "pet",
  "cash",
  "work",
  "savings",
] as const;
const colors = ["orange", "blue", "pink", "indigo", "purple", "teal", "green", "lime"] as const;

const body = t.Object({
  kind: t.UnionEnum(["expense", "income"]),
  name: t.String({ minLength: 1, maxLength: 200 }),
  icon: t.UnionEnum(icons),
  color: t.UnionEnum(colors),
});

export const createCategoriesRouter = (auth: Auth, handler: CategoriesHandler) =>
  new Elysia({ prefix: "/categories" })
    .use(auth)
    .get("/", handler.list)
    .post("/", handler.create, { body })
    .patch("/:id", handler.update, { body });
