import { AnimatePresence, motion } from "motion/react";
import { Trash2, X } from "lucide-react";
import { Button, springSoft } from "@/design-system";
import { formatBytes, formatNumber } from "../../lib/format";

interface SelectionBarProps {
  count: number;
  bytes: number;
  onClear: () => void;
  onTrash: () => void;
}

/** Barra flotante que aparece cuando hay archivos seleccionados. */
export function SelectionBar({ count, bytes, onClear, onTrash }: SelectionBarProps) {
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.96 }}
          transition={springSoft}
          className="glass absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-4 rounded-lg border border-line-strong py-2 pr-2 pl-4 shadow-2xl"
        >
          <span className="text-sm">
            <span className="font-semibold tabular">{formatNumber(count)}</span>
            <span className="text-muted"> seleccionados · </span>
            <span className="font-mono font-semibold tabular">{formatBytes(bytes)}</span>
          </span>
          <div className="flex gap-1.5">
            <Button size="sm" variant="ghost" icon={X} onClick={onClear}>
              Quitar selección
            </Button>
            <Button size="sm" variant="danger" icon={Trash2} onClick={onTrash}>
              Enviar a la Papelera
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
