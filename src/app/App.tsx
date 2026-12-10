import { AnimatePresence, motion } from "motion/react";
import { useEffect, type ComponentType } from "react";
import { ClickSpark, Toaster, toast } from "@/design-system";
import { CommandPalette, usePaletteShortcut } from "@/features/command-palette/CommandPalette";
import { CleanupPage } from "@/features/cleanup/CleanupPage";
import { DashboardPage } from "@/features/dashboard/DashboardPage";
import { DuplicatesPage } from "@/features/duplicates/DuplicatesPage";
import { ExplorerPage } from "@/features/explorer/ExplorerPage";
import { HeavyFilesPage } from "@/features/heavy/HeavyFilesPage";
import { HomePage } from "@/features/home/HomePage";
import { MapPage } from "@/features/map/MapPage";
import { OrganizerPage } from "@/features/organizer/OrganizerPage";
import { ProgramsPage } from "@/features/programs/ProgramsPage";
import { SettingsPage } from "@/features/settings/SettingsPage";
import { SimilarPage } from "@/features/similar/SimilarPage";
import { UnusedFilesPage } from "@/features/unused/UnusedFilesPage";
import { i18n } from "@/i18n";
import { onAutoOrganized } from "@/shared/api/commands";
import { FileActionsLayer } from "@/shared/file-actions";
import { bindScanEvents, useScanStore } from "@/shared/store/scanStore";
import { useSettingsStore } from "@/shared/store/settingsStore";
import { Backdrop } from "./layout/Backdrop";
import { DropZone } from "./layout/DropZone";
import { Sidebar } from "./layout/Sidebar";
import { TitleBar } from "./layout/TitleBar";
import { useNavigation, type RouteId } from "./navigation";
import { useLaunchRequests } from "./useLaunchRequests";
import { useUpdateStore } from "@/features/updates/updateStore";

const PAGES: Record<RouteId, ComponentType> = {
  home: HomePage,
  dashboard: DashboardPage,
  map: MapPage,
  explorer: ExplorerPage,
  heavy: HeavyFilesPage,
  unused: UnusedFilesPage,
  duplicates: DuplicatesPage,
  similar: SimilarPage,
  cleanup: CleanupPage,
  organizer: OrganizerPage,
  programs: ProgramsPage,
  settings: SettingsPage,
};

export function App() {
  const route = useNavigation((state) => state.route);
  const Page = PAGES[route];

  useEffect(() => {
    void bindScanEvents();
    void useSettingsStore.getState().load();
  }, []);

  useAutoOrganizeFeedback();
  useScanFeedback();
  usePaletteShortcut();
  useLaunchRequests();
  useStartupUpdateCheck();

  return (
    <div className="relative flex h-full">
      <Backdrop />
      <div className="relative z-10 p-3 pr-0">
        <Sidebar />
      </div>
      <ClickSpark
        sparkColor={["#a78bfa", "#22d3ee"]}
        sparkCount={9}
        sparkRadius={22}
        className="relative z-10 flex min-w-0 flex-1 flex-col"
      >
        <TitleBar />
        <main className="relative min-h-0 flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={route}
              className="h-full"
              initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <Page />
            </motion.div>
          </AnimatePresence>
        </main>
      </ClickSpark>
      <FileActionsLayer />
      <DropZone />
      <CommandPalette />
      <Toaster closeLabel={i18n.t("titleBar.close")} />
    </div>
  );
}

/** Avisa cuando termina o falla un escaneo y lleva al Dashboard al terminar. */
function useScanFeedback() {
  useEffect(
    () =>
      useScanStore.subscribe((state, previous) => {
        if (state.error && state.error !== previous.error) {
          toast.error(i18n.t("app.scanFailed"), state.error);
        }
        if (previous.status === "scanning" && state.status === "done" && !state.error) {
          useNavigation.getState().navigate("dashboard");
        }
      }),
    [],
  );
}

/** Avisa cada vez que el orden automático mueve un archivo de Descargas. */
function useAutoOrganizeFeedback() {
  useEffect(() => {
    const unlisten = onAutoOrganized(({ name, destination }) => {
      toast.success(i18n.t("app.autoOrganized", { name }), i18n.t("app.autoOrganizedBody", { destination }));
      useScanStore.getState().markIndexChanged();
    });
    return () => void unlisten.then((dispose) => dispose());
  }, []);
}

const UPDATE_CHECK_DELAY_MS = 6000;

/** Revisa en silencio si hay versión nueva poco después de abrir la app y avisa con un botón. */
function useStartupUpdateCheck() {
  useEffect(() => {
    const timer = window.setTimeout(async () => {
      await useUpdateStore.getState().checkForUpdates(true);
      const { status, update } = useUpdateStore.getState();
      if (status === "available" && update) {
        toast.success(i18n.t("app.updateAvailable", { version: update.version }), i18n.t("app.updateAvailableBody"), {
          label: i18n.t("app.view"),
          onClick: () => useNavigation.getState().navigate("settings"),
        });
      }
    }, UPDATE_CHECK_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);
}
