import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, toast } from "@/design-system";
import { api, errorMessage } from "@/shared/api/commands";
import { formatBytes } from "@/shared/lib/format";

/** Tamaño de la caché de miniaturas y botón para vaciarla. */
export function ThumbnailCache() {
  const { t } = useTranslation("settings");
  const [size, setSize] = useState<number | null>(null);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    api.thumbnailCacheSize().then(setSize).catch(() => setSize(0));
  }, []);

  const clear = async () => {
    setClearing(true);
    try {
      await api.clearThumbnailCache();
      setSize(0);
      toast.success(t("storage.cleared"));
    } catch (error) {
      toast.error(t("storage.clearError"), errorMessage(error));
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium">{t("storage.thumbnails")}</p>
        <p className="text-xs text-muted">{t("storage.thumbnailsHint", { size: formatBytes(size ?? 0) })}</p>
      </div>
      <Button size="sm" variant="secondary" icon={Trash2} loading={clearing} disabled={!size} onClick={() => void clear()}>
        {t("storage.clear")}
      </Button>
    </div>
  );
}
