# Slip Tracker

## Overview

Slip Tracker is a private income and expense tracker for me
and my family. A user uploads a bank slip from an iPhone, AI
reads it and logs the transaction, and the user views and
edits the result in a web app and on Home Screen widgets. It
removes the work of typing in every transaction by hand. Each
user sees only their own data.

## Goals

1. Log a bank slip in one action from the iPhone, with no
   typing when the slip is read clearly
2. Never save a wrong amount silently: every slip is either
   read correctly or sent to review
3. Show income, expense, net and budget for the current month
   at a glance, in the web app and on a widget
4. Show spending patterns over 1, 6 and 12 months

## Core User Flow

1. User signs in to the web app
2. User adds their own bank accounts (bank + masked number)
3. User creates an upload token and puts it in the iOS Shortcut
4. User shares a slip image to the Shortcut
5. The API stores the image, and AI detects the bank and
   extracts the details
6. A clear slip becomes a transaction. An unclear slip goes to
   the review queue, where the user fixes and confirms it.
7. User views, edits or deletes transactions in the web app
8. User sets a monthly budget and checks analytics and widgets

## Features

### Slip Upload

- Upload from an iOS Shortcut or the web app
- Keep the original slip image
- Detect which bank the slip is from
- Extract amount, fee, sender, receiver, slip date, reference
  number, memo and category
- Decide income, expense or transfer from the user's accounts
- Block duplicate slips
- Review queue for unclear slips, and retry for failed ones

### Transactions

- List that loads 30 at a time with infinite scroll
- Filter by month, category and amount
- Expand a row to see all details and the slip image
- Edit and delete from the menu on each row
- Manual entry for cash and card spending

### Budget

- One budget per month, split between expense categories
- A budget stays in use every month until it is changed

### Categories and Analytics

- Save who the user often pays or gets money from, with a category,
  so new transactions are sorted automatically
- Create categories with a name, type, color and icon
- Expense and income tabs with the total for each category
- 7 day, 1, 6 and 12 month views on the Summary page
- Income, expense and net per month, plus period totals
- Highest spending and income categories
- Change from the previous month, by category
- Budget used and projected month-end spending
- Top payees

### Widgets

- **This month**: net balance, income, expense, budget bar and
  3 latest transactions
- **Safe to spend today** (proposed, not confirmed): budget
  left divided by days left, plus top 3 spending categories
- Tapping a widget opens the web app

### Settings

- Manage bank accounts, categories, Shortcut and widget
  connections, email and password

## Scope

### In Scope

- Everything listed under Features
- Several users, each with fully private data
- Scriptable widgets for iPhone and iPad

### Out of Scope

- Shared family view or shared totals
- Native mobile app
- Direct bank API sync

## Success Criteria

1. For 10-20 real slips per bank, amount, date and bank are
   correct, or the slip goes to `needs_review`
2. A slip shared from the iOS Shortcut appears in the web app
   with its image
3. The same user cannot log the same slip twice
4. A user can edit a transaction, and totals update to match
5. A user cannot read another user's transactions, slips or
   images, even with a known ID
6. Transfers between a user's own accounts do not change their
   income or expense totals
7. The month widget matches the web app when it refreshes
