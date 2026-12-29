import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { useSlipsToReview } from "@/features/slips/queries";
import { text } from "@/lib/text";

/** Hidden when nothing waits. */
export const ReviewBadge = () => {
  const { data } = useSlipsToReview();
  if (!data?.length) return null;
  return (
    <Link
      to="/review"
      className="shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <Badge variant="warning" className="h-11 px-4">
        {text.transactionsPage.toReview(data.length)}
      </Badge>
    </Link>
  );
};
