export type Budget = {
  /** `2026-12`. The month this budget was set in. It stays in use until a later one. */
  month: string;
  amountSatang: number;
  /** An expense category that is not here has no budget. */
  categories: { categoryId: string; amountSatang: number }[];
};
