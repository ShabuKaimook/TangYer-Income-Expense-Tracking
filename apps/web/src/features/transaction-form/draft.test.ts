import { describe, expect, test } from "bun:test";
import type { Slip } from "@/features/slips/types";
import {
  CASH,
  changeType,
  deletedBank,
  type Draft,
  draftFromSlip,
  draftFromTransaction,
  emptyDraft,
  readDraft,
} from "@/features/transaction-form/draft";
import type { Transaction } from "@/lib/transactions";

const now = new Date("2026-12-29T18:00:30+07:00");
const accounts = [{ id: "kbank" }];
const categories = [
  { id: "food", kind: "expense" },
  { id: "salary", kind: "income" },
] as const;

const good: Draft = {
  type: "expense",
  amountSatang: 7050,
  name: " ร้านกาแฟ ",
  categoryId: "food",
  date: "2026-12-29",
  time: "08:12",
  account: "kbank",
  note: "  ",
};
const badFields = (over: Partial<Draft>) => Object.keys(readDraft({ ...good, ...over }, now).errors);

describe("readDraft", () => {
  test("returns clean input in Bangkok time", () =>
    expect(readDraft(good, now)).toEqual({
      errors: {},
      input: {
        type: "expense",
        amountSatang: 7050,
        name: "ร้านกาแฟ",
        categoryId: "food",
        slipDate: "2026-12-29T08:12:00+07:00",
        accountId: "kbank",
        note: null,
      },
    }));

  test("cash is sent as no account", () => expect(readDraft({ ...good, account: CASH }, now).input?.accountId).toBeNull());

  test("amount must be more than 0", () => {
    expect(badFields({ amountSatang: null })).toEqual(["amount"]);
    expect(badFields({ amountSatang: 0 })).toEqual(["amount"]);
    expect(badFields({ amountSatang: 1 })).toEqual([]);
  });

  test("name and account are required", () => {
    expect(badFields({ name: "   " })).toEqual(["name"]);
    expect(badFields({ account: "" })).toEqual(["account"]);
  });

  test("category is required, except for transfers", () => {
    expect(badFields({ categoryId: null })).toEqual(["category"]);
    expect(readDraft({ ...good, type: "transfer" }, now).input?.categoryId).toBeNull();
  });

  test("a missing type is reported alone", () => expect(badFields({ type: null, categoryId: null })).toEqual(["type"]));

  test("date and time are required", () => {
    expect(badFields({ date: "" })).toEqual(["date"]);
    expect(badFields({ time: "" })).toEqual(["time"]);
    expect(badFields({ date: "", time: "" })).toEqual(["date", "time"]);
  });

  test("not in the future, compared in Bangkok", () => {
    expect(badFields({ time: "18:00" })).toEqual([]);
    expect(badFields({ time: "18:01" })).toEqual(["time"]);
    expect(badFields({ date: "2026-12-30", time: "00:00" })).toEqual(["date"]);
    // 00:10 on the 30th in Bangkok is still the 29th in UTC.
    const afterMidnight = new Date("2026-12-29T17:10:00Z");
    expect(readDraft({ ...good, date: "2026-12-30", time: "00:05" }, afterMidnight).errors).toEqual({});
  });
});

test("changing the type clears only a category that no longer fits", () => {
  expect(changeType(good, "expense", categories).categoryId).toBe("food");
  expect(changeType(good, "income", categories).categoryId).toBeNull();
  expect(changeType(good, "transfer", categories).categoryId).toBeNull();
});

test("a new form can be saved with the time it opened", () => {
  const draft = { ...emptyDraft(now), amountSatang: 100, name: "x", categoryId: "food" };
  expect(readDraft(draft, now).input?.slipDate).toBe("2026-12-29T18:00:00+07:00");
});

describe("a transaction's account", () => {
  const item: Transaction = {
    id: "1", type: "transfer", category: null, name: "x", note: null, amountSatang: 100, accountId: "kbank", bank: "KBANK",
    slipDate: "2026-12-28T17:30:00Z", createdAt: "2026-12-28T17:30:00Z", slipImageUrl: null,
  };
  test("is kept while it exists", () => {
    expect(draftFromTransaction(item, accounts)).toMatchObject({ account: "kbank", date: "2026-12-29", time: "00:30" });
    expect(deletedBank(item, accounts)).toBeNull();
  });
  test("must be picked again after it was deleted, and never turns into cash", () => {
    expect(draftFromTransaction(item, []).account).toBe("");
    expect(deletedBank(item, [])).toBe("KBANK");
  });
  test("cash stays cash", () => {
    const cash = { ...item, accountId: null, bank: null };
    expect(draftFromTransaction(cash, accounts).account).toBe(CASH);
    expect(deletedBank(cash, accounts)).toBeNull();
  });
});

test("nothing the AI could not read is filled in", () => {
  const slip: Slip = {
    id: "s", imageUrl: "", createdAt: "", missing: ["amount", "date", "type"],
    draft: { type: null, amountSatang: null, name: "", note: null, accountId: null, categoryId: "food", slipDate: null },
  };
  expect(draftFromSlip(slip, accounts, categories)).toEqual({
    type: null, amountSatang: null, name: "", categoryId: null, date: "", time: "", account: "", note: "",
  });
});
