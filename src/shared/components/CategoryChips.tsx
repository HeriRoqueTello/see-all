import { motion } from "motion/react";
import { useTranslation } from "react-i18next";
import { cn } from "@/design-system";
import type { Category } from "../api/types";
import { ALL_CATEGORIES, CATEGORY_META } from "../lib/categories";

interface CategoryChipsProps {
  selected: Category[];
  onToggle: (category: Category) => void;
  onClear: () => void;
}

/** Fila de chips para filtrar por una o varias categorías. */
export function CategoryChips({ selected, onToggle, onClear }: CategoryChipsProps) {
  const { t } = useTranslation();
  const noneSelected = selected.length === 0;

  return (
    <div className="flex flex-wrap gap-1.5">
      <Chip active={noneSelected} onClick={onClear} label={t("chips.all")} />
      {ALL_CATEGORIES.map((category) => {
        const meta = CATEGORY_META[category];
        return (
          <Chip
            key={category}
            active={selected.includes(category)}
            onClick={() => onToggle(category)}
            label={meta.label}
            color={meta.color}
          />
        );
      })}
    </div>
  );
}

interface ChipProps {
  active: boolean;
  label: string;
  color?: string;
  onClick: () => void;
}

function Chip({ active, label, color, onClick }: ChipProps) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={cn(
        "flex h-7 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors",
        active ? "border-line-strong bg-surface-3 text-fg" : "border-line text-muted hover:border-line-strong hover:text-fg",
      )}
      style={active && color ? { borderColor: `color-mix(in srgb, ${color} 45%, transparent)` } : undefined}
    >
      {color && <span className="size-2 rounded-full" style={{ backgroundColor: color }} />}
      {label}
    </motion.button>
  );
}
