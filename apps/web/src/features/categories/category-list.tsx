import { Link } from "@tanstack/react-router";
import { LayoutGrid } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ComponentProps } from "react";
import { CategoryRow } from "@/components/shared/category";
import { SectionLabel } from "@/components/shared/page";
import { StateMessage } from "@/components/shared/states";
import { Card } from "@/components/ui/card";
import type { CategoryTotal } from "@/features/categories/rows";
import type { CategoryKind } from "@/lib/categories";
import { useCollapse } from "@/lib/motion";
import { text } from "@/lib/text";

const t = text.categoriesPage;

type CategoryListProps = {
  kind: CategoryKind;
  month: string;
  rows: CategoryTotal[];
  /** The month's total for this kind. */
  totalSatang: number;
  compare: (row: CategoryTotal) => ComponentProps<typeof CategoryRow>["compare"];
};

/** Each row opens Transactions filtered to that category. */
export const CategoryList = ({ kind, month, rows, totalSatang, compare }: CategoryListProps) => {
  const collapse = useCollapse();
  if (rows.length === 0)
    return (
      <Card>
        <StateMessage icon={LayoutGrid} title={t.empty[kind]} description={t.emptyHint} />
      </Card>
    );
  return (
    <section>
      <SectionLabel>{t.listLabel[kind]}</SectionLabel>
      {totalSatang === 0 && <p className="px-1 pb-3">{t.nothingYet[kind]}</p>}
      <Card className="overflow-hidden">
        <ul className="divide-y">
          <AnimatePresence initial={false}>
            {rows.map((row) => (
              <motion.li key={row.category.id} {...collapse} className="group/row overflow-hidden">
                <Link
                  to="/"
                  search={{ month, categories: [row.category.id] }}
                  className="block transition-colors outline-none group-first/row:rounded-t-2xl group-last/row:rounded-b-2xl hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-secondary"
                >
                  <CategoryRow category={row.category} amountSatang={row.amountSatang} compare={compare(row)} />
                </Link>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </Card>
    </section>
  );
};
