import { motion } from "motion/react";
import { Card, fadeUpItem, staggerContainer } from "@/design-system";
import { CategoryIcon } from "@/shared/components/CategoryIcon";
import { formatBytes, formatNumber } from "@/shared/lib/format";
import type { PreviewGroup } from "../lib/preview";

interface GroupCardsProps {
  groups: PreviewGroup[];
}

/** Una tarjeta por carpeta destino con cuántos archivos van y cuánto pesan. */
export function GroupCards({ groups }: GroupCardsProps) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-3"
    >
      {groups.map((group) => (
        <motion.div key={group.name} variants={fadeUpItem} layout>
          <Card spotlight padded={false} className="p-4">
            <div className="flex items-center gap-3">
              <CategoryIcon category={group.category} size={36} />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold">{group.name}</p>
                <p className="text-[11px] text-subtle">→ {group.name}/</p>
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <motion.span
                key={group.count}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-mono text-xl font-semibold tabular"
              >
                {formatNumber(group.count)}
              </motion.span>
              <span className="font-mono text-xs text-muted tabular">{formatBytes(group.bytes)}</span>
            </div>
          </Card>
        </motion.div>
      ))}
    </motion.div>
  );
}
