import { ToggleGroup } from "radix-ui";
import { type FormEvent, useId, useState } from "react";
import { CategoryIcon } from "@/components/shared/category-icon";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Sheet } from "@/components/shared/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  type Category,
  type CategoryColorKey,
  categoryColors,
  type CategoryIconKey,
  categoryIcons,
  type CategoryKind,
  checkCategoryName,
  cleanCategoryName,
  pickableColors,
  pickableIcons,
} from "@/lib/categories";
import { text } from "@/lib/text";
import { cn } from "@/lib/utils";

export type CategoryValues = Omit<Category, "id">;

const t = text.categoryForm;
const pick =
  "flex h-11 items-center justify-center rounded-xl transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

const looks = {
  expense: { icon: "bag", color: "blue" },
  income: { icon: "cash", color: "green" },
} as const satisfies Record<CategoryKind, Pick<CategoryValues, "icon" | "color">>;

type CategoryFormProps = {
  id: string;
  initial: CategoryValues;
  /** Set when editing, so a category does not clash with itself. */
  ownId?: string;
  existing: readonly Category[];
  onSubmit: (values: CategoryValues) => void;
};

const CategoryForm = ({ id, initial, ownId, existing, onSubmit }: CategoryFormProps) => {
  const [values, setValues] = useState(initial);
  const [tried, setTried] = useState(false);
  const iconLabel = useId();
  const colorLabel = useId();
  const set = (change: Partial<CategoryValues>) => setValues((current) => ({ ...current, ...change }));
  const error = checkCategoryName(values.name, values.kind, existing, ownId);

  /** Follows the new type's look, unless the person already chose their own. */
  const setKind = (kind: CategoryKind) => {
    const { icon, color } = looks[values.kind];
    const untouched = !ownId && values.icon === icon && values.color === color;
    set({ kind, ...(untouched && looks[kind]) });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (!error) onSubmit({ ...values, name: cleanCategoryName(values.name) });
  };

  return (
    <form id={id} onSubmit={submit} noValidate className="flex flex-col gap-5">
      {/* Changing the type later would move old transactions between income and expense. */}
      {!ownId && (
        <Tabs value={values.kind} onValueChange={(kind) => setKind(kind as CategoryKind)}>
          <TabsList aria-label={t.kind} className="bg-secondary shadow-none">
            <TabsTrigger value="expense">{text.expense}</TabsTrigger>
            <TabsTrigger value="income">{text.income}</TabsTrigger>
          </TabsList>
        </Tabs>
      )}

      <div className="flex items-start gap-3">
        <CategoryIcon look={values} size="lg" />
        <Field label={t.name} error={tried && error ? error : undefined} className="flex-1">
          <Input
            value={values.name}
            onChange={(event) => set({ name: event.target.value })}
            placeholder={t.namePlaceholder[values.kind]}
            autoComplete="off"
            enterKeyHint="done"
          />
        </Field>
      </div>

      <div className="flex flex-col gap-1.5">
        <p id={colorLabel} className="text-sm font-medium">
          {t.color}
        </p>
        <ToggleGroup.Root
          type="single"
          aria-labelledby={colorLabel}
          value={values.color}
          onValueChange={(color) => color && set({ color: color as CategoryColorKey })}
          className="grid grid-cols-8 gap-1"
        >
          {pickableColors.map((key) => (
            <ToggleGroup.Item key={key} value={key} aria-label={categoryColors[key].label} className={cn(pick, "group")}>
              <span
                className={cn(
                  "flex size-9 items-center justify-center rounded-full ring-current ring-offset-2 ring-offset-popover group-data-[state=on]:ring-2",
                  categoryColors[key].tile,
                )}
              >
                <span className="size-4 rounded-full bg-current" />
              </span>
            </ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>
      </div>

      <div className="flex flex-col gap-1.5">
        <p id={iconLabel} className="text-sm font-medium">
          {t.icon}
        </p>
        <ToggleGroup.Root
          type="single"
          aria-labelledby={iconLabel}
          value={values.icon}
          onValueChange={(icon) => icon && set({ icon: icon as CategoryIconKey })}
          className="grid grid-cols-6 gap-2"
        >
          {pickableIcons.map((key) => {
            const { icon: Icon, label } = categoryIcons[key];
            return (
              <ToggleGroup.Item
                key={key}
                value={key}
                aria-label={label}
                className={cn(pick, "bg-secondary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground")}
              >
                <Icon className="size-5" aria-hidden />
              </ToggleGroup.Item>
            );
          })}
        </ToggleGroup.Root>
      </div>
    </form>
  );
};

const blank = (kind: CategoryKind): CategoryValues => ({
  kind,
  name: "",
  ...looks[kind],
});

type CategorySheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The tab the person came from. */
  kind: CategoryKind;
  /** Leave out to create a new category. */
  category?: Category;
  existing: readonly Category[];
  saving?: boolean;
  /** Why saving failed. The form keeps what the person typed. */
  error?: string;
  onSave: (values: CategoryValues) => void;
};

/** Create or edit a category. The form starts fresh each time it opens. */
export const CategorySheet = ({ open, onOpenChange, kind, category, existing, saving, error, onSave }: CategorySheetProps) => {
  const formId = useId();
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={category ? t.editTitle : t.title}
      footer={
        <Button type="submit" form={formId} block loading={saving}>
          {t.save}
        </Button>
      }
    >
      <CategoryForm
        id={formId}
        initial={category ?? blank(kind)}
        ownId={category?.id}
        existing={existing}
        onSubmit={onSave}
      />
      {error && (
        <p
          role="alert"
          ref={(node) => node?.scrollIntoView({ block: "nearest" })}
          className="mt-5 rounded-xl bg-destructive-soft px-4 py-3 text-destructive"
        >
          {error}
        </p>
      )}
    </Sheet>
  );
};
