# Slip Tracker

Private income and expense tracker that reads bank slips. The specs are in `context/`; start with `context/ai-workflow-rules.md`.

## Run the web app

```bash
bun install
bun run dev
```

- App: http://localhost:5173
- Components: http://localhost:5173/dev (only while developing)

## Run the API

```bash
cd apps/api
cp .env.example .env
bun run db:migrate
bun run db:seed
bun run dev
```

- API: http://localhost:3000/api/health
- There is no login yet. Every request is the development user, and the API refuses to start in production.

### Choose a database

Set `DATABASE_URL` in `apps/api/.env`, then run `bun run db:migrate`. Nothing else changes.

| Database | `DATABASE_URL` |
| --- | --- |
| Local SQLite file (default) | `file:./data/dev.db` |
| Turso or libSQL | `libsql://…`, and `DATABASE_AUTH_TOKEN` for Turso |
| Postgres, Supabase, Neon | `postgres://user:password@host:5432/name` |

Changing the URL later starts with an empty database. It does not move your data.

## Check everything

```bash
bun run test
bun run typecheck
bun run build
```

## License

[MIT](LICENSE)
