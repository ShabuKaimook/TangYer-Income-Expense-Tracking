import { createFileRoute } from "@tanstack/react-router";
import { ConnectionPage } from "@/features/tokens/connection-page";

export const Route = createFileRoute("/_app/settings/shortcut")({ component: () => <ConnectionPage scope="upload" /> });
