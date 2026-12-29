import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/shared/coming-soon";
import { text } from "@/lib/text";

export const Route = createFileRoute("/_app/settings")({ component: () => <ComingSoon title={text.nav.settings} /> });
