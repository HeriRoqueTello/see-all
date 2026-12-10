import { motion } from "motion/react";
import { Card, fadeUpItem, Folder, staggerContainer, useThemeMode } from "@/design-system";
import { categoryMeta, resolveCssColor } from "@/shared/lib/categories";
import { formatBytes, formatNumber } from "@/shared/lib/format";
import type { PreviewGroup } from "../lib/preview";

/** Papeles que se asoman de cada carpeta. */
const PAPERS_PER_FOLDER = 3;

interface GroupCardsProps {
  groups: PreviewGroup[];
}

/** Una carpeta animada (Folder de React Bits) por destino, con sus primeros archivos como papeles. */
export function GroupCards({ groups }: GroupCardsProps) {
  const theme = useThemeMode();

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3"
    >
      {groups.map((group) => {
        const color = resolveCssColor(categoryMeta(group.category).color);
        const papers = group.moves.slice(0, PAPERS_PER_FOLDER).map((move) => move.name);
        return (
          <motion.div key={group.name} variants={fadeUpItem} layout>
            <Card spotlight padded={false} className="flex flex-col items-center gap-3 px-4 pt-6 pb-4">
              <div className="flex h-[120px] items-end">
                <Folder items={papers} color={color} size={0.75} theme={theme} openOn="hover" draggable={false} zoomOnClick={false} />
              </div>
              <div className="w-full text-center">
                <p className="truncate text-[13px] font-semibold">{group.name}</p>
                <p className="mt-0.5 text-[11px] text-subtle">
                  <span className="font-mono text-fg tabular">{formatNumber(group.count)}</span> archivos ·{" "}
                  <span className="font-mono tabular">{formatBytes(group.bytes)}</span>
                </p>
              </div>
            </Card>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
