# AI Workflow Rules

## Approach

Build this project incrementally using a spec-driven workflow.
Context files define what to build, how to build it, and the
current state of progress. Always implement against these specs.
Do not infer or invent behavior from scratch.

Read the context files in this order before starting work:

1. `project-overview.md`: what to build
2. `architecture.md`: how it fits together, and the invariants
3. `code-standards.md`: how to write it
4. `ui-context.md`: how it looks
5. `progress-tracker.md`: where the work stands

## Task Workflow

Follow these steps for every task, in order:

1. **Plan.** Write the steps before any code: what changes,
   which files, and how to verify it.
2. **Branch.** Create a new branch from `dev`, such as
   `feat/transaction-list`. One task per branch. Never commit
   directly to `dev` or `main`.
3. **Build.** Implement the plan. For any frontend work, always
   use the `impeccable` skill.
4. **Diagnose.** Run the tests and try the feature. Use the
   `diagnosing-bugs` skill on anything broken, failing or slow.
5. **Review.** Run the `code-review` skill against `dev`, with
   the context files as the spec and standards. Fix the
   findings, then run the tests again.
6. **Finish.** Update `progress-tracker.md`. Merge into `dev`
   only after the user approves.

### Backend Rules

- Build a module in this order: repository, service, handler, router
- One pull request into `dev` for each API module
- Test through HTTP with a real temporary database, and always test
  that a second user cannot read or change the data

### Frontend Rules

- Use `impeccable` for all UI work: new pages, components,
  restyling and small visual fixes
- `ui-context.md` is the source of truth for the look. If
  `impeccable` suggests something different, ask first.

### Skills

`impeccable`, `diagnosing-bugs` and `code-review` are installed
in my own Claude, not in this repository. Do not add skill files
to the project. If a skill is missing, stop and tell me.

## Scoping Rules

- Work on one feature unit at a time
- Prefer small, verifiable increments over large
  speculative changes
- Do not combine unrelated system boundaries in a
  single implementation step
- Follow the build order in `progress-tracker.md`

## When to Split Work

Split an implementation step if it combines:

- API changes and web UI changes
- A schema migration and an unrelated feature
- AI prompt changes and business rule changes
- Multiple unrelated API modules
- Widget or Shortcut work and changes to core API logic
- Behavior not clearly defined in the context files

If a change cannot be verified end to end quickly,
the scope is too broad. Split it.

## Handling Missing Requirements

- Do not invent product behavior not defined in the
  context files
- If a requirement is ambiguous, resolve it in the
  relevant context file before implementing
- If a requirement is missing, add it as an open question
  in `progress-tracker.md` before continuing
- If the UI needs something not in `ui-context.md`, ask before
  adding it

## Protected Files

Do not modify the following unless explicitly instructed:

- Migrations that have already been applied. Add a new one
  instead.
- Generated files, such as the TanStack Router route tree
- Generated UI library components, if a library is chosen
- Third-party library internals
- `.env` files and secrets

## Keeping Docs in Sync

Update the relevant context file whenever implementation
changes:

- System architecture or boundaries
- Storage model decisions
- Code conventions or standards
- Feature scope

## Before Moving to the Next Unit

1. The current unit works end to end within its defined scope
2. No invariant defined in `architecture.md` was violated
3. `progress-tracker.md` reflects the completed work
4. `bun test` passes
5. `bun run build` passes
