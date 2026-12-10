import { useEffect } from "react";
import { openOrganizerWith } from "@/features/organizer/organizerStore";
import { api, onLaunchRequest } from "@/shared/api/commands";
import type { LaunchRequest } from "@/shared/api/types";
import { useScanStore } from "@/shared/store/scanStore";
import { useNavigation } from "./navigation";

/** Escanear u ordenar una carpeta: lo que piden el clic derecho del Explorador y el arrastrar y soltar. */
export function handleFolderRequest(request: LaunchRequest) {
  if (request.action === "scan") {
    void useScanStore.getState().startScan(request.path);
    useNavigation.getState().navigate("home");
  } else {
    openOrganizerWith(request.path);
  }
}

/** Atiende el pedido con el que se abrió la app y los que llegan mientras está abierta. */
export function useLaunchRequests() {
  useEffect(() => {
    void api.takeLaunchRequest().then((request) => request && handleFolderRequest(request));
    const unlisten = onLaunchRequest(handleFolderRequest);
    return () => void unlisten.then((dispose) => dispose());
  }, []);
}
