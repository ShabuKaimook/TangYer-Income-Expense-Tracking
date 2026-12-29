import { useCanGoBack, useNavigate, useRouter } from "@tanstack/react-router";
import { TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { Page, PageHeader } from "@/components/shared/page";
import { StateMessage } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { text } from "@/lib/text";

const t = text.transactionForm;

/** Goes to the list when the page was opened from a link and there is nothing to go back to. */
export const useGoBack = () => {
  const router = useRouter();
  const navigate = useNavigate();
  const canGoBack = useCanGoBack();
  return () => (canGoBack ? router.history.back() : void navigate({ to: "/", replace: true }));
};

export const FormPage = ({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) => {
  const goBack = useGoBack();
  return (
    <Page band="xs">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
        <PageHeader title={title} onBack={goBack} action={action} />
        {children}
      </div>
    </Page>
  );
};

const FieldSkeleton = () => (
  <div className="flex flex-col gap-1.5">
    <Skeleton className="h-5 w-24" />
    <Skeleton className="h-12" />
  </div>
);

/** Same shape as the form, so nothing jumps when the data arrives. */
export const FormSkeleton = ({ slip = false }: { slip?: boolean }) => {
  return (
    <div role="status" aria-label={text.loading} className="flex flex-col gap-4">
      <Card className="p-1">
        <Skeleton className="h-11" />
      </Card>
      <div className="flex gap-3">
        {slip && <Skeleton className="h-22.5 w-20 shrink-0" />}
        <div className="flex flex-1 flex-col gap-1.5">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-16" />
        </div>
      </div>
      <FieldSkeleton />
      <FieldSkeleton />
      <div className="grid grid-cols-2 gap-3">
        <FieldSkeleton />
        <FieldSkeleton />
      </div>
      <FieldSkeleton />
    </div>
  );
};

export const LoadFailed = ({ onRetry, retrying }: { onRetry: () => void; retrying: boolean }) => {
  return (
    <Card>
      <StateMessage
        tone="error"
        icon={TriangleAlert}
        title={t.loadFailed}
        description={t.loadFailedHelp}
        action={
          <Button onClick={onRetry} loading={retrying}>
            {t.retry}
          </Button>
        }
      />
    </Card>
  );
};
