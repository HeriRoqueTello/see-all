import { i18n } from "@/i18n";
import { api, similarEvents } from "@/shared/api/commands";
import type { SimilarProgress, SimilarReport } from "@/shared/api/types";
import { createJobStore } from "@/shared/store/createJobStore";

/** Búsqueda de fotos parecidas: sigue corriendo aunque el usuario cambie de sección. */
export const useSimilarStore = createJobStore<SimilarProgress, SimilarReport>({
  events: similarEvents,
  start: api.startSimilar,
  cancel: api.cancelSimilar,
  get startErrorTitle() {
    return i18n.t("similar:startError");
  },
});

/** Quita del reporte las fotos que ya no están y descarta los grupos que quedan con una sola. */
export function removeSimilarFiles(paths: string[]) {
  const { report, setReport } = useSimilarStore.getState();
  if (!report) return;

  const removed = new Set(paths);
  const groups = report.groups
    .map((group) => {
      const images = group.images.filter((image) => !removed.has(image.file.path));
      return { ...group, images, reclaimable: images.slice(1).reduce((sum, image) => sum + image.file.size, 0) };
    })
    .filter((group) => group.images.length > 1);

  setReport({ ...report, groups, reclaimable: groups.reduce((sum, group) => sum + group.reclaimable, 0) });
}
