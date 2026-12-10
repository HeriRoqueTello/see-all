import { create } from "zustand";
import type { Category } from "../api/types";

/** Lo mínimo que necesitan las acciones: sirve para archivos y carpetas. */
export interface FileTarget {
  path: string;
  name: string;
  size: number;
  category?: Category | null;
  /** Vive en el celular vinculado o en la nube */
  online?: boolean;
}

interface FileActionsState {
  preview: FileTarget | null;
  renameTarget: FileTarget | null;
  trashTargets: FileTarget[];
  onTrashed: ((paths: string[]) => void) | null;

  openPreview: (target: FileTarget) => void;
  closePreview: () => void;
  requestRename: (target: FileTarget) => void;
  closeRename: () => void;
  requestTrash: (targets: FileTarget[], onTrashed?: (paths: string[]) => void) => void;
  closeTrash: () => void;
}

/** Acciones sobre archivos disponibles desde cualquier pantalla: vista previa, renombrar y Papelera. */
export const useFileActions = create<FileActionsState>((set) => ({
  preview: null,
  renameTarget: null,
  trashTargets: [],
  onTrashed: null,

  openPreview: (preview) => set({ preview }),
  closePreview: () => set({ preview: null }),
  requestRename: (renameTarget) => set({ renameTarget }),
  closeRename: () => set({ renameTarget: null }),
  requestTrash: (trashTargets, onTrashed) => set({ trashTargets, onTrashed: onTrashed ?? null }),
  closeTrash: () => set({ trashTargets: [], onTrashed: null }),
}));

/** Atajos para usar fuera de componentes. */
export const fileActions = {
  preview: (target: FileTarget) => useFileActions.getState().openPreview(target),
  rename: (target: FileTarget) => useFileActions.getState().requestRename(target),
  trash: (targets: FileTarget[], onTrashed?: (paths: string[]) => void) =>
    useFileActions.getState().requestTrash(targets, onTrashed),
};
