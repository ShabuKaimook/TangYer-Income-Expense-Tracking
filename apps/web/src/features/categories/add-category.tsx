import { Plus } from "lucide-react";
import { useState } from "react";
import { createPortal } from "react-dom";
import { CategorySheet } from "@/components/shared/category-form";
import { Button } from "@/components/ui/button";
import { useCategories, useSaveCategory } from "@/features/categories/queries";
import type { CategoryKind } from "@/lib/categories";
import { text } from "@/lib/text";

type AddCategoryProps = { kind: CategoryKind; onSaved: (kind: CategoryKind) => void };

/** The button beside the title and the sheet it opens. */
export function AddCategory({ kind, onSaved }: AddCategoryProps) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<HTMLFormElement | null>(null);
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
      {/* CategorySheet has no place for a save error, so it is put at the end of the form that was sent. */}
      <div
        className="contents"
        onSubmitCapture={({ target }) => target instanceof HTMLFormElement && setForm(target)}
      >
        <CategorySheet
          open={open}
          onOpenChange={setOpen}
          kind={kind}
          existing={categories.data ?? []}
          saving={save.isPending}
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
      </div>
      {save.isError &&
        form &&
        createPortal(
          <p
            role="alert"
            ref={(node) => node?.scrollIntoView({ block: "nearest" })}
            className="rounded-xl bg-destructive-soft px-4 py-3 text-destructive"
          >
            {text.categoriesPage.saveFailed}
          </p>,
          form,
        )}
    </>
  );
}
