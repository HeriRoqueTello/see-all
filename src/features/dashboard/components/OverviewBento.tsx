import { AppWindow, Clock4, Copy, Files, HardDrive, Map, Sparkles, Weight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useNavigation } from "@/app/navigation";
import { AnimatedBytes, AnimatedNumber, MagicBento, useThemeMode, type MagicBentoItem } from "@/design-system";
import { openExplorerWithCategory } from "@/features/explorer/explorerStore";
import type { Summary } from "@/shared/api/types";
import { formatNumber } from "@/shared/lib/format";

/** Grilla principal del Dashboard con el MagicBento de React Bits. Cada tarjeta lleva a su sección. */
export function OverviewBento({ summary }: { summary: Summary }) {
  const { t } = useTranslation("dashboard");
  const navigate = useNavigation((state) => state.navigate);
  const theme = useThemeMode();
  const largest = summary.largestFiles[0];

  const items: MagicBentoItem[] = [
    {
      id: "total",
      label: t("bento.total.label"),
      icon: <Icon icon={HardDrive} />,
      visual: <BigValue color="var(--color-accent-soft)"><AnimatedBytes bytes={summary.totalBytes} /></BigValue>,
      title: t("bento.total.title"),
      description: t("bento.total.description", { dirs: formatNumber(summary.dirCount), root: summary.root }),
      colSpan: 2,
      onClick: () => navigate("map"),
    },
    {
      id: "files",
      label: t("bento.files.label"),
      icon: <Icon icon={Files} />,
      visual: <BigValue color="var(--color-accent-2)"><AnimatedNumber value={summary.totalFiles} /></BigValue>,
      title: t("bento.files.title"),
      description: t("bento.files.description", { count: summary.emptyFiles, formatted: formatNumber(summary.emptyFiles) }),
      onClick: () => navigate("explorer"),
    },
    {
      id: "unused",
      label: t("bento.unused.label"),
      icon: <Icon icon={Clock4} />,
      visual: <BigValue color="var(--color-warning)"><AnimatedBytes bytes={summary.unusedOverYear.bytes} /></BigValue>,
      title: t("bento.unused.title"),
      description: t("files", { count: summary.unusedOverYear.count, formatted: formatNumber(summary.unusedOverYear.count) }),
      onClick: () => navigate("unused"),
    },
    {
      id: "installers",
      label: t("bento.installers.label"),
      icon: <Icon icon={AppWindow} />,
      visual: <BigValue color="var(--color-cat-installer)"><AnimatedBytes bytes={summary.installers.bytes} /></BigValue>,
      title: t("bento.installers.title"),
      description: t("bento.installers.description", { formatted: formatNumber(summary.installers.count) }),
      onClick: () => openExplorerWithCategory("installer"),
    },
    {
      id: "heaviest",
      label: t("bento.heaviest.label"),
      icon: <Icon icon={Weight} />,
      visual: <BigValue color="var(--color-cat-video)"><AnimatedBytes bytes={largest?.size ?? 0} /></BigValue>,
      title: largest?.name ?? t("bento.heaviest.none"),
      description: t("bento.heaviest.description"),
      onClick: () => navigate("heavy"),
    },
    {
      id: "duplicates",
      label: t("bento.duplicates.label"),
      icon: <Icon icon={Copy} />,
      title: t("bento.duplicates.title"),
      description: t("bento.duplicates.description"),
      onClick: () => navigate("duplicates"),
    },
    {
      id: "cleanup",
      label: t("bento.cleanup.label"),
      icon: <Icon icon={Sparkles} />,
      title: t("bento.cleanup.title"),
      description: t("bento.cleanup.description"),
      onClick: () => navigate("cleanup"),
    },
    {
      id: "map",
      label: t("bento.map.label"),
      icon: <Icon icon={Map} />,
      title: t("bento.map.title"),
      description: t("bento.map.description"),
      onClick: () => navigate("map"),
    },
  ];

  return (
    <MagicBento
      items={items}
      columns={4}
      rowHeight={190}
      gap={14}
      radius={22}
      theme={theme}
      glowColor="#a78bfa"
      enableStars
      particleCount={10}
      enableSpotlight
      enableBorderGlow
      enableMagnetism
      clickEffect
      textAutoHide
    />
  );
}

function Icon({ icon: IconComponent }: { icon: LucideIcon }) {
  return <IconComponent size={15} />;
}

/** Número grande de cada tarjeta. El texto queda en el color de texto; el color va en el brillo. */
function BigValue({ color, children }: { color: string; children: ReactNode }) {
  return (
    <div className="relative flex h-full items-center">
      <span aria-hidden className="absolute -left-4 size-24 rounded-full opacity-30 blur-2xl" style={{ backgroundColor: color }} />
      <span className="relative font-mono text-[34px] leading-none font-semibold tracking-tight text-fg tabular">{children}</span>
    </div>
  );
}
