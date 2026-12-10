import { ArrowRight } from "lucide-react";
import { memo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Badge, Button, Card, Checkbox, cn } from "@/design-system";
import type { Category } from "@/shared/api/types";
import { CategoryIcon } from "@/shared/components/CategoryIcon";
import { FOLDER_META } from "@/shared/lib/categories";
import { formatBytes, formatNumber } from "@/shared/lib/format";
import type { PreviewGroup, PreviewMove } from "../lib/preview";
import { CategorySelect } from "./CategorySelect";

/** Filas que se dibujan por grupo antes de pedir "Mostrar más". */
const ROWS_PER_STEP = 100;

interface MoveHandlers {
  onToggle: (from: string) => void;
  onToggleGroup: (froms: string[], included: boolean) => void;
  onChangeCategory: (from: string, category: Category) => void;
}

interface MoveListProps extends MoveHandlers {
  groups: PreviewGroup[];
}

/** Lista de todo lo que se va a mover, agrupada por carpeta destino. */
export function MoveList({ groups, ...handlers }: MoveListProps) {
  return (
    <div className="flex flex-col gap-4">
      {groups.map((group) => (
        <MoveGroup key={group.name} group={group} {...handlers} />
      ))}
    </div>
  );
}

interface MoveGroupProps extends MoveHandlers {
  group: PreviewGroup;
}

/** Un grupo destino. Dibuja las filas de a tandas para que carpetas enormes no se pongan lentas. */
function MoveGroup({ group, onToggle, onToggleGroup, onChangeCategory }: MoveGroupProps) {
  const { t } = useTranslation("organizer");
  const [visible, setVisible] = useState(ROWS_PER_STEP);
  const froms = group.moves.map((move) => move.from);
  const allIncluded = group.count === group.moves.length;
  const hidden = group.moves.length - visible;

  return (
    <Card padded={false}>
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        <Checkbox
          checked={allIncluded}
          indeterminate={!allIncluded && group.count > 0}
          onChange={(value) => onToggleGroup(froms, value)}
          ariaLabel={t("moveList.selectGroup", { name: group.name })}
        />
        <CategoryIcon category={group.category} size={26} />
        <span className="flex-1 text-sm font-semibold">{group.name}</span>
        <span className="text-xs text-muted tabular">
          {t("moveList.countOf", { count: formatNumber(group.count), total: formatNumber(group.moves.length) })} ·{" "}
          <span className="font-mono">{formatBytes(group.bytes)}</span>
        </span>
      </div>
      <ul className="flex flex-col p-1.5">
        {group.moves.slice(0, visible).map((move) => (
          <MoveRow key={move.from} move={move} onToggle={onToggle} onChangeCategory={onChangeCategory} />
        ))}
      </ul>
      {hidden > 0 && (
        <div className="border-t border-line p-2 text-center">
          <Button size="sm" variant="ghost" onClick={() => setVisible((value) => value + ROWS_PER_STEP)}>
            {t("moveList.showMore", { count: formatNumber(Math.min(hidden, ROWS_PER_STEP)), total: formatNumber(hidden) })}
          </Button>
        </div>
      )}
    </Card>
  );
}

interface MoveRowProps {
  move: PreviewMove;
  onToggle: (from: string) => void;
  onChangeCategory: (from: string, category: Category) => void;
}

const MoveRow = memo(function MoveRow({ move, onToggle, onChangeCategory }: MoveRowProps) {
  const { t } = useTranslation("organizer");
  return (
    <li
      onClick={() => onToggle(move.from)}
      className={cn(
        "flex cursor-default items-center gap-3 rounded-md px-2.5 py-2 transition-[background,opacity] [content-visibility:auto] hover:bg-surface-2",
        !move.included && "opacity-45",
      )}
    >
      <Checkbox checked={move.included} onChange={() => onToggle(move.from)} ariaLabel={t("moveList.moveItem", { name: move.name })} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px]" title={move.name}>
          {move.name}
        </p>
        {move.sourceFolder && <p className="truncate text-[11px] text-subtle">{t("moveList.inFolder", { folder: move.sourceFolder })}</p>}
      </div>
      {move.renamed && <Badge tone="warning">{t("moveList.willRename")}</Badge>}
      <span className="w-20 text-right font-mono text-xs text-muted tabular">
        {move.isDir ? t("common:preview.folderKind") : formatBytes(move.size)}
      </span>
      <ArrowRight size={13} className="shrink-0 text-subtle" />
      <div className="flex w-[190px] justify-end">
        {move.effectiveCategory ? (
          <CategorySelect value={move.effectiveCategory} onChange={(category) => onChangeCategory(move.from, category)} />
        ) : (
          <Badge>{FOLDER_META.label}</Badge>
        )}
      </div>
    </li>
  );
});
