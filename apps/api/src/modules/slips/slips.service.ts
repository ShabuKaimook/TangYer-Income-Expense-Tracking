import { AppError, notFound } from "@/lib/errors";
import type { SlipImages } from "@/modules/slips/slip-images.service";
import type { SlipsRepository } from "@/modules/slips/slips.repository";
import type { TransactionValues } from "@/modules/transactions/transactions.repository";
import type { TransactionsService } from "@/modules/transactions/transactions.service";

/** No AI reads slips yet, so everything is missing. It must never guess. */
const unread = {
  missing: ["amount", "date", "type"],
  draft: { type: null, amountSatang: null, name: "", note: null, accountId: null, categoryId: null, slipDate: null },
} as const;

type Needs = {
  slips: SlipsRepository;
  images: SlipImages;
  transactions: Pick<TransactionsService, "create">;
};

export const createSlipsService = ({ slips, images, transactions }: Needs) => {
  const listToReview = async (userId: string) =>
    (await slips.listToReview(userId)).map((slip) => ({ ...slip, ...unread }));

  const upload = async (userId: string, image: Blob) => ({
    status: "needs_review" as const,
    slipId: await images.add(userId, image),
  });

  const readImage = images.read;

  /** The user's values become a transaction. Until then the slip counts nowhere. */
  const confirm = async (userId: string, id: string, values: TransactionValues) => {
    const slip = await slips.find(userId, id);
    if (!slip) throw notFound("Slip");
    if (slip.status !== "needs_review") throw new AppError("conflict", "This slip was already confirmed");
    return transactions.create(userId, values, id);
  };

  return { listToReview, upload, readImage, confirm };
};

export type SlipsService = ReturnType<typeof createSlipsService>;
