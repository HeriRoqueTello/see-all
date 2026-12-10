import { AppWindow, FolderOpen, Trash2 } from "lucide-react";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { Button, ProgressBar } from "@/design-system";
import { api } from "@/shared/api/commands";
import type { InstalledProgram } from "@/shared/api/types";
import { formatBytes } from "@/shared/lib/format";

interface ProgramRowProps {
  program: InstalledProgram;
  /** Tamaño del programa más pesado, para la barra proporcional */
  maxSize: number;
  onUninstall: (program: InstalledProgram) => void;
}

function ProgramRowComponent({ program, maxSize, onUninstall }: ProgramRowProps) {
  const { t } = useTranslation("programs");
  return (
    <li className="group flex items-center gap-4 rounded-2xl px-3 py-3 transition-colors hover:bg-surface-2/70">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-[35%] border border-cat-installer/25 bg-cat-installer/12 text-cat-installer">
        <AppWindow size={18} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{program.name}</p>
        <p className="truncate text-[11px] text-subtle">
          {[program.publisher, program.version && `v${program.version}`, program.installDate].filter(Boolean).join(" · ")}
        </p>
        {program.size > 0 && <ProgressBar value={program.size / maxSize} className="mt-1.5 h-1 max-w-sm" />}
      </div>
      <span className="w-24 text-right font-mono text-[13px] tabular">
        {program.size > 0 ? formatBytes(program.size) : t("row.noSize")}
      </span>
      <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        {program.installLocation && (
          <Button size="sm" variant="ghost" icon={FolderOpen} onClick={() => void api.openPath(program.installLocation)}>
            {t("row.folder")}
          </Button>
        )}
        <Button size="sm" variant="danger" icon={Trash2} onClick={() => onUninstall(program)}>
          {t("row.uninstall")}
        </Button>
      </div>
    </li>
  );
}

export const ProgramRow = memo(ProgramRowComponent);
