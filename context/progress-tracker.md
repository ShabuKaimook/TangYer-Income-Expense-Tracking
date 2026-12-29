# Progress Tracker

Update this file after every meaningful implementation
change.

## Current Phase

- Phase 3, frontend first. The pages use sample data until the API
  from phase 1 exists.

## Current Goal

- Build the API, then connect the pages to it

## Completed

- Web app setup, theme and font
- Shared components and the `/dev` page
- Sample server, queries and routes for every page
- All pages, with sample data: Transactions, add / edit / review form,
  Categories, Edit budget, Summary, Settings

## In Progress

- The API, one module per pull request: setup, accounts, categories,
  transactions, budgets, analytics, slips, payees, choice of database.
  Merge them in this order.

## Next Up

### Phase 1: Slip reading

- [x] Project setup: Bun, Elysia, Drizzle, Turso
- [x] Schema and first migration
- [ ] Token auth, with a seeded user, bank accounts and token
- [x] Image upload to private storage (a local folder for now)
- [ ] AI reading with validated JSON output
- [ ] Type detection, duplicate checks and slip status
- [ ] Test with 10-20 real slips per bank

Done when amount, date and bank are correct on every test slip,
or the slip goes to `needs_review`.

### Phase 2: Shortcut

- [ ] Share Sheet Shortcut that uploads with a token

### Phase 3: Web basics

Follow `ui-context.md` for the look.

- [ ] Login
- [ ] Transactions page: infinite scroll, filters, expand, menu
- [ ] Edit page, also used for manual add
- [ ] Review queue
- [ ] Settings page

### Phase 4: Budget and analytics

- [ ] Categories page: tabs and category budgets
- [ ] Edit budget page
- [ ] Summary page: periods, chart and category totals

### Phase 5: Widgets

- [ ] This month widget
- [ ] Second widget

### Phase 6: Family

- [ ] Add family users
- [ ] Automate the Shortcut

## Open Questions

**Before phase 1**

- Which banks does the family use?
- Which AI model? Compare accuracy and cost on real slips, and
  check the provider's data retention policy.
- Which image storage provider?
- What confidence score sends a slip to `needs_review`?
- If a new image has a `slip_ref` that is already logged, what
  status does the slip get, and what does the user see?

**From building the pages**

- Can a slip in review be skipped or deleted? Not built, in the app
  or the API.
- Should the edit form have a fee field? The API stores and counts
  fees, but the form does not ask for one.
- The API lets a transaction keep a deleted account. The edit form
  still asks for a new one. Change the form?
- How does the API match a masked account number to a slip?
- There is no login page design, so sign out does nothing yet.

**Later**

- Does anyone use Android? If so, web upload moves to phase 2.
- Is "safe to spend today" the right second widget? A design is
  ready to look at.
- Change from the previous month, projected spending and top
  payees are in scope but not in the page design yet. Keep or drop?
- Should text search be added to the filters?
- Where will the API be hosted?
- App language: Thai is assumed. Confirm Thai, English or both.

## Architecture Decisions

- **Elysia + React instead of Next.js**: my choice of stack.
  Elysia serves the built web app, so it is still one deploy.
- **Images in object storage, not the database**: keeps the
  database small and fast.
- **Vision model without a separate OCR step**: the logo and
  layout help identify the bank. Add OCR only if tests show it
  is needed.
- **Duplicates are checked per user**: two family members can
  both have the same slip when one pays the other.
- **Saved bank accounts decide the type**: a slip looks the same
  to the sender and the receiver.
- **Unclear slips create no transaction**: totals never include
  an unconfirmed amount.
- **Fees count as expense, even on transfers**: the money has
  left the user's accounts.
- **Separate upload and read tokens**: a lost phone exposes
  less, and each token can be revoked.
- **Integer satang**: avoids float rounding errors.

- **Budgets live on the Categories page, Expense tab**: a budget
  only limits spending, so it sits next to where the money went.
- **Budget per category**: each expense category has its own part of
  the month's budget.
- **Summary is its own page**: Categories is about this month's
  budget, and Summary is about longer periods.
- **Frontend first**: pages are built with sample data that has the
  same shape as the API.
- **Cursor pagination**: page numbers would repeat or skip rows
  when a new slip arrives while scrolling.

## Session Notes

- Tabs, Select, Accordion, DropdownMenu, Drawer and Dialog are based on the official
  shadcn/ui source. The other base components follow the same
  structure on Radix. `components.json` is set up, so the CLI can
  add more.
- TanStack Router puts back URL values that `validateSearch` drops, so
  pages parse the search again in the component
- UI direction is set in `ui-context.md`: green and orange, light mode
  only for v1
- Phases 1 and 2 do not need any UI decisions
