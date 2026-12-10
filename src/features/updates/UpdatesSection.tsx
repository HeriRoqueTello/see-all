import { getVersion } from "@tauri-apps/api/app";
import { CheckCircle2, Download, RefreshCw, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, HeroButton, ProgressBar } from "@/design-system";
import { formatBytes } from "@/shared/lib/format";
import { useUpdateStore } from "./updateStore";

/** Versión actual, botón para buscar actualizaciones y descarga con progreso. */
export function UpdatesSection() {
  const { t } = useTranslation("updates");
  const { status, update, downloaded, total, error, checkForUpdates, installUpdate } = useUpdateStore();
  const [version, setVersion] = useState("");

  useEffect(() => {
    void getVersion().then(setVersion);
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <p className="flex-1 text-sm text-muted">
          {t("installed")} <span className="font-mono font-semibold text-fg">{version}</span>
        </p>
        <Button size="sm" icon={RefreshCw} loading={status === "checking"} onClick={() => void checkForUpdates()}>
          {t("check")}
        </Button>
      </div>

      {status === "upToDate" && (
        <p className="flex items-center gap-2 text-sm text-success">
          <CheckCircle2 size={15} /> {t("upToDate")}
        </p>
      )}

      {status === "error" && <p className="text-sm text-danger">{t("checkError", { error })}</p>}

      {(status === "available" || status === "downloading") && update && (
        <div className="rounded-2xl border border-accent/30 bg-accent/8 p-4">
          <p className="flex items-center gap-2 font-semibold">
            <Sparkles size={16} className="text-accent-soft" /> {t("available", { version: update.version })}
          </p>
          {update.body && <p className="mt-2 text-sm whitespace-pre-line text-muted">{update.body}</p>}

          {status === "downloading" ? (
            <div className="mt-4">
              <ProgressBar value={total > 0 ? downloaded / total : 0} className="h-2" />
              <p className="mt-1.5 font-mono text-xs text-subtle">
                {total > 0
                  ? t("progressOf", { done: formatBytes(downloaded), total: formatBytes(total) })
                  : t("progress", { done: formatBytes(downloaded) })}
              </p>
            </div>
          ) : (
            <div className="mt-4">
              <HeroButton icon={Download} onClick={() => void installUpdate()}>
                {t("install")}
              </HeroButton>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
