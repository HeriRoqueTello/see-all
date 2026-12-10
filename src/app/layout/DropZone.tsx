import { getCurrentWebview } from "@tauri-apps/api/webview";
import { AnimatePresence, motion } from "motion/react";
import { Eye, FolderInput, Radar, Upload, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, ElectricBorder, springSoft, useThemeMode } from "@/design-system";
import { api } from "@/shared/api/commands";
import { fileActions } from "@/shared/file-actions";
import { baseName } from "@/shared/lib/format";
import { handleFolderRequest } from "../useLaunchRequests";

interface Dropped {
  path: string;
  isFolder: boolean;
}

/** Arrastrar una carpeta o archivo sobre la ventana: muestra una zona de destino y luego qué hacer con él. */
export function DropZone() {
  const [hovering, setHovering] = useState(false);
  const [dropped, setDropped] = useState<Dropped | null>(null);
  const theme = useThemeMode();
  const { t } = useTranslation();

  useEffect(() => {
    const unlisten = getCurrentWebview().onDragDropEvent(async (event) => {
      const payload = event.payload;
      if (payload.type === "enter" || payload.type === "over") setHovering(true);
      else if (payload.type === "leave") setHovering(false);
      else if (payload.type === "drop") {
        setHovering(false);
        const path = payload.paths[0];
        if (!path) return;
        const info = await api.getPreview(path).catch(() => null);
        setDropped({ path, isFolder: info?.kind === "folder" });
      }
    });
    return () => void unlisten.then((dispose) => dispose());
  }, []);

  const choose = (action: "scan" | "organize" | "preview") => {
    if (!dropped) return;
    if (action === "preview") {
      fileActions.preview({ path: dropped.path, name: baseName(dropped.path), size: 0 });
    } else {
      handleFolderRequest({ action, path: dropped.path });
    }
    setDropped(null);
  };

  return (
    <AnimatePresence>
      {(hovering || dropped) && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-10 backdrop-blur-md"
        >
          <motion.div initial={{ scale: 0.94, y: 10 }} animate={{ scale: 1, y: 0 }} transition={springSoft} className="w-full max-w-2xl">
            <ElectricBorder color="#a78bfa" glowColor="#22d3ee" borderRadius={28} theme={theme} active>
              <div className="glass-panel relative flex h-[380px] w-full flex-col items-center justify-center gap-5 rounded-xl p-10 text-center">
                {dropped ? (
                  <>
                    <button
                      type="button"
                      aria-label={t("common.cancel")}
                      onClick={() => setDropped(null)}
                      className="absolute top-4 right-4 cursor-pointer rounded-full p-1.5 text-subtle hover:bg-surface-3 hover:text-fg"
                    >
                      <X size={16} />
                    </button>
                    <p className="text-xl font-semibold">{t("dropZone.question", { name: baseName(dropped.path) })}</p>
                    <p className="max-w-md truncate font-mono text-xs text-subtle">{dropped.path}</p>
                    <div className="flex gap-2">
                      {dropped.isFolder ? (
                        <>
                          <Button variant="primary" icon={Radar} onClick={() => choose("scan")}>
                            {t("dropZone.scan")}
                          </Button>
                          <Button icon={FolderInput} onClick={() => choose("organize")}>
                            {t("dropZone.organize")}
                          </Button>
                        </>
                      ) : (
                        <Button variant="primary" icon={Eye} onClick={() => choose("preview")}>
                          {t("dropZone.preview")}
                        </Button>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <motion.div
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                      className="flex size-20 items-center justify-center rounded-[35%] bg-[linear-gradient(145deg,var(--color-accent),#0e7490)] text-white shadow-glow"
                    >
                      <Upload size={34} />
                    </motion.div>
                    <p className="text-xl font-semibold">{t("dropZone.dropHere")}</p>
                    <p className="text-sm text-muted">{t("dropZone.hint")}</p>
                  </>
                )}
              </div>
            </ElectricBorder>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
