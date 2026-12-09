import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { Button, Card, fadeUpItem, staggerContainer } from "@/design-system";
import { api } from "@/shared/api/commands";
import type { FileEntry } from "@/shared/api/types";
import { CategoryIcon } from "@/shared/components/CategoryIcon";
import { formatBytes, parentPath } from "@/shared/lib/format";

interface LargestFilesCardProps {
  files: FileEntry[];
  onSeeAll: () => void;
}

export function LargestFilesCard({ files, onSeeAll }: LargestFilesCardProps) {
  return (
    <Card className="h-full">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Archivos más pesados</h2>
        <Button size="sm" variant="ghost" onClick={onSeeAll}>
          Ver todos <ArrowRight size={14} />
        </Button>
      </div>
      <motion.ul variants={staggerContainer} initial="hidden" animate="visible" className="mt-3 flex flex-col">
        {files.map((file) => (
          <motion.li
            key={file.path}
            variants={fadeUpItem}
            onClick={() => void api.revealPath(file.path)}
            title="Mostrar en el Explorador"
            className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-surface-2"
          >
            <CategoryIcon category={file.category} size={30} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium">{file.name}</p>
              <p className="truncate text-[11px] text-subtle">{parentPath(file.path)}</p>
            </div>
            <span className="font-mono text-[13px] font-medium tabular">{formatBytes(file.size)}</span>
          </motion.li>
        ))}
      </motion.ul>
    </Card>
  );
}
