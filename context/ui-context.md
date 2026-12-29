# UI Context

## Theme

Light mode only for v1. The look is soft, rounded and friendly: a
mint band behind the page title, borderless white cards with a
light shadow, a calm green for actions and orange as the second
color. Numbers are the most important thing on every screen, so
they are the largest and clearest text.

Style reference (for the mood only, do not copy its screens or
assets): https://dribbble.com/shots/19771541-Jobie-Job-Finder-App

Designed for phones first, then adapted for desktop.

## Colors

All components must use these tokens. No hardcoded hex values.

| Role                     | CSS Variable           | Value     |
| ------------------------ | ---------------------- | --------- |
| Page background          | `--bg-base`            | `#F7FAF9` |
| Mint band behind header  | `--bg-header`          | `#E1F0E6` |
| Surface                  | `--bg-surface`         | `#FFFFFF` |
| Unselected option        | `--bg-option`          | `#EDF4EF` |
| Bar track, dividers      | `--bg-track`           | `#E9EFEB` |
| Primary text             | `--text-primary`       | `#17241C` |
| Muted text               | `--text-muted`         | `#5B665F` |
| Text on green            | `--text-on-accent`     | `#FFFFFF` |
| Primary green            | `--accent-primary`     | `#2E8552` |
| Primary green, pressed   | `--accent-hover`       | `#237144` |
| Fresh green, bars only   | `--accent-fresh`       | `#34A45E` |
| Orange, expense bars     | `--accent-orange`      | `#E36A23` |
| Income bar on summary    | `--hero-income`        | `#C9F5CF` |
| Expense bar on summary   | `--hero-expense`       | `#FFB98F` |
| Bar track on summary     | `--hero-track`         | `#1A5B36` |
| Over-budget bar, summary | `--hero-error`         | `#FFDAD4` |
| Input border             | `--border-strong`      | `#7F8B84` |
| Error                    | `--state-error`        | `#C52C2A` |
| Error background         | `--state-error-soft`   | `#FFEBEA` |
| Success                  | `--state-success`      | `#2E8552` |
| Warning                  | `--state-warning`      | `#964009` |
| Warning background       | `--state-warning-soft` | `#FFE9D9` |

Text needs at least 4.5:1 contrast. Icons, bars and input borders
need at least 3:1. Check any new pair before adding it.

### One Job per Color

- **Green** (`--accent-primary`): the summary card, buttons,
  income text, and whatever is selected (filled green with white
  text). In the bottom bar, only the active icon and label turn
  green.
- **Fresh green** (`--accent-fresh`): progress and chart bars only.
  It is too light for white text.
- **Orange**: expenses in charts, and slips waiting for review
- **Mint**: only the band behind the page header
- **Category colors**: only on the category icon tile
- Red is only for over budget, errors and delete
- Do not use a darker green for large areas

### Category Colors

A person picks one of these for each category. Token names:
`--cat-<color>-bg` and `--cat-<color>-icon`. A category keeps the
same color on every page.

| Color  | Tile      | Icon      | Default for    |
| ------ | --------- | --------- | -------------- |
| orange | `#FFE8D6` | `#934F00` | Food           |
| blue   | `#DAF0FF` | `#0F68A2` | Transport      |
| pink   | `#FFE4F0` | `#94436D` | Shopping       |
| indigo | `#E7EBFF` | `#545AA6` | Home and bills |
| purple | `#F6E6FE` | `#7C4C92` | Entertainment  |
| teal   | `#D3F4F6` | `#007176` | Health         |
| green  | `#DEF4E0` | `#2A7538` | Salary         |
| lime   | `#E9F1D7` | `#586D03` | Extra income   |
| gray   | `#E8ECE9` | `#5A635B` | Transfers only |

Red cannot be picked, because it means a problem.

### What Colors Mean

| Meaning                                | Color                     | Also shown by |
| -------------------------------------- | ------------------------- | ------------- |
| Main action                            | `--accent-primary`        | Shape, label  |
| Selected tab, period or filter         | `--accent-primary`        | Shape, label  |
| Income                                 | `--accent-primary`        | `+` sign      |
| Expense                                | `--text-primary`          | `-` sign      |
| Transfer                               | `--text-muted`            | Transfer icon |
| Needs review                           | Warning tokens            | Label         |
| Over budget, negative net, failed slip | `--state-error`           | Label or sign |
| Delete                                 | `--state-error`           | Label         |

- Expenses are not red. Most rows are expenses, and red is kept
  for real problems.
- Never use color alone to show meaning
- Selecting something never changes its font weight, so nothing
  changes size
- Use one filled green button per screen at most, not counting
  the center `+` button

## Typography

| Role      | Font                | Variable      |
| --------- | ------------------- | ------------- |
| UI text   | Prompt              | `--font-sans` |
| Code/mono | System monospace    | `--font-mono` |

- Self-host the font with `@fontsource/prompt`. Load
  the Thai and Latin subsets in weights 400, 500 and 600.

Use only the standard Tailwind scale for every size: text, spacing,
width, height and radius. No custom values such as `text-[13px]`.
A test in `apps/web/src/styles.test.ts` checks this.

| Use                           | Class       | Weight |
| ----------------------------- | ----------- | ------ |
| Main amount                   | `text-3xl`  | 600    |
| Page title                    | `text-2xl`  | 600    |
| Card title                    | `text-lg`   | 600    |
| Body, inputs, buttons, rows   | `text-base` | 400    |
| Labels, dates, details, chips | `text-sm`   | 400-500 |
| Bottom bar and chart labels   | `text-xs`   | 500    |

- Inputs are always `text-base`, so iPhone does not zoom in on
  focus
- Component sizes are named `xs`, `sm`, `md` and `lg`. The default
  is `md`, and every size you can tap is at least `h-11` (44px).

### Numbers and Dates

- Amounts: `฿19,403`. Show satang only when it is not zero, such
  as `฿70.50`.
- Put the sign before the currency: `+฿6,612`, `-฿70`
- Align amounts to the right in lists
- Dates show Buddhist years in Thai, such as `27 ธ.ค. 2569`.
  Stored data stays Gregorian.

## Border Radius

| Context           | Class          |
| ----------------- | -------------- |
| Inline / small UI | `rounded-lg`   |
| Buttons, inputs   | `rounded-xl`   |
| Cards / panels    | `rounded-2xl`  |
| Modals / overlays | `rounded-3xl`  |
| Badges, `+` button | `rounded-full` |

## Component Library

- **Components**: shadcn/ui on Radix, with Tailwind CSS and the
  tokens above. They live in `apps/web/src/components/ui/`. Use
  the CLI to add new components rather than writing from scratch.
- **Lists that open**: shadcn/ui Accordion
- **Charts and progress bars**: Recharts
- **Animation**: Motion (`motion/react`)

## Shared Components

Open `/dev` while developing to see every component, size and
state. Use these before making anything new, and add new shared
components to that page.

- `components/ui/`: Button, Card, Badge, Field, Input, Textarea,
  Select, Tabs, Accordion, Drawer, Dialog, DropdownMenu, Progress, Skeleton,
  Spinner
- `components/shared/`: Page, PageHeader, SectionLabel, BottomNav,
  SideNav, Sheet, SummaryCard, CategoryIcon, CategoryRow, CategoryField,
  CategorySheet, RowMenu, ChoiceChips, MultiChips, FilterButton,
  MonthPicker, OptionSelect, MoneyInput, TransactionList, IncomeExpenseChart, SettingsRow, StateMessage,
  ListSkeleton

## Pages

Reference design (visual source for these pages and widgets):
https://claude.ai/artifact/2FpgWmhHmr1oT9SzvhPATT

The bottom bar has four tabs, Transactions, Categories, Summary and
Settings, with the round `+` button in the middle.

### 1. Transactions

- Opens on the current month with the green summary card: net,
  income and expense
- Loads 30 transactions first, then 30 more near the end of the
  list (infinite scroll)
- Rows are grouped by day. Each row shows the date (in the day
  header), category icon, name, note and amount.
- The `v` button expands the row: full date, category, bank, note,
  logged date and slip image. Tap the image to enlarge it. Only
  one row is open at a time.
- The `...` button opens a menu: Edit and Delete. Delete always
  asks for confirmation.
- Filter buttons: month, category (more than one) and amount
  (minimum and maximum). Each opens a bottom sheet. The month sheet
  shows one year at a time with arrows, and a tap uses that month
  right away.
- A "needs review" badge shows how many slips are waiting

### 2. Edit

- Type (expense, income, transfer), amount, name, category, slip
  date, time, own account and note, with the slip image beside the
  amount
- Transfers have no category
- The same form is used to add a transaction by hand and to
  confirm a slip that needs review
- Adding by hand has an optional image of the slip or receipt, with
  preview, change and remove

### 3. Categories

- Shows the current month
- Tabs: Expense and Income
- Expense tab: the budget card (left, spent, budget and an edit
  link), then each category compared with its own budget. Over
  budget shows red and by how much.
- Income tab: total income, then each category with its share
- Tapping a category opens Transactions with that filter
- An "Add category" button beside the page title opens a sheet with
  type, name, color and icon. It starts on the type of the open tab.
- A name can be used once per type and is at most 30 characters
- A new expense category has no budget until one is set in Edit
  budget
- Settings > Manage categories uses the same sheet to edit

### 3b. Edit budget

- One budget for the whole month, split between expense categories
- Shows how much is not assigned yet. Saving is blocked while the
  categories add up to more than the month's budget.
- A budget stays in use every month until it is changed

### 4. Summary

- Period: 7 days, 1, 6 or 12 months, in a select beside the title
- Net, income and expense for the period
- A bar chart of income and expense: by day for 7 days, by week (4 or
  5) for 1 month, by month for 6 and 12 months. Tap a bar to see its
  amounts.
- Tabs for expense and income, with categories sorted from highest

### 5. Settings

- **Money**: my bank accounts, manage categories, saved names
- **Saved names**: a shop or person with a type, a category and an
  optional account number. The form then picks the type and category
  by itself, says which name did it, and never replaces a choice the
  person made.
- **iPhone**: Shortcut connection and widget connection, each with
  its token and last use
- **Account**: email and password, sign out

## Widgets

Both are medium size, built with Scriptable.

1. **This month**: net, income, expense, 3 latest transactions and
   the budget bar
2. **Safe to spend today**: the daily amount, budget left, days
   left and the top 3 spending categories

## Layout Patterns

- **Phone**: one column with 16px side padding and a fixed bottom
  bar
- **`+` button**: opens a bottom sheet with "Upload slip" and
  "Add manually"
- **Desktop (1024px and wider)**: left sidebar instead of the
  bottom bar, and content up to 1120px wide
- **Filters, forms and confirmations**: bottom sheet on phones,
  popover or centered modal on desktop
- Cards have no border and a light shadow:
  `0 6px 20px rgba(24, 72, 46, 0.07)`. Menus use a stronger one.
- The bottom bar is flat white and the full width of the screen.
  The `+` button floats over its top edge.
- Touch targets are at least 44px
- Leave room for the iPhone notch and home bar
- Loading uses skeletons. Empty pages say what to do next.

### Charts

- Income vs expense per month: paired bars, `--accent-fresh`
  for income and `--accent-orange` for expense, with a legend
- Categories: horizontal bars in one green, sorted from highest,
  with the amount on each bar. No pie charts.

### Motion

- **Loading**: the ring stays still and its bright part runs around
  it. Do not use `animate-spin`; it wobbles on iPhone.
- **Sliding pill**: always above every choice and below every label,
  in both directions. The pill and labels keep `will-change-transform`,
  or the text jumps 1px in Safari.
- **Tabs and period**: the green pill slides to the new choice, and
  tab content slides in from the side it is on
- **Dropdowns and selects**: slide down from their button
- **Accordion**: opens without fading. The arrow and the rows below
  move with the same time and curve (250ms, `ease-in-out`).
- **Loops**: anything that animates forever gets its own layer, so it
  does not repaint the page and slow other motion
- **Lists**: a row slides open, a new row slides in, and a deleted
  row closes up
- **Sheets**: on phones, the shadcn/ui Drawer slides fully up from
  the bottom and back down, without fading, and can be dragged down
  to close. From `md` up it is a centered dialog.
- **Progress bars**: fill from the left (Recharts)
- 150-250ms, ease-out. Progress bars may take 400ms and
  the drawer 500ms. No bouncing,
  and nothing that delays a tap.
- Rows added by infinite scroll appear without animation
- Turn movement off when the user has Reduce Motion on
- Shared timings are in `lib/motion.ts`

## Language

Thai is the default app language (assumed, not confirmed). Keep
all UI text in one place so another language can be added later.

## Icons

Lucide React. Stroke-based icons only. Sizes: `h-4 w-4` for
inline, `h-5 w-5` for buttons and categories, `h-6 w-6` for the
tab bar. Icon-only buttons need an `aria-label`. No emoji as
icons.
