import { Radar } from "lucide-react";
import type { ReactNode } from "react";
import { useNavigation } from "@/app/navigation";
import { Button, EmptyState } from "@/design-system";
import { useScanStore } from "../store/scanStore";
import { StaleIndexBanner } from "./StaleIndexBanner";

/** Muestra su contenido solo si ya hay un escaneo; si no, invita a escanear. */
export function RequireScan({ children }: { children: ReactNode }) {
  const hasSummary = useScanStore((state) => state.summary !== null);
  const navigate = useNavigation((state) => state.navigate);

  if (hasSummary) {
    return (
      <>
        <StaleIndexBanner />
        {children}
      </>
    );
  }

  return (
    <EmptyState
      icon={Radar}
      title="Primero escanea un disco o carpeta"
      description="Necesito leer tus archivos para mostrarte esta sección."
      action={
        <Button variant="primary" icon={Radar} onClick={() => navigate("home")}>
          Ir a escanear
        </Button>
      }
    />
  );
}
