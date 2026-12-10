import { AppWindow, Clock4, Copy, Files, HardDrive, Map, Sparkles, Weight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useNavigation } from "@/app/navigation";
import { AnimatedBytes, AnimatedNumber, MagicBento, useThemeMode, type MagicBentoItem } from "@/design-system";
import { openExplorerWithCategory } from "@/features/explorer/explorerStore";
import type { Summary } from "@/shared/api/types";
import { formatNumber } from "@/shared/lib/format";

/** Grilla principal del Dashboard con el MagicBento de React Bits. Cada tarjeta lleva a su sección. */
export function OverviewBento({ summary }: { summary: Summary }) {
  const navigate = useNavigation((state) => state.navigate);
  const theme = useThemeMode();
  const largest = summary.largestFiles[0];

  const items: MagicBentoItem[] = [
    {
      id: "total",
      label: "Espacio ocupado",
      icon: <Icon icon={HardDrive} />,
      visual: <BigValue color="var(--color-accent-soft)"><AnimatedBytes bytes={summary.totalBytes} /></BigValue>,
      title: "Todo lo escaneado",
      description: `${formatNumber(summary.dirCount)} carpetas en ${summary.root}`,
      colSpan: 2,
      onClick: () => navigate("map"),
    },
    {
      id: "files",
      label: "Archivos",
      icon: <Icon icon={Files} />,
      visual: <BigValue color="var(--color-accent-2)"><AnimatedNumber value={summary.totalFiles} /></BigValue>,
      title: "Archivos",
      description: `${formatNumber(summary.emptyFiles)} vacíos`,
      onClick: () => navigate("explorer"),
    },
    {
      id: "unused",
      label: "Sin usar",
      icon: <Icon icon={Clock4} />,
      visual: <BigValue color="var(--color-warning)"><AnimatedBytes bytes={summary.unusedOverYear.bytes} /></BigValue>,
      title: "Más de 1 año sin usar",
      description: `${formatNumber(summary.unusedOverYear.count)} archivos`,
      onClick: () => navigate("unused"),
    },
    {
      id: "installers",
      label: "Instaladores",
      icon: <Icon icon={AppWindow} />,
      visual: <BigValue color="var(--color-cat-installer)"><AnimatedBytes bytes={summary.installers.bytes} /></BigValue>,
      title: "Instaladores",
      description: `${formatNumber(summary.installers.count)} archivos .exe, .msi…`,
      onClick: () => openExplorerWithCategory("installer"),
    },
    {
      id: "heaviest",
      label: "El más pesado",
      icon: <Icon icon={Weight} />,
      visual: <BigValue color="var(--color-cat-video)"><AnimatedBytes bytes={largest?.size ?? 0} /></BigValue>,
      title: largest?.name ?? "Sin archivos",
      description: "Ver los archivos más pesados",
      onClick: () => navigate("heavy"),
    },
    {
      id: "duplicates",
      label: "Duplicados",
      icon: <Icon icon={Copy} />,
      title: "Copias repetidas",
      description: "Compara el contenido real de tus archivos",
      onClick: () => navigate("duplicates"),
    },
    {
      id: "cleanup",
      label: "Limpieza",
      icon: <Icon icon={Sparkles} />,
      title: "Liberar espacio",
      description: "Temporales, cachés, dependencias viejas y más",
      onClick: () => navigate("cleanup"),
    },
    {
      id: "map",
      label: "Mapa",
      icon: <Icon icon={Map} />,
      title: "Mapa del disco",
      description: "Mira dónde está tu espacio en bloques",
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
