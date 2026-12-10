import { FolderOpen } from "lucide-react";
import { motion } from "motion/react";
import { useTranslation } from "react-i18next";
import { fadeUpItem, ProgressBar, staggerContainer } from "@/design-system";
import { api } from "../api/commands";
import type { DirStat } from "../api/types";
import { formatBytes, formatNumber, parentPath } from "../lib/format";
import { detectPathContext } from "../lib/pathContext";
import { PathContextBadge } from "./PathContextBadge";

interface DirectoryListProps {
  dirs: DirStat[];
}

/** Lista de carpetas con una barra proporcional a su tamaño. */
export function DirectoryList({ dirs }: DirectoryListProps) {
  const { t } = useTranslation();
  const maxSize = dirs[0]?.size ?? 1;

  return (
    <motion.ul variants={staggerContainer} initial="hidden" animate="visible" className="flex flex-col">
      {dirs.map((dir) => (
        <motion.li
          key={dir.path}
          variants={fadeUpItem}
          className="group flex cursor-pointer items-center gap-3 rounded-md px-2 py-2.5 transition-colors hover:bg-surface-2"
          onClick={() => void api.revealPath(dir.path)}
          title={t("common.reveal")}
        >
          <FolderOpen size={16} className="shrink-0 text-cat-folder" />
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2">
                <span className="truncate text-sm font-medium">{dir.name}</span>
                <DirContext path={dir.path} />
              </span>
              <span className="shrink-0 font-mono text-xs text-fg tabular">{formatBytes(dir.size)}</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-3 text-[11px] text-subtle">
              <span className="truncate">{parentPath(dir.path)}</span>
              <span className="shrink-0 tabular">{t("directoryList.files", { count: dir.files, formatted: formatNumber(dir.files) })}</span>
            </div>
            <ProgressBar value={dir.size / maxSize} className="mt-1.5 h-1" />
          </div>
        </motion.li>
      ))}
    </motion.ul>
  );
}

function DirContext({ path }: { path: string }) {
  const context = detectPathContext(path);
  return context ? <PathContextBadge context={context} className="shrink-0" /> : null;
}
