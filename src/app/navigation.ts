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
import { i18n } from "@/i18n";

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

/** Título de cada grupo del menú en el idioma actual (el primero no lleva título). */
export function navSectionLabel(section: NavSection): string | null {
  return section === "start" ? null : i18n.t(`common:navSections.${section}`);
}

/** Elemento del menú cuyo nombre se lee en el idioma actual. */
function navItem(id: RouteId, icon: LucideIcon, section: NavSection, requiresScan: boolean): NavItem {
  return {
    id,
    get label() {
      return i18n.t(`common:nav.${id}`);
    },
    icon,
    section,
    requiresScan,
  };
}

export const NAV_ITEMS: NavItem[] = [
  navItem("home", Radar, "start", false),
  navItem("dashboard", LayoutDashboard, "start", true),
  navItem("map", Map, "analyze", true),
  navItem("explorer", FolderSearch, "analyze", true),
  navItem("heavy", Weight, "analyze", true),
  navItem("unused", Clock4, "analyze", true),
  navItem("duplicates", Copy, "analyze", true),
  navItem("similar", Images, "analyze", true),
  navItem("organizer", FolderInput, "act", false),
  navItem("cleanup", Sparkles, "act", true),
  navItem("programs", Package, "act", false),
];

/** Va aparte, al pie del menú. */
export const SETTINGS_ITEM: NavItem = navItem("settings", Settings, "start", false);

interface NavigationState {
  route: RouteId;
  navigate: (route: RouteId) => void;
}

export const useNavigation = create<NavigationState>((set) => ({
  route: "home",
  navigate: (route) => set({ route }),
}));
