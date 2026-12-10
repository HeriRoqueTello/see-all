import {
  Clock4,
  Copy,
  FolderInput,
  FolderSearch,
  Images,
  LayoutDashboard,
  Map,
  Package,
  Radar,
  Settings,
  Sparkles,
  Weight,
  type LucideIcon,
} from "lucide-react";
import { create } from "zustand";

export type RouteId =
  | "home"
  | "dashboard"
  | "map"
  | "explorer"
  | "heavy"
  | "unused"
  | "duplicates"
  | "similar"
  | "cleanup"
  | "organizer"
  | "programs"
  | "settings";

export type NavSection = "start" | "analyze" | "act";

export interface NavItem {
  id: RouteId;
  label: string;
  icon: LucideIcon;
  section: NavSection;
  /** Si necesita un escaneo previo para mostrar datos */
  requiresScan: boolean;
}

/** Título de cada grupo del menú (el primero no lleva título). */
export const NAV_SECTION_LABELS: Record<NavSection, string | null> = {
  start: null,
  analyze: "Analizar",
  act: "Ordenar y limpiar",
};

export const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Escanear", icon: Radar, section: "start", requiresScan: false },
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, section: "start", requiresScan: true },
  { id: "map", label: "Mapa del disco", icon: Map, section: "analyze", requiresScan: true },
  { id: "explorer", label: "Explorar", icon: FolderSearch, section: "analyze", requiresScan: true },
  { id: "heavy", label: "Pesados", icon: Weight, section: "analyze", requiresScan: true },
  { id: "unused", label: "Sin usar", icon: Clock4, section: "analyze", requiresScan: true },
  { id: "duplicates", label: "Duplicados", icon: Copy, section: "analyze", requiresScan: true },
  { id: "similar", label: "Fotos parecidas", icon: Images, section: "analyze", requiresScan: true },
  { id: "organizer", label: "Ordenar carpeta", icon: FolderInput, section: "act", requiresScan: false },
  { id: "cleanup", label: "Limpieza", icon: Sparkles, section: "act", requiresScan: true },
  { id: "programs", label: "Programas", icon: Package, section: "act", requiresScan: false },
];

/** Va aparte, al pie del menú. */
export const SETTINGS_ITEM: NavItem = {
  id: "settings",
  label: "Ajustes",
  icon: Settings,
  section: "start",
  requiresScan: false,
};

interface NavigationState {
  route: RouteId;
  navigate: (route: RouteId) => void;
}

export const useNavigation = create<NavigationState>((set) => ({
  route: "home",
  navigate: (route) => set({ route }),
}));
