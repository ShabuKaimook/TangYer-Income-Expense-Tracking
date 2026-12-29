import type { ChartBar } from "@/components/shared/income-expense-chart";
import type { Category } from "@/lib/categories";
import type { Transaction } from "@/lib/transactions";

/** Made-up data for the /dev page and the sample server. */
const slip = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 128"><rect width="88" height="128" fill="#fff"/><circle cx="44" cy="26" r="11" fill="#e1f0e6"/><path d="M18 50h52M12 60h64M24 70h40M12 88h64M12 98h40" stroke="#dfe7e2" stroke-width="5"/></svg>',
)}`;

export const now = new Date("2026-12-29T18:00:00+07:00");

export const slipImage = slip;

const category = (
  id: string,
  kind: Category["kind"],
  name: string,
  icon: Category["icon"],
  color: Category["color"],
): Category => ({ id, kind, name, icon, color });

export const sampleCategories = {
  food: category("food", "expense", "อาหาร", "utensils", "orange"),
  transport: category("transport", "expense", "เดินทาง", "car", "blue"),
  shopping: category("shopping", "expense", "ของใช้", "bag", "pink"),
  home: category("home", "expense", "บ้านและบิล", "house", "indigo"),
  fun: category("fun", "expense", "บันเทิง", "ticket", "purple"),
  health: category("health", "expense", "สุขภาพ", "heart", "teal"),
  salary: category("salary", "income", "เงินเดือน", "cash", "green"),
  extra: category("extra", "income", "รายได้เสริม", "work", "lime"),
};

export const transactions: Transaction[] = [
  { id: "1", type: "expense", category: sampleCategories.food, name: "ร้านกาแฟ", note: "ลาเต้เย็น", amountSatang: 7000, accountId: "kbank", bank: "KBANK", slipDate: "2026-12-29T08:12:00+07:00", createdAt: "2026-12-29T08:13:00+07:00", slipImageUrl: slip },
  { id: "2", type: "expense", category: sampleCategories.transport, name: "รถไฟฟ้า", note: null, amountSatang: 4450, accountId: null, bank: null, slipDate: "2026-12-29T07:40:00+07:00", createdAt: "2026-12-29T07:41:00+07:00", slipImageUrl: null },
  { id: "3", type: "income", category: sampleCategories.extra, name: "ค่าออกแบบโลโก้", note: "งานลูกค้า", amountSatang: 350000, accountId: "kbank", bank: "KBANK", slipDate: "2026-12-28T09:10:00+07:00", createdAt: "2026-12-28T09:11:00+07:00", slipImageUrl: slip },
  { id: "4", type: "transfer", category: null, name: "บัญชีออมทรัพย์", note: "เก็บออมทุกเดือน และโน้ตยาวมากเพื่อดูว่าตัดข้อความถูกไหม", amountSatang: 500000, accountId: "kbank", bank: "KBANK", slipDate: "2026-12-27T10:00:00+07:00", createdAt: "2026-12-27T10:01:00+07:00", slipImageUrl: slip },
];

const labels = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
const income = [25000, 25000, 27000, 25000, 25000, 26500, 25000, 28000, 25000, 25000, 27200, 28500];
const expense = [17200, 16450, 18900, 21300, 17650, 16980, 18240, 19760, 17420, 20110, 18890, 18133];

export const months: ChartBar[] = labels.map((label, index) => ({
  key: `2026-${String(index + 1).padStart(2, "0")}`,
  label,
  name: `${label} 2569`,
  incomeSatang: (income[index] ?? 0) * 100,
  expenseSatang: (expense[index] ?? 0) * 100,
}));

/** The API sends these. */
export const dayNets = { "2026-12-29": -11450, "2026-12-28": 350000 };
