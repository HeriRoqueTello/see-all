import { i18n } from "@/i18n";
import { api, duplicateEvents } from "@/shared/api/commands";
import type { DuplicateGroup, DuplicateProgress, DuplicateReport } from "@/shared/api/types";
import { createJobStore } from "@/shared/store/createJobStore";

/** Búsqueda de duplicados: sigue corriendo aunque el usuario cambie de sección. */
export const useDuplicatesStore = createJobStore<DuplicateProgress, DuplicateReport, [minSize: number]>({
  events: duplicateEvents,
  start: (minSize) => api.startDuplicates(minSize),
  cancel: api.cancelDuplicates,
  get startErrorTitle() {
    return i18n.t("duplicates:startError");
  },
});

/** Quita del reporte los archivos que ya no están (Papelera o movidos) y recalcula totales. */
export function removeDuplicateFiles(paths: string[]) {
  const { report, setReport } = useDuplicatesStore.getState();
  if (!report) return;

  const removed = new Set(paths);
  const groups = report.groups
    .map((group) => withoutFiles(group, removed))
    .filter((group) => group.files.length > 1);

  setReport({
    groups,
    durationMs: report.durationMs,
    totalWasted: groups.reduce((sum, group) => sum + group.wasted, 0),
    duplicateFiles: groups.reduce((sum, group) => sum + group.files.length - 1, 0),
  });
}

function withoutFiles(group: DuplicateGroup, removed: Set<string>): DuplicateGroup {
  const files = group.files.filter((file) => !removed.has(file.path));
  return { ...group, files, wasted: group.size * Math.max(files.length - 1, 0) };
}
