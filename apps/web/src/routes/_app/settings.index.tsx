import { createFileRoute } from "@tanstack/react-router";
import { SettingsMenu } from "@/features/settings/settings-menu";

export const Route = createFileRoute("/_app/settings/")({ component: SettingsMenu });
