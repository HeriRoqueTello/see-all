import { AnimatePresence, motion } from "motion/react";
import { History, RefreshCw, X } from "lucide-react";
import { useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { Button } from "@/design-system";
import { formatRelative } from "../lib/format";
import { useScanStore } from "../store/scanStore";

const STALE_AFTER_SECONDS = 3 * 86_400;

/** Aviso cuando el escaneo guardado tiene varios días, con atajo para repetirlo. */
export function StaleIndexBanner() {
  const { t } = useTranslation();
  const summary = useScanStore((state) => state.summary);
  const scanning = useScanStore((state) => state.status === "scanning");
  const startScan = useScanStore((state) => state.startScan);
  const [dismissed, setDismissed] = useState(false);

  const stale = summary !== null && Date.now() / 1000 - summary.scannedAt > STALE_AFTER_SECONDS;
  const visible = stale && !dismissed && !scanning;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="overflow-hidden"
        >
          <div className="flex items-center gap-3 rounded-2xl border border-warning/25 bg-warning/8 px-4 py-2.5 text-sm">
            <History size={16} className="shrink-0 text-warning" />
            <span className="flex-1 text-muted">
              <Trans
                t={t}
                i18nKey="stale.message"
                values={{ when: formatRelative(summary!.scannedAt) }}
                components={{ strong: <span className="font-medium text-fg" /> }}
              />
            </span>
            <Button size="sm" variant="secondary" icon={RefreshCw} onClick={() => void startScan(summary!.root)}>
              {t("common.rescan")}
            </Button>
            <button
              type="button"
              aria-label={t("stale.hide")}
              onClick={() => setDismissed(true)}
              className="cursor-pointer rounded-full p-1 text-subtle hover:text-fg"
            >
              <X size={14} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
