import { Link } from "@tanstack/react-router";
import { CircleCheck } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { StateMessage } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useConfirmSlip, useSlipsToReview } from "@/features/slips/queries";
import { draftFromSlip } from "@/features/transaction-form/draft";
import { FormPage, FormSkeleton, LoadFailed } from "@/features/transaction-form/form-page";
import { TransactionForm } from "@/features/transaction-form/transaction-form";
import { useFormOptions } from "@/features/transaction-form/use-form-options";
import { quick } from "@/lib/motion";
import { text } from "@/lib/text";

const t = text.transactionForm;

export const ReviewPage = () => {
  const slips = useSlipsToReview();
  const options = useFormOptions();
  const confirm = useConfirmSlip();
  // Kept here too, so a confirmed slip never comes back if refreshing the queue fails.
  const [confirmed, setConfirmed] = useState<string[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [firstId, setFirstId] = useState<string | null>(null);

  const waiting = slips.data?.filter(({ id }) => !confirmed.includes(id));
  // Stay on the open slip, even if an older one joins the queue while the person types.
  const slip = waiting?.find(({ id }) => id === currentId) ?? waiting?.[0];
  if (slip && slip.id !== currentId) setCurrentId(slip.id);
  if (slip && !firstId) setFirstId(slip.id);
  const moved = firstId !== null && waiting !== undefined && slip?.id !== firstId;

  // The form that had focus is gone after a save, so start the next one from the top.
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!moved) return;
    window.scrollTo(0, 0);
    content.current?.focus({ preventScroll: true });
  }, [moved, slip?.id]);

  const body = () => {
    if (waiting && !slip) {
      return (
        <Card>
          <StateMessage
            icon={CircleCheck}
            title={moved ? t.allDone : t.nothingToReview}
            description={moved ? t.allDoneHelp : t.nothingToReviewHelp}
            action={
              <Button asChild>
                <Link to="/">{t.toTransactions}</Link>
              </Button>
            }
          />
        </Card>
      );
    }
    if (slip && options.data) {
      return (
        <motion.div
          key={slip.id}
          initial={moved && { opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={quick}
        >
          <TransactionForm
            {...options.data}
            initial={draftFromSlip(slip, options.data.accounts, options.data.categories)}
            slipImageUrl={slip.imageUrl}
            unread={slip.missing}
            saveLabel={t.saveSlip}
            saving={confirm.isPending}
            failed={confirm.isError}
            onSave={(input) =>
              confirm.mutate(
                { id: slip.id, input },
                { onSuccess: () => setConfirmed((ids) => [...ids, slip.id]) },
              )
            }
          />
        </motion.div>
      );
    }
    if ((!waiting && slips.isError) || (!options.data && options.isError)) {
      const retry = () => Promise.all([slips.isError && slips.refetch(), options.refetch()]);
      return <LoadFailed onRetry={retry} retrying={slips.isFetching || options.isFetching} />;
    }
    return <FormSkeleton slip />;
  };

  const left = waiting?.length ? t.left(waiting.length) : undefined;
  return (
    <FormPage title={t.reviewTitle} action={left && <Badge variant="warning">{left}</Badge>}>
      <div ref={content} tabIndex={-1} role="group" aria-label={left ?? t.reviewTitle} className="outline-none">
        {body()}
      </div>
    </FormPage>
  );
};
