import {
  Clock4,
  Copy,
  FolderInput,
  FolderSearch,
  LayoutDashboard,
  Map,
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
  | "cleanup"
  | "organizer"
  | "settings";

export interface NavItem {
  id: RouteId;
  label: string;
  icon: LucideIcon;
  /** Si necesita un escaneo previo para mostrar datos */
  requiresScan: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Escanear", icon: Radar, requiresScan: false },
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, requiresScan: true },
  { id: "map", label: "Mapa del disco", icon: Map, requiresScan: true },
  { id: "explorer", label: "Explorar", icon: FolderSearch, requiresScan: true },
  { id: "heavy", label: "Pesados", icon: Weight, requiresScan: true },
  { id: "unused", label: "Sin usar", icon: Clock4, requiresScan: true },
  { id: "duplicates", label: "Duplicados", icon: Copy, requiresScan: true },
  { id: "cleanup", label: "Limpieza", icon: Sparkles, requiresScan: true },
  { id: "organizer", label: "Ordenar carpeta", icon: FolderInput, requiresScan: false },
];

/** Va aparte, al pie del menú. */
export const SETTINGS_ITEM: NavItem = { id: "settings", label: "Ajustes", icon: Settings, requiresScan: false };

interface NavigationState {
  route: RouteId;
  navigate: (route: RouteId) => void;
}

export const useNavigation = create<NavigationState>((set) => ({
  route: "home",
  navigate: (route) => set({ route }),
}));
