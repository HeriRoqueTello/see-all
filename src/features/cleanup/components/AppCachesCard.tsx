import { Database, Search, Trash2, TriangleAlert } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Badge, Button, Card, Checkbox, cn, fadeUpItem, SkeletonRows, staggerContainer, toast } from "@/design-system";
import { api, errorMessage } from "@/shared/api/commands";
import type { AppCache } from "@/shared/api/types";
import { fileActions } from "@/shared/file-actions";
import { useSelection } from "@/shared/hooks/useSelection";
import { baseName, formatBytes, formatNumber } from "@/shared/lib/format";

const getPath = (cache: AppCache) => cache.path;

/** Cachés de navegadores y programas conocidos. Se buscan a pedido porque medirlas tarda unos segundos. */
export function AppCachesCard() {
  const { t } = useTranslation("cleanup");
  const [caches, setCaches] = useState<AppCache[] | null>(null);
  const [loading, setLoading] = useState(false);
  const selection = useSelection(getPath);
  const total = caches?.reduce((sum, cache) => sum + cache.size, 0) ?? 0;
  const selectedBytes = selection.items.reduce((sum, cache) => sum + cache.size, 0);

  const search = async () => {
    setLoading(true);
    try {
      setCaches(await api.findCaches());
      selection.clear();
    } catch (error) {
      toast.error(t("caches.error"), errorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const trashSelected = () =>
    fileActions.trash(
      selection.items.map((cache) => ({ path: cache.path, name: `${cache.app} · ${baseName(cache.path)}`, size: cache.size })),
      () => void search(),
    );

  return (
    <Card spotlight>
      <div className="flex items-center gap-4">
        <div className="flex size-10 items-center justify-center rounded-[35%] bg-accent-2/15 text-accent-2">
          <Database size={19} />
        </div>
        <div className="flex-1">
          <p className="font-semibold">{t("caches.title")}</p>
          <p className="text-xs text-muted">
            {t("caches.description")}
          </p>
        </div>
        {caches && <p className="font-mono text-lg font-semibold tabular">{formatBytes(total)}</p>}
        <Button size="sm" icon={Search} loading={loading} onClick={() => void search()}>
          {caches ? t("caches.searchAgain") : t("caches.search")}
        </Button>
      </div>

      {loading && !caches && (
        <div className="mt-4">
          <SkeletonRows rows={4} />
        </div>
      )}

      {caches && caches.length === 0 && <p className="mt-4 text-sm text-subtle">{t("caches.none")}</p>}

      {caches && caches.length > 0 && (
        <>
          <motion.ul variants={staggerContainer} initial="hidden" animate="visible" className="mt-4 flex flex-col gap-0.5">
            {caches.map((cache) => (
              <motion.li
                key={cache.path}
                variants={fadeUpItem}
                onClick={() => selection.toggle(cache)}
                className={cn(
                  "flex cursor-default items-center gap-3 rounded-2xl px-2.5 py-2 text-[13px] transition-colors",
                  selection.isSelected(cache) ? "bg-danger/8" : "hover:bg-surface-2/70",
                )}
              >
                <Checkbox checked={selection.isSelected(cache)} onChange={() => selection.toggle(cache)} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 font-medium">
                    {cache.app}
                    {cache.running && (
                      <span title={t("caches.runningHint", { app: cache.app })}>
                        <Badge tone="warning">
                          <TriangleAlert size={11} />
                          {t("caches.running")}
                        </Badge>
                      </span>
                    )}
                  </p>
                  <p className="truncate text-[11px] text-subtle" title={cache.path}>
                    {cache.path}
                  </p>
                </div>
                <span className="text-[11px] text-subtle tabular">{t("files", { count: cache.files, formatted: formatNumber(cache.files) })}</span>
                <span className="w-20 text-right font-mono text-xs tabular">{formatBytes(cache.size)}</span>
              </motion.li>
            ))}
          </motion.ul>
          <div className="mt-3 flex justify-end">
            <Button size="sm" variant="danger" icon={Trash2} disabled={selection.count === 0} onClick={trashSelected}>
              {selection.count > 0 ? t("caches.cleanSize", { size: formatBytes(selectedBytes) }) : t("caches.cleanSelected")}
            </Button>
          </div>
        </>
      )}
    </Card>
  );
}
