import { create } from "zustand";
import { useNavigation } from "@/app/navigation";

interface OrganizerRequestState {
  /** Carpeta que otra parte de la app pidió ordenar */
  requestedFolder: string | null;
  clear: () => void;
}

export const useOrganizerRequest = create<OrganizerRequestState>((set) => ({
  requestedFolder: null,
  clear: () => set({ requestedFolder: null }),
}));

/** Abre Ordenar carpeta con la carpeta indicada ya elegida. */
export function openOrganizerWith(folder: string) {
  useOrganizerRequest.setState({ requestedFolder: folder });
  useNavigation.getState().navigate("organizer");
}
