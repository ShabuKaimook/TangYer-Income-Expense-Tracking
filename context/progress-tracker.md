# Progress Tracker

Update this file after every meaningful implementation
change.

## Current Phase

- Not started. Planning is done.

## Current Goal

- Phase 1: read a real bank slip correctly through
  `POST /api/slips`

## Completed

- None yet.

## In Progress

- None yet.

## Next Up

### Phase 1: Slip reading

- [ ] Project setup: Bun, Elysia, Drizzle, Turso
- [ ] Schema and first migration
- [ ] Token auth, with a seeded user, bank accounts and token
- [ ] Image upload to private storage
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

- [ ] Categories page: tabs, category totals, monthly budget
- [ ] 6 and 12 month chart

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
- After a transaction is deleted, can its slip be uploaded
  again? The unique image hash currently blocks it.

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

- **Budget lives on the Categories page, Expense tab**: a budget
  only limits spending, so it sits next to where the money went.
  It stays one total per month in v1.
- **No separate Home or Analytics page**: Transactions shows this
  month's totals, and Categories shows the periods and chart.
- **Cursor pagination**: page numbers would repeat or skip rows
  when a new slip arrives while scrolling.

## Session Notes

- No code has been written yet
- UI direction is set in `ui-context.md`: green and orange, light mode
  only for v1
- Phases 1 and 2 do not need any UI decisions
