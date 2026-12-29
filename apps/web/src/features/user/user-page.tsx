import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { LoadError } from "@/features/settings/messages";
import { SettingsSubPage } from "@/features/settings/sub-page";
import { EmailForm } from "@/features/user/email-form";
import { PasswordForm } from "@/features/user/password-form";
import { useUser } from "@/features/user/queries";
import { text } from "@/lib/text";

const FormSkeleton = ({ fields }: { fields: number }) => {
  return (
    <Card className="flex flex-col gap-4 p-4">
      <Skeleton className="h-7 w-32" />
      {Array.from({ length: fields }, (_, index) => (
        <div key={index} className="flex flex-col gap-1.5">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-12" />
        </div>
      ))}
      <Skeleton className="h-12" />
    </Card>
  );
};

export const UserPage = () => {
  const user = useUser();
  return (
    <SettingsSubPage title={text.settingsPage.user.title}>
      {user.data ? (
        <>
          <EmailForm current={user.data.email} />
          <PasswordForm email={user.data.email} />
        </>
      ) : user.isError ? (
        <LoadError onRetry={() => void user.refetch()} retrying={user.isFetching} />
      ) : (
        <div role="status" aria-label={text.loading} className="flex flex-col gap-4">
          <FormSkeleton fields={1} />
          <FormSkeleton fields={3} />
        </div>
      )}
    </SettingsSubPage>
  );
};
