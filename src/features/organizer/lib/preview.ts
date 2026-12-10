import type { Category, OrganizeSelection, PlannedMove } from "@/shared/api/types";
import { CATEGORY_META } from "@/shared/lib/categories";

/** Movimiento con la categoría y la carpeta destino finales según lo que eligió el usuario. */
export interface PreviewMove extends PlannedMove {
  effectiveCategory: Category | null;
  /** Carpeta destino: la de la regla o tipo que calculó el motor, o la del tipo elegido a mano */
  effectiveGroup: string;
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
  return moves.map((move) => {
    const override = move.isDir ? undefined : overrides.get(move.from);
    return {
      ...move,
      effectiveCategory: move.isDir ? null : (override ?? move.category),
      effectiveGroup: override ? CATEGORY_META[override].label : move.group,
      included: !excluded.has(move.from),
    };
  });
}

/** Agrupa por carpeta destino. Los totales solo cuentan lo que está marcado. */
export function groupMoves(moves: PreviewMove[]): PreviewGroup[] {
  const groups = new Map<string, PreviewGroup>();

  for (const move of moves) {
    const name = move.effectiveGroup;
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

/** Lo que se envía al motor al aplicar. La categoría solo va si el usuario la cambió a mano,
 *  así el motor sigue aplicando las reglas al resto. */
export function toSelection(moves: PreviewMove[], overrides: Map<string, Category>): OrganizeSelection[] {
  return moves
    .filter((move) => move.included)
    .map((move) => ({ from: move.from, category: overrides.get(move.from) ?? null }));
}
