import { ArrowRight } from "lucide-react";
import { memo } from "react";
import { Badge, Card, Checkbox, cn } from "@/design-system";
import type { Category } from "@/shared/api/types";
import { CategoryIcon } from "@/shared/components/CategoryIcon";
import { formatBytes, formatNumber } from "@/shared/lib/format";
import type { PreviewGroup, PreviewMove } from "../lib/preview";
import { CategorySelect } from "./CategorySelect";

interface MoveListProps {
  groups: PreviewGroup[];
  onToggle: (from: string) => void;
  onToggleGroup: (froms: string[], included: boolean) => void;
  onChangeCategory: (from: string, category: Category) => void;
}

/** Lista de todo lo que se va a mover, agrupada por carpeta destino. */
export function MoveList({ groups, onToggle, onToggleGroup, onChangeCategory }: MoveListProps) {
  return (
    <div className="flex flex-col gap-4">
      {groups.map((group) => {
        const froms = group.moves.map((move) => move.from);
        const allIncluded = group.count === group.moves.length;
        return (
          <Card key={group.name} padded={false}>
            <div className="flex items-center gap-3 border-b border-line px-4 py-3">
              <Checkbox
                checked={allIncluded}
                indeterminate={!allIncluded && group.count > 0}
                onChange={(value) => onToggleGroup(froms, value)}
                ariaLabel={`Marcar todo ${group.name}`}
              />
              <CategoryIcon category={group.category} size={26} />
              <span className="flex-1 text-sm font-semibold">{group.name}</span>
              <span className="text-xs text-muted tabular">
                {formatNumber(group.count)} de {formatNumber(group.moves.length)} ·{" "}
                <span className="font-mono">{formatBytes(group.bytes)}</span>
              </span>
            </div>
            <ul className="flex flex-col p-1.5">
              {group.moves.map((move) => (
                <MoveRow key={move.from} move={move} onToggle={onToggle} onChangeCategory={onChangeCategory} />
              ))}
            </ul>
          </Card>
        );
      })}
    </div>
  );
}

interface MoveRowProps {
  move: PreviewMove;
  onToggle: (from: string) => void;
  onChangeCategory: (from: string, category: Category) => void;
}

const MoveRow = memo(function MoveRow({ move, onToggle, onChangeCategory }: MoveRowProps) {
  return (
    <li
      onClick={() => onToggle(move.from)}
      className={cn(
        "flex cursor-default items-center gap-3 rounded-md px-2.5 py-2 transition-[background,opacity] [content-visibility:auto] hover:bg-surface-2",
        !move.included && "opacity-45",
      )}
    >
      <Checkbox checked={move.included} onChange={() => onToggle(move.from)} ariaLabel={`Mover ${move.name}`} />
      <span className="min-w-0 flex-1 truncate text-[13px]" title={move.name}>
        {move.name}
      </span>
      {move.renamed && <Badge tone="warning">Se renombrará</Badge>}
      <span className="w-20 text-right font-mono text-xs text-muted tabular">
        {move.isDir ? "Carpeta" : formatBytes(move.size)}
      </span>
      <ArrowRight size={13} className="shrink-0 text-subtle" />
      <div className="flex w-[190px] justify-end">
        {move.effectiveCategory ? (
          <CategorySelect value={move.effectiveCategory} onChange={(category) => onChangeCategory(move.from, category)} />
        ) : (
          <Badge>Carpetas</Badge>
        )}
      </div>
    </li>
  );
});
