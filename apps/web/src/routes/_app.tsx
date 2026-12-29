import { createFileRoute, Outlet, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BottomNav, SideNav } from "@/components/shared/app-nav";
import { AddSheet } from "@/features/slips/add-sheet";

const AppLayout = () => {
  const pathname = useLocation({ select: (location) => location.pathname });
  const [adding, setAdding] = useState(false);
  // Also covers the browser's back button, which no link in the sheet can see.
  useEffect(() => setAdding(false), [pathname]);

  const add = () => setAdding(true);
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
      <AddSheet open={adding} onOpenChange={setAdding} />
    </div>
  );
};

export const Route = createFileRoute("/_app")({ component: AppLayout });
