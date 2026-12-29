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
bun run db:migrate
bun run db:seed
bun run dev
```

- API: http://localhost:3000/api/health
- There is no login yet. Every request is the development user, and the API refuses to start in production.

## Check everything

```bash
bun run test
bun run typecheck
bun run build
```

## License

[MIT](LICENSE)
