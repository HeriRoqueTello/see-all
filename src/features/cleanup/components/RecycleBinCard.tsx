import { Trash, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { Button, Card, Dialog, toast } from "@/design-system";
import { api, errorMessage } from "@/shared/api/commands";
import type { RecycleBinInfo } from "@/shared/api/types";
import { formatBytes, formatNumber } from "@/shared/lib/format";
import { useScanStore } from "@/shared/store/scanStore";

/** Tamaño de la Papelera de reciclaje y botón para vaciarla, con confirmación porque es permanente. */
export function RecycleBinCard() {
  const { t } = useTranslation("cleanup");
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
      toast.success(t("recycleBin.emptied"), t("recycleBin.freed", { size: formatBytes(info?.size ?? 0) }));
      refresh();
    } catch (error) {
      toast.error(t("recycleBin.error"), errorMessage(error));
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
          <p className="font-semibold">{t("recycleBin.title")}</p>
          <p className="text-xs text-muted">
            {t("recycleBin.description")}
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-lg font-semibold tabular">{formatBytes(info?.size ?? 0)}</p>
          <p className="text-[11px] text-subtle">{t("items", { count: info?.items ?? 0, formatted: formatNumber(info?.items ?? 0) })}</p>
        </div>
        <Button size="sm" variant="danger" icon={Trash2} disabled={!info || info.items === 0} onClick={() => setConfirming(true)}>
          {t("recycleBin.empty")}
        </Button>
      </div>

      <Dialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title={t("recycleBin.confirmTitle")}
        description={
          <Trans
            t={t}
            i18nKey="recycleBin.confirmDescription"
            values={{ items: formatNumber(info?.items ?? 0), size: formatBytes(info?.size ?? 0) }}
            components={{ strong: <span className="font-mono text-fg" /> }}
          />
        }
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirming(false)}>
              {t("common:common.cancel")}
            </Button>
            <Button variant="danger" icon={Trash2} loading={working} onClick={() => void empty()}>
              {t("recycleBin.confirm")}
            </Button>
          </>
        }
      />
    </Card>
  );
}
