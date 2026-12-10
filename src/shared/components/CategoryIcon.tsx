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
      className="flex shrink-0 items-center justify-center rounded-[35%] border"
      style={{
        width: size,
        height: size,
        color,
        background: `linear-gradient(145deg, color-mix(in srgb, ${color} 24%, transparent), color-mix(in srgb, ${color} 8%, transparent))`,
        borderColor: `color-mix(in srgb, ${color} 22%, transparent)`,
      }}
    >
      <Icon size={Math.round(size * 0.5)} strokeWidth={1.9} />
    </div>
  );
}
