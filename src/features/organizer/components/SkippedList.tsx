import { ChevronDown, EyeOff } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Card, cn } from "@/design-system";
import type { SkippedItem } from "@/shared/api/types";

/** Elementos que no se van a mover y el motivo. Se muestra plegado. */
export function SkippedList({ items }: { items: SkippedItem[] }) {
  const [open, setOpen] = useState(false);
  if (items.length === 0) return null;

  return (
    <Card padded={false}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left"
      >
        <EyeOff size={15} className="text-subtle" />
        <span className="flex-1 text-sm text-muted">{items.length} elementos se van a dejar como están</span>
        <ChevronDown size={15} className={cn("text-subtle transition-transform", open && "rotate-180")} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-line"
          >
            {items.map((item) => (
              <li key={item.name} className="flex justify-between gap-4 px-4 py-2 text-xs">
                <span className="truncate">{item.name}</span>
                <span className="shrink-0 text-subtle">{item.reason}</span>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </Card>
  );
}
