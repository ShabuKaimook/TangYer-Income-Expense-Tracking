import { createFileRoute, notFound } from "@tanstack/react-router";
import { DevPage } from "@/dev/dev-page";

/** Component gallery. Only exists while developing. */
export const Route = createFileRoute("/dev")({
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw notFound();
  },
  component: DevPage,
});
