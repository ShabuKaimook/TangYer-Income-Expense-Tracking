import { useNavigate } from "@tanstack/react-router";
import { KeyRound, Landmark, LayoutGrid, LogOut, Store, Tag, Upload } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Page, PageHeader, SectionLabel } from "@/components/shared/page";
import { SettingsRow } from "@/components/shared/settings-row";
import { Sheet } from "@/components/shared/sheet";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAccounts } from "@/features/accounts/queries";
import type { Account } from "@/features/accounts/types";
import { useCategories } from "@/features/categories/queries";
import { usePayees } from "@/features/payees/queries";
import { LoadError } from "@/features/settings/messages";
import { RowSkeleton } from "@/features/settings/row-skeleton";
import { connectionDetail } from "@/features/tokens/last-use";
import { useTokens } from "@/features/tokens/queries";
import { useUser } from "@/features/user/queries";
import type { Category } from "@/lib/categories";
import { text } from "@/lib/text";

const t = text.settingsPage;

const accountsDetail = (accounts: Account[]) =>
  accounts.length === 0
    ? t.accountsNone
    : t.accountsCount(accounts.length, [...new Set(accounts.map(({ bank }) => bank))].join(", "));

const categoriesDetail = (categories: Category[]) => {
  const expense = categories.filter(({ kind }) => kind === "expense").length;
  return t.categoriesCount(expense, categories.length - expense);
};

const Group = ({ title, loading, children }: { title: string; loading: boolean; children: ReactNode }) => {
  return (
    <section>
      <SectionLabel>{title}</SectionLabel>
      {loading ? <RowSkeleton /> : <Card className="divide-y overflow-hidden">{children}</Card>}
    </section>
  );
};

export const SettingsMenu = () => {
  const navigate = useNavigate();
  const accounts = useAccounts();
  const categories = useCategories();
  const payees = usePayees();
  const tokens = useTokens();
  const user = useUser();
  const [signOutOpen, setSignOutOpen] = useState(false);

  const failed = [accounts, categories, payees, tokens, user].filter(({ data, isError }) => isError && !data);
  const now = new Date();

  return (
    <Page band="sm">
      <div className="flex w-full max-w-2xl flex-col gap-5">
        <PageHeader title={t.title} />
        {failed.length > 0 && (
          <LoadError
            onRetry={() => failed.forEach(({ refetch }) => void refetch())}
            retrying={failed.some(({ isFetching }) => isFetching)}
          />
        )}

        {/* The rows still work when their details fail to load. */}
        <Group title={t.money} loading={accounts.isPending || categories.isPending || payees.isPending}>
          <SettingsRow
            icon={Landmark}
            label={t.accountsRow}
            detail={accounts.data ? accountsDetail(accounts.data) : t.detailFailed}
            onClick={() => navigate({ to: "/settings/accounts" })}
          />
          <SettingsRow
            icon={Tag}
            label={t.categoriesRow}
            detail={categories.data ? categoriesDetail(categories.data) : t.detailFailed}
            onClick={() => navigate({ to: "/settings/categories" })}
          />
          <SettingsRow
            icon={Store}
            label={t.payees.title}
            detail={payees.data ? t.payees.count(payees.data.length) : t.detailFailed}
            onClick={() => navigate({ to: "/settings/payees" })}
          />
        </Group>

        <Group title={t.iphone} loading={tokens.isPending}>
          <SettingsRow
            icon={Upload}
            label={t.tokens.upload.title}
            detail={tokens.data ? connectionDetail(tokens.data, "upload", now) : t.detailFailed}
            onClick={() => navigate({ to: "/settings/shortcut" })}
          />
          <SettingsRow
            icon={LayoutGrid}
            label={t.tokens.read.title}
            detail={tokens.data ? connectionDetail(tokens.data, "read", now) : t.detailFailed}
            onClick={() => navigate({ to: "/settings/widget" })}
          />
        </Group>

        <Group title={t.account} loading={user.isPending}>
          <SettingsRow
            icon={KeyRound}
            label={t.user.title}
            detail={user.data?.email ?? t.detailFailed}
            onClick={() => navigate({ to: "/settings/account" })}
          />
          <SettingsRow icon={LogOut} label={t.signOut} destructive onClick={() => setSignOutOpen(true)} />
        </Group>
      </div>

      <Sheet
        open={signOutOpen}
        onOpenChange={setSignOutOpen}
        title={t.signOutTitle}
        description={t.signOutDescription}
        footer={
          <Button block onClick={() => setSignOutOpen(false)}>
            {t.understood}
          </Button>
        }
      />
    </Page>
  );
};
