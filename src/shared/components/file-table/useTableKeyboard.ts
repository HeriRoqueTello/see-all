import { useCallback, type KeyboardEvent } from "react";
import { api } from "../../api/commands";
import type { FileEntry } from "../../api/types";
import { fileActions } from "../../file-actions/fileActionsStore";

interface TableKeyboardOptions {
  items: FileEntry[];
  focused: number;
  setFocused: (index: number) => void;
  scrollTo: (index: number) => void;
  selected: FileEntry[];
  selectAll: () => void;
  clearSelection: () => void;
}

/** Atajos de teclado de la tabla de archivos. */
export function useTableKeyboard({
  items,
  focused,
  setFocused,
  scrollTo,
  selected,
  selectAll,
  clearSelection,
}: TableKeyboardOptions) {
  return useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      const current = items[focused];
      const moveFocus = (index: number) => {
        const next = Math.max(0, Math.min(items.length - 1, index));
        setFocused(next);
        scrollTo(next);
      };

      switch (event.key) {
        case "ArrowDown":
          moveFocus(focused + 1);
          break;
        case "ArrowUp":
          moveFocus(focused - 1);
          break;
        case " ":
          if (current) fileActions.preview(current);
          break;
        case "Enter":
          if (current) void api.openPath(current.path);
          break;
        case "F2":
          if (current) fileActions.rename(current);
          break;
        case "Delete": {
          const targets = selected.length > 0 ? selected : current ? [current] : [];
          if (targets.length > 0) fileActions.trash(targets, clearSelection);
          break;
        }
        case "Escape":
          clearSelection();
          break;
        case "a":
          if (!event.ctrlKey) return;
          selectAll();
          break;
        default:
          return;
      }
      event.preventDefault();
    },
    [items, focused, setFocused, scrollTo, selected, selectAll, clearSelection],
  );
}
