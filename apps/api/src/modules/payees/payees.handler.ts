import type { WithId, WithUser } from "@/lib/http";
import type { PayeeValues } from "@/modules/payees/payees.repository";
import type { PayeesService } from "@/modules/payees/payees.service";

type WithBody = { body: PayeeValues };

export const createPayeesHandler = (payees: PayeesService) => {
  const list = ({ userId }: WithUser) => payees.list(userId);

  const create = ({ userId, body }: WithUser & WithBody) => payees.create(userId, body);

  const update = ({ userId, params, body }: WithId & WithBody) => payees.update(userId, params.id, body);

  const remove = async ({ userId, params }: WithId) => {
    await payees.remove(userId, params.id);
    return new Response(null, { status: 204 });
  };

  return { list, create, update, remove };
};

export type PayeesHandler = ReturnType<typeof createPayeesHandler>;
