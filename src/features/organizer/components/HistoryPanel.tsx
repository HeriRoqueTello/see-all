import { History, Undo2 } from "lucide-react";
import { useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { Badge, Button, Card } from "@/design-system";
import type { HistoryItem } from "@/shared/api/types";
import { baseName, formatNumber, formatRelative } from "@/shared/lib/format";

interface HistoryPanelProps {
  items: HistoryItem[];
  onUndo: (id: string) => Promise<void>;
}

const VISIBLE_ITEMS = 6;

/** Últimas operaciones de ordenar, con botón para deshacer cada una. */
export function HistoryPanel({ items, onUndo }: HistoryPanelProps) {
  const { t } = useTranslation("organizer");
  const [undoingId, setUndoingId] = useState<string | null>(null);
  if (items.length === 0) return null;

  const undo = async (id: string) => {
    setUndoingId(id);
    await onUndo(id);
    setUndoingId(null);
  };

  return (
    <Card>
      <div className="mb-3 flex items-center gap-2">
        <History size={15} className="text-subtle" />
        <h2 className="text-sm font-semibold">{t("history.title")}</h2>
      </div>
      <ul className="flex flex-col gap-1">
        {items.slice(0, VISIBLE_ITEMS).map((item) => (
          <li key={item.id} className="flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-surface-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px]">
                <Trans
                  t={t}
                  i18nKey="history.entry"
                  count={item.moved}
                  values={{ formatted: formatNumber(item.moved), folder: baseName(item.folder) }}
                  components={{ strong: <span className="font-medium" /> }}
                />
              </p>
              <p className="text-[11px] text-subtle">{formatRelative(item.createdAt)}</p>
            </div>
            {item.undone ? (
              <Badge>{t("history.undone")}</Badge>
            ) : (
              <Button size="sm" variant="ghost" icon={Undo2} loading={undoingId === item.id} onClick={() => undo(item.id)}>
                {t("history.undo")}
              </Button>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}
