import { AnimatePresence, motion } from "motion/react";
import { FolderInput, Trash2, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button, springSoft } from "@/design-system";
import { formatBytes, formatNumber } from "../../lib/format";

interface SelectionBarProps {
  count: number;
  bytes: number;
  onClear: () => void;
  onTrash: () => void;
  /** Si viene, muestra el botón "Mover a…" */
  onMove?: () => void;
}

/** Barra flotante de vidrio que aparece cuando hay elementos seleccionados. */
export function SelectionBar({ count, bytes, onClear, onTrash, onMove }: SelectionBarProps) {
  const { t } = useTranslation();
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.94 }}
          transition={springSoft}
          className="glass-panel gradient-border absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-4 rounded-full py-2 pr-2 pl-5 [--border-gradient:linear-gradient(120deg,rgb(167_139_250/0.7),rgb(34_211_238/0.3),transparent)]"
        >
          <span className="text-sm whitespace-nowrap">
            <span className="font-semibold tabular">{formatNumber(count)}</span>
            <span className="text-muted"> {t("selectionBar.selected")} · </span>
            <span className="font-mono font-semibold tabular">{formatBytes(bytes)}</span>
          </span>
          <div className="flex gap-1.5">
            <Button size="sm" variant="ghost" icon={X} onClick={onClear}>
              {t("selectionBar.clear")}
            </Button>
            {onMove && (
              <Button size="sm" variant="secondary" icon={FolderInput} onClick={onMove}>
                {t("selectionBar.move")}
              </Button>
            )}
            <Button size="sm" variant="danger" icon={Trash2} onClick={onTrash}>
              {t("selectionBar.trash")}
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
