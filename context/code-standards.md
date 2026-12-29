# Code Standards

## General

- Keep modules small and single-purpose
- Fix root causes, do not layer workarounds
- Do not mix unrelated concerns in one component, handler or
  service
- Put shared money and date logic in `lib/`, never copy it
  between modules

## TypeScript

- Strict mode is required throughout the project
- Avoid `any`. Use explicit types, or `unknown` and narrow it.
- Validate external input at the boundary before trusting it:
  requests, AI output and environment variables
- Infer database types from the Drizzle schema instead of
  writing them twice
- Name money values with their unit, such as `amountSatang`

## Functions

- Write every function as a `const` arrow function, in the API and the
  web app: helpers, hooks, components and the shadcn/ui files too
- A helper that only one function needs is a `const` inside it
- Repositories, services and handlers are a `create…` function. Each
  action is a `const` inside it, and the last line returns them:

```ts
export const createAccountsService = (repo: AccountsRepository) => {
  const list = (userId: string) => repo.list(userId);

  const remove = async (userId: string, id: string) => {
    const removed = await repo.remove(userId, id);
    if (!removed) throw notFound("Account");
  };

  return { list, remove };
};
```

## Environment Variables

- Each app has one `src/env.ts` that reads, checks and exports `env`:
  `apps/api/src/env.ts` and `apps/web/src/env.ts`
- Nothing else uses `process.env` or `import.meta.env`
- Add every new variable to that app's `.env.example`
- Everyone can read `VITE_` variables in the browser. Never put a
  secret in one.

## Elysia

- Follow `router -> handler -> service -> repository`
- **Router**: paths, validation schemas and auth guards
- **Handler**: turns a request into a service call and the
  result into a response. No business rules.
- **Service**: business rules. Does not know about HTTP.
- **Repository**: the only layer that runs database queries
- A module calls another module through its service, not its
  repository

## React and TanStack

- Use TanStack Query for all server data. Do not copy it into
  local state, except for form drafts.
- Keep query keys and API calls inside the matching feature
  folder
- Invalidate transactions, analytics and budget queries after a
  transaction changes
- Keep filters, month and period in URL search params through
  TanStack Router
- Use `useInfiniteQuery` for the transaction list, 30 per page
- Every page handles loading, empty and error states
- Each route file loads as its own chunk (`autoCodeSplitting`). Keep
  Recharts out of components that the Transactions page uses.
- Use Motion for animation and Recharts for charts. Do not add
  other animation or chart libraries.

## Styling

- Follow `ui-context.md` for all UI work
- Do not add colors, fonts or component libraries that are not
  in it
- Use CSS custom property tokens, no hardcoded hex values
- Use only standard Tailwind sizes, no custom values in brackets
- Check `/dev` for a shared component before making a new one
- Keep fixed UI text in `lib/text.ts`

## API Routes

- Validate and parse input before any logic runs
- Enforce auth, token scope and ownership before any read or
  mutation
- Return 404, not 403, for data owned by another user
- Return consistent, predictable response and error shapes
- Check file type and size on every image upload
- Never log tokens, passwords, slip images or full AI results

## AI Slip Reading

- Request structured JSON and validate it against a schema
- Treat AI output as untrusted input
- Return `null` for missing fields. Never fill in a guess.
- Keep the prompt and output schema together in one place
- Test prompt changes against the saved set of test slips

## Data and Storage

- Structured data belongs in the database
- Slip images belong in object storage, never in the database
- Store money as integer satang
- Convert Buddhist years before saving, and group by
  `Asia/Bangkok`
- Change the schema only through Drizzle migrations
- The app runs on SQLite and Postgres. Change a table in both
  `db/sqlite/schema.ts` and `db/postgres/schema.ts`, then run
  `bun run db:generate`. The type check fails when they differ.
- A repository gets `{ db, tables, runAll, dayOf }` and never imports a
  schema or a driver. Use `first()` for one row, `runAll` to save
  several things at once, and `dayOf` to group by day. Other raw SQL
  must work in both.
- Send `createdAt: new Date()` with every new row. The default in
  SQLite only counts whole seconds, which mixes up the order.
- `bun run test` runs every API test on both databases
- Never commit real slips or secrets to the repository

## Testing

- Unit test money, date, transaction type and budget logic
- Test that one user cannot access another user's data
- Test that duplicate slips are rejected

## File Organization

- `apps/api/src/modules/`: one folder per API domain
- `apps/api/src/lib/`: AI, storage, date and money helpers
- `apps/api/src/db/`: Drizzle schema and migrations
- `apps/web/src/routes/`: pages and route definitions
- `apps/web/src/features/`: components and queries by domain
- `apps/web/src/components/ui/`: shadcn/ui style components
- `apps/web/src/components/shared/`: components used by more than
  one page
- `apps/web/src/dev/`: the `/dev` component page
- `apps/web/src/lib/`: API client and shared helpers
- `scriptable/`: Home Screen widget scripts
