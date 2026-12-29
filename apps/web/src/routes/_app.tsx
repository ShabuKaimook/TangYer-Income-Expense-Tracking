import { createFileRoute, Outlet } from "@tanstack/react-router";
import { BottomNav, SideNav } from "@/components/shared/app-nav";

export const Route = createFileRoute("/_app")({ component: AppLayout });

function AppLayout() {
  // The add sheet comes with the Transactions page.
  const add = () => {};
  return (
    <div className="lg:flex">
      <div className="sticky top-0 hidden h-dvh lg:block">
        <SideNav onAdd={add} />
      </div>
      <main className="min-w-0 flex-1">
        <Outlet />
      </main>
      <div className="fixed inset-x-0 bottom-0 z-30 lg:hidden">
        <BottomNav onAdd={add} />
      </div>
    </div>
  );
}
