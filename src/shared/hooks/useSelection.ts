import { useCallback, useMemo, useState } from "react";

/** Selección múltiple genérica indexada por una clave única. */
export function useSelection<T>(getKey: (item: T) => string) {
  const [selected, setSelected] = useState<Map<string, T>>(() => new Map());

  const toggle = useCallback(
    (item: T) =>
      setSelected((previous) => {
        const next = new Map(previous);
        const key = getKey(item);
        if (next.has(key)) next.delete(key);
        else next.set(key, item);
        return next;
      }),
    [getKey],
  );

  const setMany = useCallback(
    (items: T[], value: boolean) =>
      setSelected((previous) => {
        const next = new Map(previous);
        for (const item of items) {
          if (value) next.set(getKey(item), item);
          else next.delete(getKey(item));
        }
        return next;
      }),
    [getKey],
  );

  const clear = useCallback(() => setSelected(new Map()), []);

  const isSelected = useCallback((item: T) => selected.has(getKey(item)), [selected, getKey]);

  const items = useMemo(() => Array.from(selected.values()), [selected]);

  return { items, count: selected.size, toggle, setMany, clear, isSelected };
}
