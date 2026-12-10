import { Cpu } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Card } from "@/design-system";
import { api } from "@/shared/api/commands";
import type { SystemFile, SystemFileKind } from "@/shared/api/types";
import { formatBytes } from "@/shared/lib/format";

/** Comando seguro para reducir el archivo, si existe. El resto del texto viene de las traducciones. */
const SYSTEM_FILE_COMMAND: Partial<Record<SystemFileKind, string>> = {
  hibernation: "powercfg /h off",
};

/** Archivos enormes de Windows que no se borran a mano, con la explicación de cómo reducirlos. */
export function SystemFilesCard() {
  const { t } = useTranslation("cleanup");
  const [files, setFiles] = useState<SystemFile[]>([]);

  useEffect(() => {
    void api.systemFiles().then(setFiles);
  }, []);

  if (files.length === 0) return null;

  return (
    <Card>
      <div className="flex items-center gap-4">
        <div className="flex size-10 items-center justify-center rounded-[35%] bg-warning/12 text-warning">
          <Cpu size={19} />
        </div>
        <div className="flex-1">
          <p className="font-semibold">{t("systemFiles.title")}</p>
          <p className="text-xs text-muted">{t("systemFiles.description")}</p>
        </div>
        <p className="font-mono text-lg font-semibold tabular">
          {formatBytes(files.reduce((sum, file) => sum + file.size, 0))}
        </p>
      </div>
      <ul className="mt-4 flex flex-col gap-3">
        {files.map((file) => {
          const command = SYSTEM_FILE_COMMAND[file.kind];
          return (
            <li key={file.path} className="rounded-2xl border border-line bg-surface-2/50 p-3.5">
              <div className="flex justify-between gap-3">
                <p className="text-[13px] font-medium">{t(`systemFiles.${file.kind}.title`)}</p>
                <span className="font-mono text-xs tabular">{formatBytes(file.size)}</span>
              </div>
              <p className="mt-1 text-xs text-muted">{t(`systemFiles.${file.kind}.help`)}</p>
              {command && (
                <code className="mt-2 inline-block rounded-lg bg-bg/70 px-2.5 py-1 font-mono text-xs text-accent-soft select-text">
                  {command}
                </code>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
