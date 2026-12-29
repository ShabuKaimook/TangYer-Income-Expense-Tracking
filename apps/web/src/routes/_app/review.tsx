import { createFileRoute } from "@tanstack/react-router";
import { ReviewPage } from "@/features/transaction-form/review-page";

export const Route = createFileRoute("/_app/review")({ component: ReviewPage });
