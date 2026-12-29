import { Plus } from "lucide-react";
import { useState } from "react";
import { CategorySheet } from "@/components/shared/category-form";
import { Button } from "@/components/ui/button";
import { useCategories, useSaveCategory } from "@/features/categories/queries";
import type { CategoryKind } from "@/lib/categories";
import { text } from "@/lib/text";

type AddCategoryProps = { kind: CategoryKind; onSaved: (kind: CategoryKind) => void };

/** The button beside the title and the sheet it opens. */
export const AddCategory = ({ kind, onSaved }: AddCategoryProps) => {
  const [open, setOpen] = useState(false);
  const categories = useCategories();
  const save = useSaveCategory();

  const start = () => {
    // Also drops the callbacks of a save still running from a sheet that was closed.
    save.reset();
    setOpen(true);
  };

  return (
    <>
      <Button size="sm" onClick={start}>
        <Plus />
        {text.categoryForm.open}
      </Button>
      <CategorySheet
        open={open}
        onOpenChange={setOpen}
        kind={kind}
        existing={categories.data ?? []}
        saving={save.isPending}
        error={save.isError ? text.categoriesPage.saveFailed : undefined}
        onSave={(values) =>
          save.mutate(
            { values },
            {
              onSuccess: () => {
                setOpen(false);
                onSaved(values.kind);
              },
            },
          )
        }
      />
    </>
  );
};
