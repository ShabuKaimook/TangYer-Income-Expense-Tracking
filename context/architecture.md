# Architecture Context

## Stack

| Layer         | Technology                       | Role                                        |
| ------------- | -------------------------------- | ------------------------------------------- |
| Runtime       | Bun + TypeScript                 | Runs the API and tooling                    |
| API           | Elysia                           | REST API, also serves the built web app     |
| Web           | React (Vite)                     | Web app                                     |
| Routing       | TanStack Router                  | Web routes                                  |
| Server state  | TanStack Query                   | Fetching, caching and mutations             |
| UI            | Tailwind CSS + shadcn/ui (Radix) | Styling and components                      |
| Charts        | Recharts                         | Monthly chart and progress bars             |
| Animation     | Motion                           | Small interface animations                  |
| Auth          | Email + password, scoped tokens  | Web sessions, Shortcut and widget access    |
| Database      | SQLite, Turso or Postgres + Drizzle | All structured data. `DATABASE_URL` decides |
| Image storage | Cloudflare R2 or similar         | Private slip images                         |
| Slip reading  | Vision model, structured JSON    | Detects bank and extracts slip details      |
| Upload        | iOS Shortcuts                    | Sends slip images to the API                |
| Widgets       | Scriptable (JavaScript)          | iPhone/iPad Home Screen widgets             |

There is one deploy: Elysia serves the built React files.

## System Boundaries

- `apps/api/src/modules/`: one folder per domain (`auth`,
  `slips`, `transactions`, `accounts`, `categories`, `budgets`,
  `analytics`, `widgets`), each with its own router, handler,
  service and repository
- `apps/api/src/lib/`: AI client, image storage, date and money
  helpers. No business rules.
- `apps/api/src/db/`: opens the database in `DATABASE_URL`. `sqlite/`
  and `postgres/` each have their schema and migrations.
- `apps/web/src/routes/`: pages and route definitions
- `apps/web/src/features/`: UI and queries for each domain
- `apps/web/src/components/`: `ui/` for base components, `shared/`
  for app components used by more than one page
- `apps/web/src/dev/`: the `/dev` component page and its sample data
- `apps/web/src/mock/`: sample server, used until the API exists. Only
  `features/<name>/queries.ts` may import it.
- `apps/web/src/lib/`: API client and shared helpers
- `scriptable/`: widget scripts. They only display API data and
  do not calculate totals.

**Built so far:** every module except login, tokens, AI reading, slip
retry and widgets. Until the AI exists, each upload goes to
`needs_review` with nothing filled in.

Request flow: `router -> handler -> service -> repository`

A module is built the other way round: repository, then service, then
handler, then router. `apps/api/src/app.ts` puts them together.

## Slip Pipeline

```text
POST /api/slips
  -> check token
  -> hash image, stop if this user already uploaded it
  -> save image to storage, create slip (processing)
  -> AI reads image and returns JSON
  -> validate and normalize
  -> decide type (income / expense / transfer)
  -> check slip_ref for duplicates
  -> save transaction, or mark slip needs_review
```

### AI Output

```json
{
  "bank": "KBANK",
  "amount": "70.00",
  "fee": "0.00",
  "sender": { "name": "...", "bank": "KBANK", "account_masked": "xxx-x-x1234-x" },
  "receiver": { "name": "...", "bank": "SCB", "account_masked": "xxx-x-x5678-x" },
  "slip_date": "2026-12-27T08:15:00+07:00",
  "slip_ref": "...",
  "memo": null,
  "category": "food",
  "confidence": 0.94
}
```

Anything not visible on the slip is `null`. The AI must not
guess.

### Transaction Type

Compare sender and receiver with the user's saved `accounts`.

| Sender is mine | Receiver is mine | Result         |
| -------------- | ---------------- | -------------- |
| Yes            | No               | `expense`      |
| No             | Yes              | `income`       |
| Yes            | Yes              | `transfer`     |
| No             | No               | `needs_review` |

### Saved Names

The user can save who they often pay or get money from, with a
category: `แมคโคร` is an expense for food. When a name on a slip or in
the form contains a saved name, that type and category are filled in.
Spaces, capitals and Thai tone marks are ignored, and the longest
saved name wins. The user can always change the result. The digits of
the account are for slips and are used when the AI reads them.

### Slip Status

An image added by hand is stored as a slip with status `done`. The AI
does not read it, because the user already typed the details.

- `processing`: image saved, AI not finished
- `done`: transaction created
- `needs_review`: low confidence, missing amount or date, or
  unclear type. No transaction exists until the user confirms.
- `failed`: AI or validation error. The image is kept so the
  slip can be retried.

## Storage Model

- **Database (SQLite, Turso or Postgres)**: users, tokens, accounts, categories,
  slip records and AI results, transactions, budgets
- **Object storage (private bucket)**: original slip images.
  The database stores only `image_key` and `image_hash`.
- **Keychain (iPhone, through Scriptable)**: the widget token

### Tables

- **users**: `id`, `name`, `email` (unique), `password_hash`,
  `created_at`
- **api_tokens**: `id`, `user_id`, `name`, `token_hash`,
  `scope`, `last_used_at`, `revoked_at`
- **accounts**: `id`, `user_id`, `bank`, `account_masked`,
  `account_name`, `deleted_at` (old transactions keep the bank)
- **categories**: `id`, `user_id`, `name`,
  `kind` (income / expense), `icon`, `color`
- **payees**: `id`, `user_id`, `name`, `account_masked` (null = the
  name is enough), `category_id`, `kind`
- **slips**: `id`, `user_id`, `image_key`, `image_type`,
  `image_hash`, `status`, `created_at`. Added with the AI: `bank`,
  `ai_result` (JSON), `error`.
- **transactions** (`slip_ref` comes with the AI): `id`, `user_id`, `type`, `amount_satang`,
  `fee_satang`, `category_id`, `account_id` (null = cash),
  `counterparty`, `memo` (`name` and `note` in the API),
  `slip_date`, `slip_id` (null = no image), `slip_ref`,
  `created_at`, `updated_at`
- **budgets**: `user_id`, `month` (`YYYY-MM`), `amount_satang`
- **category_budgets**: `user_id`, `month`, `category_id`,
  `amount_satang`

### Constraints and Indexes

- Unique `(user_id, slip_ref)` on transactions. Two family
  members can log the same slip, but one user cannot log it
  twice.
- Unique `(user_id, image_hash)` on slips. Deleting a transaction
  deletes its slip and image, so it can be uploaded again.
- Unique `slip_id` on transactions, so a slip is confirmed once
- Unique `(user_id, kind, name)` on categories, ignoring case
- Unique `(user_id, kind, name)` on payees, ignoring case
- Unique `(user_id, month)` on budgets
- Unique `(user_id, month, category_id)` on category_budgets
- Index `(user_id, slip_date, id)` on transactions
- Index `(user_id, category_id, slip_date)` on transactions

## API

JSON uses camelCase. Errors are always
`{ "error": { "code", "message" } }`.

| Method                   | Path                                    | Purpose                              |
| ------------------------ | --------------------------------------- | ------------------------------------ |
| POST                     | `/api/auth/login`, `/api/auth/logout`   | Web session                          |
| GET, POST, DELETE        | `/api/tokens`                           | Shortcut and widget tokens           |
| GET                      | `/api/me`                               | The signed-in user                   |
| POST                     | `/api/slips`                            | Upload an image                      |
| GET                      | `/api/slips?status=needs_review`        | Review queue                         |
| GET                      | `/api/slips/:id/image`                  | Slip image, owner only               |
| POST                     | `/api/slips/:id/confirm`                | Fix fields and create a transaction  |
| PUT                      | `/api/transactions/:id/image`           | Add or replace an image              |
| POST                     | `/api/slips/:id/retry`                  | Run AI again                         |
| GET, POST                | `/api/transactions`                     | List with filters, manual add        |
| GET, PATCH, DELETE       | `/api/transactions/:id`                 | Details, edit, delete                |
| GET, POST, PATCH, DELETE | `/api/accounts`                         | Own bank accounts                    |
| GET, POST, PATCH         | `/api/categories`                       | Categories                           |
| GET, POST, PATCH, DELETE | `/api/payees`                           | Saved names and their category       |
| GET, PUT                 | `/api/budgets/:month`                   | Monthly budget                       |
| GET                      | `/api/analytics?period=1m` (7d, 6m, 12m) | Totals by month and category         |
| GET                      | `/api/analytics/months/:month`          | Totals of one month                  |
| GET                      | `/api/widgets/month`                    | This month widget                    |
| GET                      | `/api/widgets/safe-to-spend`            | Safe to spend widget (proposed)      |

### Transaction List

`GET /api/transactions` accepts `month`, `categoryIds` (separated by
commas), `minSatang`, `maxSatang`, `limit` (default 30) and `cursor`.
It returns `items`, `nextCursor`, `total` and `dayNets`: the net of
each whole day on the page, because a day can continue on the next
page.

- Newest first, ordered by `slip_date` then `id`
- Uses a cursor, not page numbers, so new slips do not cause
  repeated or skipped rows while scrolling. The cursor holds the
  date and id, so it still works when that row is edited or deleted.
- `min` and `max` compare the amount without its sign

## Calculation Rules

- Net = income - expense
- Transfers never count as income or expense
- Fees the user paid count as expense, including fees on
  transfers
- Slips in `needs_review` are not counted
- An expense category includes its own fees. Fees on transfers and
  income are returned apart, as `otherFeesSatang`.
- A month without its own budget uses the most recent earlier one
- Category budgets cannot add up to more than the month's budget
- Safe to spend today = `max(0, budget - spent) / days left in
  the month, including today`

## Auth and Access Model

**For now:** `apps/api/src/lib/fake-auth.ts` stands in for login. Every
request is the development user, or the user in the `x-user-id`
header. The API refuses to start in production with it. Routers only
read `userId`, so real sessions and tokens replace that one file.

- Users sign in to the web app with email and password
- The iOS Shortcut uses an upload-only token
- Widgets use a read-only token
- Each user has their own tokens and can revoke them one by one
- Every slip, transaction, account, budget and token has exactly
  one owner
- Only the owner can read or change their data. There is no
  sharing and no admin view.
- Every new user gets their own copy of the default categories and
  can edit them

## Invariants

1. Every query on user data filters by a `user_id` taken from
   the session or token, never from the request body or URL
2. Money is stored and calculated as integer satang, never as
   floats
3. A slip with an uncertain amount, date or type never creates a
   transaction without user confirmation
4. The slip image is saved before the AI runs, so a failed read
   can always be retried
5. Slip images are never public and never stored in the database
6. Dates are stored in Gregorian years (2569 or 69 becomes
   2026), and days and months are grouped in `Asia/Bangkok`
7. Passwords and tokens are stored only as hashes. A new token
   is shown once.
8. Totals are calculated in the API, never separately in the web
   app or widgets
