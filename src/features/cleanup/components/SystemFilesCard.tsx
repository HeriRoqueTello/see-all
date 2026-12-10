import { Cpu } from "lucide-react";
import { useEffect, useState } from "react";
import { Card } from "@/design-system";
import { api } from "@/shared/api/commands";
import type { SystemFile, SystemFileKind } from "@/shared/api/types";
import { formatBytes } from "@/shared/lib/format";

/** Qué es cada archivo y cómo reducirlo de forma segura. */
const SYSTEM_FILE_HELP: Record<SystemFileKind, { title: string; help: string; command?: string }> = {
  hibernation: {
    title: "Hibernación (hiberfil.sys)",
    help: "Guarda la memoria cuando el equipo hiberna. Si nunca usas hibernar, puedes desactivarla desde una terminal como administrador:",
    command: "powercfg /h off",
  },
  pagefile: {
    title: "Memoria virtual (pagefile.sys)",
    help: "Windows lo usa cuando se llena la RAM. Se puede achicar en Sistema > Configuración avanzada > Rendimiento > Memoria virtual. No conviene eliminarlo.",
  },
  swapfile: {
    title: "Intercambio de apps (swapfile.sys)",
    help: "Lo usan las apps de la Microsoft Store. Es pequeño y Windows lo administra solo.",
  },
};

/** Archivos enormes de Windows que no se borran a mano, con la explicación de cómo reducirlos. */
export function SystemFilesCard() {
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
          <p className="font-semibold">Archivos del sistema</p>
          <p className="text-xs text-muted">No se pueden borrar desde aquí, pero sí reducir siguiendo estos pasos.</p>
        </div>
        <p className="font-mono text-lg font-semibold tabular">
          {formatBytes(files.reduce((sum, file) => sum + file.size, 0))}
        </p>
      </div>
      <ul className="mt-4 flex flex-col gap-3">
        {files.map((file) => {
          const info = SYSTEM_FILE_HELP[file.kind];
          return (
            <li key={file.path} className="rounded-2xl border border-line bg-surface-2/50 p-3.5">
              <div className="flex justify-between gap-3">
                <p className="text-[13px] font-medium">{info.title}</p>
                <span className="font-mono text-xs tabular">{formatBytes(file.size)}</span>
              </div>
              <p className="mt-1 text-xs text-muted">{info.help}</p>
              {info.command && (
                <code className="mt-2 inline-block rounded-lg bg-bg/70 px-2.5 py-1 font-mono text-xs text-accent-soft select-text">
                  {info.command}
                </code>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
