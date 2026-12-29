import { createFileRoute, notFound } from "@tanstack/react-router";
import { env } from "@/env";
import { DevPage } from "@/dev/dev-page";

/** Component gallery. Only exists while developing. */
export const Route = createFileRoute("/dev")({
  beforeLoad: () => {
    if (!env.isDev) throw notFound();
  },
  component: DevPage,
});
