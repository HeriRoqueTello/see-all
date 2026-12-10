import { Trash, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button, Card, Dialog, toast } from "@/design-system";
import { api, errorMessage } from "@/shared/api/commands";
import type { RecycleBinInfo } from "@/shared/api/types";
import { formatBytes, formatNumber } from "@/shared/lib/format";
import { useScanStore } from "@/shared/store/scanStore";

/** Tamaño de la Papelera de reciclaje y botón para vaciarla, con confirmación porque es permanente. */
export function RecycleBinCard() {
  const revision = useScanStore((state) => state.revision);
  const [info, setInfo] = useState<RecycleBinInfo | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [working, setWorking] = useState(false);

  const refresh = useCallback(() => void api.recycleBinInfo().then(setInfo).catch(() => setInfo(null)), []);
  // Se actualiza cuando la app manda cosas a la Papelera
  useEffect(refresh, [refresh, revision]);

  const empty = async () => {
    setWorking(true);
    try {
      await api.emptyRecycleBin();
      toast.success("Papelera vaciada", `Se liberaron ${formatBytes(info?.size ?? 0)}.`);
      refresh();
    } catch (error) {
      toast.error("No se pudo vaciar", errorMessage(error));
    } finally {
      setWorking(false);
      setConfirming(false);
    }
  };

  return (
    <Card spotlight>
      <div className="flex items-center gap-4">
        <div className="flex size-10 items-center justify-center rounded-[35%] bg-danger/12 text-danger">
          <Trash size={19} />
        </div>
        <div className="flex-1">
          <p className="font-semibold">Papelera de reciclaje</p>
          <p className="text-xs text-muted">
            Lo que mandas a la Papelera sigue ocupando espacio hasta que la vacías.
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-lg font-semibold tabular">{formatBytes(info?.size ?? 0)}</p>
          <p className="text-[11px] text-subtle">{formatNumber(info?.items ?? 0)} elementos</p>
        </div>
        <Button size="sm" variant="danger" icon={Trash2} disabled={!info || info.items === 0} onClick={() => setConfirming(true)}>
          Vaciar
        </Button>
      </div>

      <Dialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title="¿Vaciar la Papelera de reciclaje?"
        description={
          <>
            Se borrarán para siempre {formatNumber(info?.items ?? 0)} elementos (
            <span className="font-mono text-fg">{formatBytes(info?.size ?? 0)}</span>). Esto no se puede deshacer.
          </>
        }
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirming(false)}>
              Cancelar
            </Button>
            <Button variant="danger" icon={Trash2} loading={working} onClick={() => void empty()}>
              Vaciar para siempre
            </Button>
          </>
        }
      />
    </Card>
  );
}
