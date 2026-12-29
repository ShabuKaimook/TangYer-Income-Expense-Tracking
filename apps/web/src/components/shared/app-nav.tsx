import { Link } from "@tanstack/react-router";
import { ChartColumn, LayoutGrid, List, Plus, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { text } from "@/lib/text";

const links = [
  { to: "/", label: text.nav.transactions, icon: List },
  { to: "/categories", label: text.nav.categories, icon: LayoutGrid },
  { to: "/summary", label: text.nav.summary, icon: ChartColumn },
  { to: "/settings", label: text.nav.settings, icon: SlidersHorizontal },
] as const;

type NavProps = { onAdd: () => void };

const focus = "outline-none focus-visible:ring-2 focus-visible:ring-ring";

const BottomLink = ({ to, label, icon: Icon }: (typeof links)[number]) => {
  return (
    <Link
      to={to}
      activeOptions={{ exact: to === "/", includeSearch: false }}
      className={`flex h-14 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-medium text-muted-foreground transition-colors aria-[current=page]:text-primary ${focus}`}
    >
      <Icon className="size-6" aria-hidden />
      {label}
    </Link>
  );
};

/** Phones: a flat bar with the add button floating over its top edge. */
export const BottomNav = ({ onAdd }: NavProps) => {
  return (
    <nav aria-label={text.nav.label} className="bg-card pb-safe shadow-menu">
      <div className="mx-auto grid max-w-lg grid-cols-5 items-center px-2 pt-2 pb-3">
        <BottomLink {...links[0]} />
        <BottomLink {...links[1]} />
        <button
          type="button"
          onClick={onAdd}
          aria-label={text.add}
          className={`-mt-10 flex size-15 items-center justify-center justify-self-center rounded-full bg-primary text-primary-foreground shadow-float transition-colors hover:bg-primary-hover focus-visible:ring-offset-2 ${focus}`}
        >
          <Plus className="size-7" />
        </button>
        <BottomLink {...links[2]} />
        <BottomLink {...links[3]} />
      </div>
    </nav>
  );
};

/** Desktop: a sidebar with the same links. */
export const SideNav = ({ onAdd }: NavProps) => {
  return (
    <nav aria-label={text.nav.label} className="flex h-full w-60 flex-col gap-1 bg-card p-4 shadow-card">
      <p className="px-3 pt-2 pb-5 text-xl font-semibold">Slip Tracker</p>
      {links.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          activeOptions={{ exact: to === "/", includeSearch: false }}
          className={`flex h-12 items-center gap-3 rounded-xl px-3 text-base font-medium text-muted-foreground transition-colors hover:bg-secondary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground ${focus}`}
        >
          <Icon className="size-5" aria-hidden />
          {label}
        </Link>
      ))}
      <Button onClick={onAdd} block className="mt-4">
        <Plus />
        {text.add}
      </Button>
    </nav>
  );
};
