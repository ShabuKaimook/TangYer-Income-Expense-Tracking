import type { WithId, WithUser } from "@/lib/http";
import type { AccountValues } from "@/modules/accounts/accounts.repository";
import type { AccountsService } from "@/modules/accounts/accounts.service";

export const createAccountsHandler = (accounts: AccountsService) => {
  const list = ({ userId }: WithUser) => accounts.list(userId);

  const create = ({ userId, body }: WithUser & { body: AccountValues }) => accounts.create(userId, body);

  const update = ({ userId, params, body }: WithId & { body: AccountValues }) =>
    accounts.update(userId, params.id, body);

  const remove = async ({ userId, params }: WithId) => {
    await accounts.remove(userId, params.id);
    return new Response(null, { status: 204 });
  };

  return { list, create, update, remove };
};

export type AccountsHandler = ReturnType<typeof createAccountsHandler>;
