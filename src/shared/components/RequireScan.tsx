import { Radar } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useNavigation } from "@/app/navigation";
import { Button, EmptyState } from "@/design-system";
import { useScanStore } from "../store/scanStore";
import { StaleIndexBanner } from "./StaleIndexBanner";

/** Muestra su contenido solo si ya hay un escaneo; si no, invita a escanear. */
export function RequireScan({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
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
      title={t("requireScan.title")}
      description={t("requireScan.description")}
      action={
        <Button variant="primary" icon={Radar} onClick={() => navigate("home")}>
          {t("requireScan.action")}
        </Button>
      }
    />
  );
}
