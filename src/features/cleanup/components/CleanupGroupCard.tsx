import { ChevronDown, Eye, Folder } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, Checkbox, cn } from "@/design-system";
import type { CleanupGroup, CleanupItem } from "@/shared/api/types";
import { fileActions } from "@/shared/file-actions";
import { formatBytes, formatNumber, formatRelative, parentPath } from "@/shared/lib/format";
import { CLEANUP_META } from "../cleanupMeta";

const VISIBLE_ITEMS = 100;

interface CleanupGroupCardProps {
  group: CleanupGroup;
  isSelected: (item: CleanupItem) => boolean;
  onToggle: (item: CleanupItem) => void;
  onToggleAll: (items: CleanupItem[], value: boolean) => void;
}

/** Tarjeta plegable con un grupo de limpieza y sus elementos. */
export function CleanupGroupCard({ group, isSelected, onToggle, onToggleAll }: CleanupGroupCardProps) {
  const { t } = useTranslation("cleanup");
  const [open, setOpen] = useState(false);
  const meta = CLEANUP_META[group.kind];
  const Icon = meta.icon;
  const selectedCount = group.items.filter(isSelected).length;
  const allSelected = selectedCount === group.items.length;

  return (
    <Card padded={false} spotlight>
      <div className="flex items-center gap-4 p-4">
        <Checkbox
          checked={allSelected}
          indeterminate={!allSelected && selectedCount > 0}
          onChange={(value) => onToggleAll(group.items, value)}
          ariaLabel={t("common:fileTable.select", { name: meta.title })}
        />
        <div
          className="flex size-10 shrink-0 items-center justify-center rounded-md"
          style={{ color: meta.color, backgroundColor: `color-mix(in srgb, ${meta.color} 13%, transparent)` }}
        >
          <Icon size={19} />
        </div>
        <button type="button" onClick={() => setOpen((value) => !value)} className="min-w-0 flex-1 cursor-pointer text-left">
          <p className="font-semibold">{meta.title}</p>
          <p className="truncate text-xs text-muted">{meta.description}</p>
        </button>
        <div className="text-right">
          <p className="font-mono text-lg font-semibold tabular">{formatBytes(group.bytes)}</p>
          <p className="text-[11px] text-subtle tabular">{t("items", { count: group.count, formatted: formatNumber(group.count) })}</p>
        </div>
        <button
          type="button"
          aria-label={open ? t("group.hideItems") : t("group.showItems")}
          onClick={() => setOpen((value) => !value)}
          className="cursor-pointer rounded-sm p-1 text-subtle hover:bg-surface-3 hover:text-fg"
        >
          <ChevronDown size={18} className={cn("transition-transform", open && "rotate-180")} />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="max-h-[420px] overflow-y-auto border-t border-line p-1.5"
          >
            {group.items.slice(0, VISIBLE_ITEMS).map((item) => (
              <li
                key={item.path}
                onClick={() => onToggle(item)}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-2.5 py-2 text-[13px] transition-colors",
                  isSelected(item) ? "bg-danger/8" : "hover:bg-surface-2",
                )}
              >
                <Checkbox checked={isSelected(item)} onChange={() => onToggle(item)} ariaLabel={t("common:fileTable.select", { name: item.name })} />
                {item.isDir && <Folder size={14} className="shrink-0 text-cat-folder" />}
                <div className="min-w-0 flex-1">
                  <p className="truncate">{item.name}</p>
                  <p className="truncate text-[11px] text-subtle" title={item.path}>
                    {parentPath(item.path)}
                  </p>
                </div>
                {item.lastUsed > 0 && <span className="text-[11px] text-subtle">{formatRelative(item.lastUsed)}</span>}
                <span className="w-20 text-right font-mono text-xs tabular">{formatBytes(item.size)}</span>
                <button
                  type="button"
                  aria-label={t("common:dropZone.preview")}
                  onClick={(event) => {
                    event.stopPropagation();
                    fileActions.preview(item);
                  }}
                  className="flex size-7 cursor-pointer items-center justify-center rounded-full text-subtle hover:bg-surface-3 hover:text-fg"
                >
                  <Eye size={13} />
                </button>
              </li>
            ))}
            {group.count > VISIBLE_ITEMS && (
              <li className="px-3 py-2 text-xs text-subtle">
                {t("group.showingTop", { visible: VISIBLE_ITEMS, total: formatNumber(group.count) })}
              </li>
            )}
          </motion.ul>
        )}
      </AnimatePresence>
    </Card>
  );
}
