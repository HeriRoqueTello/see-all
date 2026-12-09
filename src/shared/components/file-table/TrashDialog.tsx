import { Trash2 } from "lucide-react";
import { useState } from "react";
import { Button, Dialog, toast } from "@/design-system";
import { api, errorMessage } from "../../api/commands";
import { formatBytes, formatNumber } from "../../lib/format";
import { useScanStore } from "../../store/scanStore";

/** Lo mínimo que necesita el diálogo: sirve para archivos y para carpetas. */
export interface TrashTarget {
  path: string;
  name: string;
  size: number;
}

interface TrashDialogProps {
  files: TrashTarget[];
  onClose: () => void;
  /** Recibe las rutas que sí llegaron a la Papelera */
  onDone: (trashed: string[]) => void;
}

const PREVIEW_LIMIT = 4;

/** Confirma y envía archivos a la Papelera de reciclaje. */
export function TrashDialog({ files, onClose, onDone }: TrashDialogProps) {
  const [working, setWorking] = useState(false);
  const markIndexChanged = useScanStore((state) => state.markIndexChanged);
  const totalBytes = files.reduce((sum, file) => sum + file.size, 0);

  const confirm = async () => {
    setWorking(true);
    try {
      const result = await api.trashFiles(files.map((file) => file.path));
      if (result.trashed.length > 0) {
        toast.success(
          `${formatNumber(result.trashed.length)} elementos enviados a la Papelera`,
          "Puedes recuperarlos desde la Papelera de reciclaje.",
        );
      }
      if (result.failed.length > 0) {
        toast.error(`${result.failed.length} no se pudieron mover`, "Puede que estén abiertos o protegidos.");
      }
      markIndexChanged();
      onDone(result.trashed);
    } catch (error) {
      toast.error("No se pudo completar", errorMessage(error));
    } finally {
      setWorking(false);
      onClose();
    }
  };

  return (
    <Dialog
      open={files.length > 0}
      onClose={onClose}
      title={files.length === 1 ? "¿Enviar a la Papelera?" : `¿Enviar ${formatNumber(files.length)} elementos a la Papelera?`}
      description={
        <>
          Se liberarán <span className="font-mono font-semibold text-fg">{formatBytes(totalBytes)}</span>. Podrás
          recuperarlos desde la Papelera de reciclaje.
        </>
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="danger" icon={Trash2} loading={working} onClick={confirm}>
            Enviar a la Papelera
          </Button>
        </>
      }
    >
      <ul className="flex flex-col gap-1 rounded-md border border-line bg-surface-2 p-3 text-xs">
        {files.slice(0, PREVIEW_LIMIT).map((file) => (
          <li key={file.path} className="flex justify-between gap-3">
            <span className="truncate">{file.name}</span>
            <span className="shrink-0 font-mono text-muted">{formatBytes(file.size)}</span>
          </li>
        ))}
        {files.length > PREVIEW_LIMIT && (
          <li className="text-subtle">y {formatNumber(files.length - PREVIEW_LIMIT)} más…</li>
        )}
      </ul>
    </Dialog>
  );
}
