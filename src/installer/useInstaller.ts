import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { useCallback, useEffect, useState } from "react";

type Phase = "welcome" | "installing" | "done" | "error";

interface InstallerInfo {
  version: string;
  defaultDir: string;
  alreadyInstalled: boolean;
}

interface InstallProgress {
  percent: number;
  step: string;
}

/** Estado del instalador y comunicación con su motor en Rust. */
export function useInstaller() {
  const [info, setInfo] = useState<InstallerInfo | null>(null);
  const [dir, setDir] = useState("");
  const [phase, setPhase] = useState<Phase>("welcome");
  const [progress, setProgress] = useState<InstallProgress>({ percent: 0, step: "" });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void invoke<InstallerInfo>("installer_info").then((data) => {
      setInfo(data);
      setDir(data.defaultDir);
    });

    const subscriptions = [
      listen<InstallProgress>("install://progress", (event) => setProgress(event.payload)),
      listen<string>("install://done", () => setPhase("done")),
      listen<string>("install://error", (event) => {
        setError(event.payload);
        setPhase("error");
      }),
    ];
    return () => subscriptions.forEach((subscription) => void subscription.then((dispose) => dispose()));
  }, []);

  const install = useCallback(() => {
    setError(null);
    setProgress({ percent: 0, step: "Preparando archivos" });
    setPhase("installing");
    void invoke("start_install", { dir });
  }, [dir]);

  const launch = useCallback(() => invoke("launch_app", { dir }), [dir]);

  return { info, dir, setDir, phase, progress, error, install, launch };
}
