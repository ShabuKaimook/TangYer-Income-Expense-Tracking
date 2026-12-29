import { Link } from "@tanstack/react-router";
import { CircleCheck, ImageUp, PencilLine } from "lucide-react";
import { type ChangeEvent, useRef } from "react";
import { Sheet } from "@/components/shared/sheet";
import { StateMessage } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { useUploadSlip } from "@/features/slips/queries";
import { AfterClose } from "@/features/transactions/after-close";
import { text } from "@/lib/text";

type AddSheetProps = { open: boolean; onOpenChange: (open: boolean) => void };

/** Opened by the `+` button. Closing it does not stop an upload; opening it again shows how it went. */
export const AddSheet = ({ open, onOpenChange }: AddSheetProps) => {
  const upload = useUploadSlip();
  const input = useRef<HTMLInputElement>(null);
  const page = text.transactionsPage;
  const close = () => onOpenChange(false);

  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Without this, picking the same image again does nothing.
    event.target.value = "";
    if (file) upload.mutate(file);
  };

  const choose = (
    <div className="flex flex-col gap-3">
      <input ref={input} type="file" accept="image/*" hidden aria-label={page.upload} onChange={pick} />
      {upload.isError && (
        <p role="alert" className="text-destructive">
          {page.uploadError}
        </p>
      )}
      {upload.isError ? (
        <>
          <Button size="lg" block onClick={() => upload.mutate(upload.variables)}>
            <ImageUp />
            {page.retry}
          </Button>
          <Button size="lg" block variant="outline" onClick={() => input.current?.click()}>
            {page.otherImage}
          </Button>
        </>
      ) : (
        <Button size="lg" block loading={upload.isPending} onClick={() => input.current?.click()}>
          {!upload.isPending && <ImageUp />}
          {upload.isPending ? page.uploading : page.upload}
        </Button>
      )}
      <Button asChild size="lg" block variant="outline">
        <Link to="/transactions/new" onClick={close}>
          <PencilLine />
          {page.addManually}
        </Link>
      </Button>
    </div>
  );

  const done = (
    <div role="status">
      <StateMessage
        icon={CircleCheck}
        title={page.uploaded}
        description={page.uploadedHint}
        action={
          <Button asChild>
            <Link to="/review" onClick={close}>
              {page.goToReview}
            </Link>
          </Button>
        }
      />
    </div>
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={text.add}>
      <AfterClose run={() => !upload.isPending && upload.reset()} />
      {upload.isSuccess ? done : choose}
    </Sheet>
  );
};
