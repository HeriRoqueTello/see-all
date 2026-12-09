import type { Category, OrganizeSelection, PlannedMove } from "@/shared/api/types";
import { CATEGORY_META, FOLDER_META } from "@/shared/lib/categories";

/** Movimiento con la categoría final que eligió el usuario. */
export interface PreviewMove extends PlannedMove {
  effectiveCategory: Category | null;
  included: boolean;
}

export interface PreviewGroup {
  name: string;
  category: Category | null;
  moves: PreviewMove[];
  count: number;
  bytes: number;
}

/** Aplica las categorías cambiadas y los elementos desmarcados sobre el plan del motor. */
export function buildPreviewMoves(
  moves: PlannedMove[],
  overrides: Map<string, Category>,
  excluded: Set<string>,
): PreviewMove[] {
  return moves.map((move) => ({
    ...move,
    effectiveCategory: move.isDir ? null : (overrides.get(move.from) ?? move.category),
    included: !excluded.has(move.from),
  }));
}

/** Agrupa por carpeta destino. Los totales solo cuentan lo que está marcado. */
export function groupMoves(moves: PreviewMove[]): PreviewGroup[] {
  const groups = new Map<string, PreviewGroup>();

  for (const move of moves) {
    const name = groupName(move.effectiveCategory);
    let group = groups.get(name);
    if (!group) {
      group = { name, category: move.effectiveCategory, moves: [], count: 0, bytes: 0 };
      groups.set(name, group);
    }
    group.moves.push(move);
    if (move.included) {
      group.count += 1;
      group.bytes += move.size;
    }
  }

  return Array.from(groups.values()).sort((a, b) => b.moves.length - a.moves.length);
}

/** Lo que se envía al motor al aplicar. */
export function toSelection(moves: PreviewMove[]): OrganizeSelection[] {
  return moves
    .filter((move) => move.included)
    .map((move) => ({ from: move.from, category: move.effectiveCategory }));
}

function groupName(category: Category | null): string {
  return category ? CATEGORY_META[category].label : FOLDER_META.label;
}
