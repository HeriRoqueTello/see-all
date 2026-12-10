import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "@/design-system";
import { i18n } from "@/i18n";
import { api, errorMessage } from "@/shared/api/commands";
import type { Category, HistoryItem, OrganizeOptions, OrganizePlan } from "@/shared/api/types";
import { useKnownFolders } from "@/shared/hooks/useKnownFolders";
import { formatNumber } from "@/shared/lib/format";
import { useScanStore } from "@/shared/store/scanStore";
import { useSettingsStore } from "@/shared/store/settingsStore";
import { buildPreviewMoves, groupMoves, toSelection } from "../lib/preview";
import { useOrganizerRequest } from "../organizerStore";

/** Estado y acciones de la pantalla Ordenar carpeta. */
export function useOrganizer() {
  const knownFolders = useKnownFolders();
  const byDateDefault = useSettingsStore((state) => state.settings.organizeByDate);
  const [folder, setFolder] = useState<string | null>(null);
  const [options, setOptions] = useState<OrganizeOptions>({
    byDate: byDateDefault,
    includeFolders: false,
    recursive: false,
  });
  const [plan, setPlan] = useState<OrganizePlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [overrides, setOverrides] = useState<Map<string, Category>>(() => new Map());
  const [excluded, setExcluded] = useState<Set<string>>(() => new Set());
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Una carpeta pedida desde otra parte (clic derecho, arrastrar) tiene prioridad
  const requestedFolder = useOrganizerRequest((state) => state.requestedFolder);
  useEffect(() => {
    if (!requestedFolder) return;
    setFolder(requestedFolder);
    useOrganizerRequest.getState().clear();
  }, [requestedFolder]);

  // Descargas es la carpeta sugerida por defecto
  useEffect(() => {
    if (folder) return;
    const downloads = knownFolders.find((known) => known.id === "downloads");
    if (downloads) setFolder(downloads.path);
  }, [knownFolders, folder]);

  const loadHistory = useCallback(() => void api.organizeHistory().then(setHistory), []);
  useEffect(loadHistory, [loadHistory]);

  const loadPreview = useCallback(async () => {
    if (!folder) return;
    setLoading(true);
    try {
      setPlan(await api.organizePreview({ folder, options }));
      setOverrides(new Map());
      setExcluded(new Set());
    } catch (error) {
      setPlan(null);
      toast.error(i18n.t("organizer:toasts.readError"), errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [folder, options]);

  useEffect(() => {
    void loadPreview();
  }, [loadPreview]);

  const moves = useMemo(
    () => buildPreviewMoves(plan?.moves ?? [], overrides, excluded),
    [plan, overrides, excluded],
  );
  const groups = useMemo(() => groupMoves(moves), [moves]);
  const includedCount = moves.filter((move) => move.included).length;

  const toggleMove = useCallback((from: string) => {
    setExcluded((previous) => {
      const next = new Set(previous);
      if (next.has(from)) next.delete(from);
      else next.add(from);
      return next;
    });
  }, []);

  const setGroupIncluded = useCallback((froms: string[], included: boolean) => {
    setExcluded((previous) => {
      const next = new Set(previous);
      for (const from of froms) {
        if (included) next.delete(from);
        else next.add(from);
      }
      return next;
    });
  }, []);

  const changeCategory = useCallback((from: string, category: Category) => {
    setOverrides((previous) => new Map(previous).set(from, category));
  }, []);

  const undo = useCallback(
    async (id: string) => {
      try {
        const result = await api.organizeUndo(id);
        toast.success(i18n.t("organizer:toasts.restored", { count: result.restored, formatted: formatNumber(result.restored) }));
        if (result.failed.length > 0) {
          toast.error(i18n.t("organizer:toasts.restoreFailed", { count: result.failed.length }), result.failed[0].error);
        }
      } catch (error) {
        toast.error(i18n.t("organizer:toasts.undoError"), errorMessage(error));
      }
      useScanStore.getState().markIndexChanged();
      loadHistory();
      await loadPreview();
    },
    [loadHistory, loadPreview],
  );

  const apply = useCallback(async () => {
    if (!folder || includedCount === 0) return;
    setApplying(true);
    try {
      const result = await api.organizeApply({ folder, options, selection: toSelection(moves, overrides) });
      toast.success(i18n.t("organizer:toasts.organized", { count: result.moved, formatted: formatNumber(result.moved) }), i18n.t("organizer:toasts.organizedBody"), {
        label: i18n.t("organizer:history.undo"),
        onClick: () => void undo(result.journalId),
      });
      if (result.failed.length > 0) {
        toast.error(i18n.t("common:operations.moveFailed", { count: result.failed.length }), result.failed[0].error);
      }
    } catch (error) {
      toast.error(i18n.t("organizer:toasts.organizeError"), errorMessage(error));
    } finally {
      setApplying(false);
    }
    useScanStore.getState().markIndexChanged();
    loadHistory();
    await loadPreview();
  }, [folder, options, moves, includedCount, undo, loadHistory, loadPreview]);

  return {
    knownFolders,
    folder,
    setFolder,
    options,
    setOptions,
    plan,
    moves,
    groups,
    includedCount,
    loading,
    applying,
    history,
    toggleMove,
    setGroupIncluded,
    changeCategory,
    apply,
    undo,
  };
}
