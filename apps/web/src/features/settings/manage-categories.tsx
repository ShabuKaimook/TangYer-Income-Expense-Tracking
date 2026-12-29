import { ChevronRight, Plus, Tag } from "lucide-react";
import { useState } from "react";
import { CategoryIcon } from "@/components/shared/category";
import { CategorySheet, type CategoryValues } from "@/components/shared/category-form";
import { Sheet } from "@/components/shared/sheet";
import { ListSkeleton, StateMessage } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCategories, useSaveCategory } from "@/features/categories/queries";
import { LoadError } from "@/features/settings/messages";
import { SettingsSubPage } from "@/features/settings/sub-page";
import type { Category, CategoryKind } from "@/lib/categories";
import { text } from "@/lib/text";

const t = text.settingsPage;

function CategoryList({ items, onEdit }: { items: Category[]; onEdit: (category: Category) => void }) {
  if (items.length === 0) {
    return (
      <Card>
        <StateMessage icon={Tag} title={t.categories.empty} description={t.categories.emptyDescription} />
      </Card>
    );
  }
  return (
    <Card className="divide-y overflow-hidden">
      {items.map((category) => (
        <button
          key={category.id}
          type="button"
          onClick={() => onEdit(category)}
          aria-haspopup="dialog"
          className="flex min-h-16 w-full items-center gap-3 px-3 py-2 text-left transition-colors outline-none hover:bg-secondary focus-visible:bg-secondary"
        >
          <CategoryIcon look={category} />
          <span className="min-w-0 flex-1 truncate">{category.name}</span>
          <ChevronRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />
        </button>
      ))}
    </Card>
  );
}

export function ManageCategories() {
  const categories = useCategories();
  const save = useSaveCategory();
  const [kind, setKind] = useState<CategoryKind>("expense");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category>();
  const [failed, setFailed] = useState(false);

  const show = (category?: Category) => {
    setEditing(category);
    setOpen(true);
  };

  const submit = (values: CategoryValues) => {
    setFailed(false);
    save.mutate(
      { id: editing?.id, values },
      {
        onSuccess: () => {
          setOpen(false);
          setKind(values.kind);
        },
        onError: () => setFailed(true),
      },
    );
  };

  const items = categories.data;
  const list = (value: CategoryKind) => (
    <TabsContent value={value}>
      {items ? (
        <CategoryList items={items.filter((item) => item.kind === value)} onEdit={show} />
      ) : categories.isError ? (
        <LoadError onRetry={() => void categories.refetch()} retrying={categories.isFetching} />
      ) : (
        <ListSkeleton rows={value === "expense" ? 6 : 2} />
      )}
    </TabsContent>
  );

  return (
    <SettingsSubPage
      title={t.categories.title}
      action={
        <Button size="sm" onClick={() => show()} disabled={!items}>
          <Plus />
          {text.categoryForm.open}
        </Button>
      }
    >
      <Tabs value={kind} onValueChange={(next) => setKind(next as CategoryKind)}>
        <TabsList aria-label={text.categoryForm.kind}>
          <TabsTrigger value="expense">{text.expense}</TabsTrigger>
          <TabsTrigger value="income">{text.income}</TabsTrigger>
        </TabsList>
        {list("expense")}
        {list("income")}
      </Tabs>

      <CategorySheet
        open={open}
        onOpenChange={setOpen}
        kind={kind}
        category={editing}
        existing={items ?? []}
        saving={save.isPending}
        onSave={submit}
      />
      {/* CategorySheet has no place for a save error yet, so it opens on top and the form keeps its values. */}
      <Sheet
        open={failed}
        onOpenChange={setFailed}
        role="alertdialog"
        title={t.categories.saveFailedTitle}
        description={t.categories.saveFailedDescription}
        footer={
          <Button block onClick={() => setFailed(false)}>
            {t.understood}
          </Button>
        }
      />
    </SettingsSubPage>
  );
}
