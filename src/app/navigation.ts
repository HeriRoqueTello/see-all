import {
  Clock4,
  Copy,
  FolderInput,
  FolderSearch,
  LayoutDashboard,
  Map,
  Radar,
  Sparkles,
  Weight,
  type LucideIcon,
} from "lucide-react";
import { create } from "zustand";

export type RouteId = "home" | "dashboard" | "explorer" | "heavy" | "unused" | "duplicates" | "cleanup" | "organizer";

export interface NavItem {
  id: RouteId;
  label: string;
  icon: LucideIcon;
  /** Si necesita un escaneo previo para mostrar datos */
  requiresScan: boolean;
}

export interface UpcomingItem {
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Escanear", icon: Radar, requiresScan: false },
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, requiresScan: true },
  { id: "explorer", label: "Explorar", icon: FolderSearch, requiresScan: true },
  { id: "heavy", label: "Pesados", icon: Weight, requiresScan: true },
  { id: "unused", label: "Sin usar", icon: Clock4, requiresScan: true },
  { id: "duplicates", label: "Duplicados", icon: Copy, requiresScan: true },
  { id: "cleanup", label: "Limpieza", icon: Sparkles, requiresScan: true },
  { id: "organizer", label: "Ordenar carpeta", icon: FolderInput, requiresScan: false },
];

/** Secciones planificadas que aún no están disponibles. */
export const UPCOMING_ITEMS: UpcomingItem[] = [
  { label: "Mapa del disco", icon: Map },
];

interface NavigationState {
  route: RouteId;
  navigate: (route: RouteId) => void;
}

export const useNavigation = create<NavigationState>((set) => ({
  route: "home",
  navigate: (route) => set({ route }),
}));
