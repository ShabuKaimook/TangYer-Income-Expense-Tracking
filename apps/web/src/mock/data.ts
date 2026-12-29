import type { Account } from "@/features/accounts/types";
import type { Budget } from "@/features/budgets/types";
import type { Slip } from "@/features/slips/types";
import type { Token } from "@/features/tokens/types";
import { sampleCategories, slipImage } from "@/dev/sample-data";
import type { Category } from "@/lib/categories";
import { dayKey, monthKey, recentMonths, shiftMonth } from "@/lib/date";
import type { Transaction } from "@/lib/transactions";

/** Same numbers on every load, so screenshots and tests do not change. */
const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

type Shop = [category: Category, name: string, note: string | null, minBaht: number, maxBaht: number, perMonth: number];

const c = sampleCategories;
const shops: Shop[] = [
  [c.food, "ร้านกาแฟ", "ลาเต้เย็น", 55, 95, 9],
  [c.food, "ข้าวมันไก่ประตูน้ำ", "มื้อเที่ยง", 60, 120, 9],
  [c.food, "ซูเปอร์มาร์เก็ต", null, 180, 620, 3],
  [c.transport, "รถไฟฟ้า", null, 28, 62, 10],
  [c.transport, "ปั๊มน้ำมัน", "เติมน้ำมัน", 500, 900, 2],
  [c.shopping, "ร้านสะดวกซื้อ", null, 45, 260, 5],
  [c.shopping, "เสื้อผ้า", null, 390, 990, 1],
  [c.fun, "ตั๋วหนัง", "ดูกับเพื่อน", 220, 480, 2],
  [c.health, "ร้านขายยา", null, 90, 350, 1],
];

export const createData = (now: Date) => {
  const random = seeded(2569);
  const today = dayKey(now);
  const transactions: Transaction[] = [];
  let id = 1000;

  const add = (month: string, day: number, time: string, over: Pick<Transaction, "type" | "category" | "name" | "note" | "amountSatang" | "bank">) => {
    const date = `${month}-${String(day).padStart(2, "0")}`;
    const slipDate = `${date}T${time}:00+07:00`;
    if (date > today || new Date(slipDate) > now) return;
    transactions.push({
      ...over,
      id: String(id++),
      accountId: over.bank ? over.bank.toLowerCase() : null,
      slipDate,
      createdAt: slipDate,
      slipImageUrl: over.bank ? slipImage : null,
    });
  };

  for (const month of recentMonths(now, 13)) {
    add(month, 1, "09:00", { type: "income", category: c.salary, name: "บริษัท ตัวอย่าง จำกัด", note: "เงินเดือน", amountSatang: 2_500_000, bank: "KBANK" });
    add(month, 2, "10:00", { type: "transfer", category: null, name: "บัญชีออมทรัพย์", note: "เก็บออม", amountSatang: 500_000, bank: "KBANK" });
    add(month, 3, "12:00", { type: "expense", category: c.home, name: "ค่าเช่าห้อง", note: null, amountSatang: 750_000, bank: "SCB" });
    add(month, 5, "18:30", { type: "expense", category: c.home, name: "การไฟฟ้า", note: "ค่าไฟ", amountSatang: Math.round(700 + random() * 700) * 100, bank: "SCB" });
    if (random() > 0.4)
      add(month, 6 + Math.floor(random() * 15), "14:20", { type: "income", category: c.extra, name: "ค่าออกแบบโลโก้", note: "งานลูกค้า", amountSatang: Math.round(15 + random() * 30) * 10_000, bank: "KBANK" });
    for (const [category, name, note, min, max, perMonth] of shops)
      for (let index = 0; index < perMonth; index++) {
        const time = `${String(7 + Math.floor(random() * 14)).padStart(2, "0")}:${String(Math.floor(random() * 60)).padStart(2, "0")}`;
        const amountSatang = Math.round(min + random() * (max - min)) * 100 + (random() > 0.85 ? 50 : 0);
        const bank = random() > 0.25 ? (random() > 0.5 ? "KBANK" : "SCB") : null;
        add(month, 1 + Math.floor(random() * 28), time, { type: "expense", category, name, note, amountSatang, bank });
      }
  }

  const accounts: Account[] = [
    { id: "kbank", bank: "KBANK", accountMasked: "xxx-x-x1234-x", accountName: "บัญชีหลัก" },
    { id: "scb", bank: "SCB", accountMasked: "xxx-x-x5678-x", accountName: "บัญชีออมทรัพย์" },
  ];

  const payees = [
    { id: "payee-1", name: "แมคโคร", accountMasked: null as string | null, categoryId: "food" },
    { id: "payee-2", name: "บริษัท ตัวอย่าง", accountMasked: "xxx-x-x9876-x", categoryId: "salary" },
  ];

  const budgets: Budget[] = [
    {
      month: shiftMonth(monthKey(now), -3),
      amountSatang: 2_000_000,
      categories: [
        { categoryId: "food", amountSatang: 500_000 },
        { categoryId: "transport", amountSatang: 250_000 },
        { categoryId: "shopping", amountSatang: 80_000 },
        { categoryId: "home", amountSatang: 900_000 },
        { categoryId: "fun", amountSatang: 100_000 },
      ],
    },
  ];

  const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 3_600_000).toISOString();
  const slips: Slip[] = [
    {
      id: "slip-1",
      imageUrl: slipImage,
      createdAt: hoursAgo(2),
      missing: ["amount"],
      draft: { type: "expense", amountSatang: null, name: "ร้านก๋วยเตี๋ยว", note: null, accountId: "kbank", categoryId: "food", slipDate: hoursAgo(3) },
    },
    {
      id: "slip-2",
      imageUrl: slipImage,
      createdAt: hoursAgo(26),
      missing: ["type"],
      draft: { type: null, amountSatang: 120_000, name: "สมชาย ใจดี", note: null, accountId: null, categoryId: null, slipDate: hoursAgo(27) },
    },
  ];

  const tokens: Token[] = [
    { id: "token-1", name: "iPhone", scope: "upload", createdAt: hoursAgo(24 * 40), lastUsedAt: hoursAgo(2) },
  ];

  return {
    transactions,
    categories: Object.values(sampleCategories),
    accounts,
    payees,
    budgets,
    slips,
    tokens,
    user: { name: "ตัวอย่าง", email: "me@example.com" },
  };
};
