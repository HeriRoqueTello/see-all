import { Trash2 } from "lucide-react";
import { useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { Button, Dialog, toast } from "@/design-system";
import { api, errorMessage } from "../../api/commands";
import { formatBytes, formatNumber } from "../../lib/format";
import { riskyContexts } from "../../lib/pathContext";
import { useScanStore } from "../../store/scanStore";
import { PathContextNotice } from "../PathContextBadge";

/** Lo mínimo que necesita el diálogo: sirve para archivos y para carpetas. */
export interface TrashTarget {
  path: string;
  name: string;
  size: number;
  online?: boolean;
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
  const { t } = useTranslation();
  const [working, setWorking] = useState(false);
  const markIndexChanged = useScanStore((state) => state.markIndexChanged);
  const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
  const warnings = riskyContexts(files);

  const confirm = async () => {
    setWorking(true);
    try {
      const result = await api.trashFiles(files.map((file) => file.path));
      if (result.trashed.length > 0) {
        toast.success(t("trash.success", { count: result.trashed.length }), t("trash.successBody"));
      }
      if (result.failed.length > 0) {
        toast.error(t("trash.failed", { count: result.failed.length }), t("trash.failedBody"));
      }
      markIndexChanged();
      onDone(result.trashed);
    } catch (error) {
      toast.error(t("trash.error"), errorMessage(error));
    } finally {
      setWorking(false);
      onClose();
    }
  };

  return (
    <Dialog
      open={files.length > 0}
      onClose={onClose}
      title={files.length === 1 ? t("trash.titleOne") : t("trash.titleMany", { count: files.length, formatted: formatNumber(files.length) })}
      description={
        <Trans
          t={t}
          i18nKey="trash.description"
          values={{ size: formatBytes(totalBytes) }}
          components={{ strong: <span className="font-mono font-semibold text-fg" /> }}
        />
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button variant="danger" icon={Trash2} loading={working} onClick={confirm}>
            {t("trash.confirm")}
          </Button>
        </>
      }
    >
      {warnings.length > 0 && (
        <div className="mb-3 flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-wide text-warning uppercase">{t("pathContext.trashWarning")}</p>
          {warnings.map((context) => (
            <PathContextNotice key={`${context.kind}:${context.source ?? ""}`} context={context} />
          ))}
        </div>
      )}
      <ul className="flex flex-col gap-1 rounded-md border border-line bg-surface-2 p-3 text-xs">
        {files.slice(0, PREVIEW_LIMIT).map((file) => (
          <li key={file.path} className="flex justify-between gap-3">
            <span className="truncate">{file.name}</span>
            <span className="shrink-0 font-mono text-muted">{formatBytes(file.size)}</span>
          </li>
        ))}
        {files.length > PREVIEW_LIMIT && (
          <li className="text-subtle">{t("trash.more", { count: files.length - PREVIEW_LIMIT })}</li>
        )}
      </ul>
    </Dialog>
  );
}
