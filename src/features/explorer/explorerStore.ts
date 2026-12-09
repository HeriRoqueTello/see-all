import { create } from "zustand";
import { useNavigation } from "@/app/navigation";
import type { Category } from "@/shared/api/types";

interface ExplorerFilters {
  search: string;
  categories: Category[];
  includeHidden: boolean;
  setSearch: (search: string) => void;
  toggleCategory: (category: Category) => void;
  setCategories: (categories: Category[]) => void;
  setIncludeHidden: (value: boolean) => void;
}

/** Filtros de Explorar. Viven en un store para que otras pantallas puedan abrirlo ya filtrado. */
export const useExplorerFilters = create<ExplorerFilters>((set, get) => ({
  search: "",
  categories: [],
  includeHidden: false,
  setSearch: (search) => set({ search }),
  toggleCategory: (category) => {
    const current = get().categories;
    set({
      categories: current.includes(category) ? current.filter((c) => c !== category) : [...current, category],
    });
  },
  setCategories: (categories) => set({ categories }),
  setIncludeHidden: (includeHidden) => set({ includeHidden }),
}));

/** Abre Explorar mostrando solo una categoría. */
export function openExplorerWithCategory(category: Category) {
  useExplorerFilters.setState({ search: "", categories: [category] });
  useNavigation.getState().navigate("explorer");
}
