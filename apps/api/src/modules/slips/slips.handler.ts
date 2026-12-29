import type { WithId, WithImage, WithUser } from "@/lib/http";
import type { SlipsService } from "@/modules/slips/slips.service";
import { toResponse, toValues } from "@/modules/transactions/transactions.handler";
import type { transactionBody } from "@/modules/transactions/transactions.schema";

export const createSlipsHandler = (slips: SlipsService) => {
  const list = async ({ userId }: WithUser) =>
    (await slips.listToReview(userId)).map((slip) => ({ ...slip, imageUrl: `/api/slips/${slip.id}/image` }));

  const upload = ({ userId, body }: WithUser & WithImage) => slips.upload(userId, body.image);

  const image = async ({ userId, params }: WithId) => {
    const { bytes, type } = await slips.readImage(userId, params.id);
    return new Response(bytes, {
      // Private: only this user's browser may keep it.
      headers: { "content-type": type, "x-content-type-options": "nosniff", "cache-control": "private, max-age=86400" },
    });
  };

  const confirm = async ({ userId, params, body }: WithId & { body: typeof transactionBody.static }) =>
    toResponse(await slips.confirm(userId, params.id, toValues(body)));

  return { list, upload, image, confirm };
};

export type SlipsHandler = ReturnType<typeof createSlipsHandler>;
