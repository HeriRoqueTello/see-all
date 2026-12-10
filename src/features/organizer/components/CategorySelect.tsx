import { ChevronDown } from "lucide-react";
import { i18n } from "@/i18n";
import type { Category } from "@/shared/api/types";
import { ALL_CATEGORIES, CATEGORY_META } from "@/shared/lib/categories";

interface CategorySelectProps {
  value: Category;
  onChange: (category: Category) => void;
}

/** Selector compacto para cambiar a qué carpeta va un archivo. */
export function CategorySelect({ value, onChange }: CategorySelectProps) {
  const color = CATEGORY_META[value].color;

  return (
    <label
      className="relative flex h-7 items-center rounded-full border pr-6 pl-2.5 text-[11px] font-medium"
      style={{
        color,
        borderColor: `color-mix(in srgb, ${color} 30%, transparent)`,
        backgroundColor: `color-mix(in srgb, ${color} 10%, transparent)`,
      }}
      onClick={(event) => event.stopPropagation()}
    >
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as Category)}
        className="cursor-pointer appearance-none bg-transparent outline-none"
        aria-label={i18n.t("organizer:changeCategory")}
      >
        {ALL_CATEGORIES.map((category) => (
          <option key={category} value={category} className="bg-surface-2 text-fg">
            {CATEGORY_META[category].label}
          </option>
        ))}
      </select>
      <ChevronDown size={12} className="pointer-events-none absolute right-2" />
    </label>
  );
}
