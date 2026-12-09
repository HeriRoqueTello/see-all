import type { Category } from "../api/types";
import { categoryMeta } from "../lib/categories";

interface CategoryIconProps {
  /** null representa una carpeta */
  category: Category | null;
  size?: number;
}

/** Ícono de la categoría sobre un fondo de su mismo color. */
export function CategoryIcon({ category, size = 32 }: CategoryIconProps) {
  const { icon: Icon, color } = categoryMeta(category);

  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-md"
      style={{
        width: size,
        height: size,
        color,
        backgroundColor: `color-mix(in srgb, ${color} 13%, transparent)`,
      }}
    >
      <Icon size={Math.round(size * 0.5)} strokeWidth={1.9} />
    </div>
  );
}
