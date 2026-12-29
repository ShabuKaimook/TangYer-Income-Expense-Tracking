import { useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Page, PageHeader } from "@/components/shared/page";

/** Every page under Settings: one readable column and a way back. */
export const SettingsSubPage = ({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) => {
  const navigate = useNavigate();
  return (
    <Page band="md">
      <div className="flex w-full max-w-2xl flex-col gap-4">
        <PageHeader title={title} onBack={() => navigate({ to: "/settings" })} action={action} />
        {children}
      </div>
    </Page>
  );
};
