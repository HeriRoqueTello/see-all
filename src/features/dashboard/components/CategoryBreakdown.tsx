import { motion } from "motion/react";
import { useTranslation } from "react-i18next";
import { Card, fadeUpItem, springSoft, staggerContainer } from "@/design-system";
import type { CategoryStat } from "@/shared/api/types";
import { CategoryIcon } from "@/shared/components/CategoryIcon";
import { CATEGORY_META } from "@/shared/lib/categories";
import { formatBytes, formatNumber } from "@/shared/lib/format";
import { openExplorerWithCategory } from "@/features/explorer/explorerStore";

interface CategoryBreakdownProps {
  categories: CategoryStat[];
  totalBytes: number;
}

/** Barra apilada con el peso de cada categoría y su leyenda. */
export function CategoryBreakdown({ categories, totalBytes }: CategoryBreakdownProps) {
  const { t } = useTranslation("dashboard");
  const visible = categories.filter((stat) => stat.count > 0);
  const share = (bytes: number) => (totalBytes > 0 ? bytes / totalBytes : 0);

  return (
    <Card>
      <div className="flex items-baseline justify-between">
        <h2 className="font-semibold">{t("byType.title")}</h2>
        <span className="text-xs text-subtle">{t("byType.hint")}</span>
      </div>

      <div className="mt-5 flex h-3 w-full gap-[3px] overflow-hidden rounded-full">
        {visible.map((stat, index) => (
          <motion.div
            key={stat.category}
            className="h-full first:rounded-l-full last:rounded-r-full"
            style={{ backgroundColor: CATEGORY_META[stat.category].color }}
            initial={{ flexGrow: 0 }}
            animate={{ flexGrow: Math.max(share(stat.bytes), 0.004) }}
            transition={{ ...springSoft, delay: 0.1 + index * 0.04 }}
          />
        ))}
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="mt-5 grid grid-cols-2 gap-x-6 gap-y-1 xl:grid-cols-3"
      >
        {visible.map((stat) => (
          <motion.button
            key={stat.category}
            variants={fadeUpItem}
            type="button"
            onClick={() => openExplorerWithCategory(stat.category)}
            className="flex cursor-pointer items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-surface-2"
          >
            <CategoryIcon category={stat.category} size={30} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium">{CATEGORY_META[stat.category].label}</p>
              <p className="text-[11px] text-subtle tabular">{t("files", { count: stat.count, formatted: formatNumber(stat.count) })}</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-[13px] font-medium tabular">{formatBytes(stat.bytes)}</p>
              <p className="text-[11px] text-subtle tabular">{(share(stat.bytes) * 100).toFixed(1)}%</p>
            </div>
          </motion.button>
        ))}
      </motion.div>
    </Card>
  );
}
