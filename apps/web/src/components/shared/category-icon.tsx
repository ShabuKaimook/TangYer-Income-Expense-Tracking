import { categoryColors, type CategoryLook, categoryIcons } from "@/lib/categories";
import { cn } from "@/lib/utils";

const tiles = {
  sm: "size-8 rounded-lg [&_svg]:size-4",
  md: "size-10 rounded-xl [&_svg]:size-5",
  lg: "size-16 rounded-2xl [&_svg]:size-8",
} as const;

type CategoryIconProps = { look: Pick<CategoryLook, "icon" | "color">; size?: keyof typeof tiles };

export const CategoryIcon = ({ look, size = "md" }: CategoryIconProps) => {
  const { icon: Icon } = categoryIcons[look.icon];
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center transition-colors",
        tiles[size],
        categoryColors[look.color].tile,
      )}
    >
      <Icon aria-hidden />
    </span>
  );
};
