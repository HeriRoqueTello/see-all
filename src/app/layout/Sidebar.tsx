import { motion } from "motion/react";
import { HardDrive, RefreshCw, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn, springSnappy } from "@/design-system";
import { usePalette } from "@/features/command-palette/paletteStore";
import { formatBytes, formatNumber, formatRelative } from "@/shared/lib/format";
import { useScanStore } from "@/shared/store/scanStore";
import { NAV_ITEMS, navSectionLabel, SETTINGS_ITEM, useNavigation, type NavItem, type NavSection } from "../navigation";
import { Logo } from "./Logo";

const SECTIONS: NavSection[] = ["start", "analyze", "act"];

export function Sidebar() {
  const { t } = useTranslation();
  const openPalette = usePalette((state) => state.setOpen);

  return (
    <aside className="glass-panel flex h-full w-[244px] shrink-0 flex-col overflow-hidden rounded-xl">
      <div data-tauri-drag-region className="flex h-16 items-center gap-2.5 px-5">
        <Logo />
        <div className="pointer-events-none leading-tight">
          <p className="text-[15px] font-semibold tracking-tight">See All</p>
          <p className="text-[11px] text-subtle">{t("sidebar.tagline")}</p>
        </div>
      </div>

      <div className="px-3">
        <button
          type="button"
          onClick={() => openPalette(true)}
          className="flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-full border border-line bg-surface-2/60 px-4 text-[13px] text-subtle transition-[border-color,color,box-shadow] duration-300 hover:border-accent/40 hover:text-muted hover:shadow-[0_0_0_4px_rgb(139_92_246/0.1)]"
        >
          <Search size={14} />
          <span className="flex-1 text-left">{t("sidebar.search")}</span>
          <kbd className="rounded-sm border border-line px-1.5 font-mono text-[10px]">Ctrl K</kbd>
        </button>
      </div>

      <nav className="mt-3 flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-3 pb-2">
        {SECTIONS.map((section) => (
          <div key={section} className="flex flex-col gap-0.5">
            {navSectionLabel(section) && (
              <p className="mt-3 mb-1 px-3.5 text-[10px] font-semibold tracking-[0.14em] text-subtle uppercase">
                {navSectionLabel(section)}
              </p>
            )}
            {NAV_ITEMS.filter((item) => item.section === section).map((item) => (
              <NavButton key={item.id} item={item} />
            ))}
          </div>
        ))}
      </nav>

      <div className="flex flex-col gap-2 p-3">
        <IndexCard />
        <NavButton item={SETTINGS_ITEM} />
      </div>
    </aside>
  );
}

/** Botón del menú con indicador animado que se desliza al elemento activo. */
function NavButton({ item }: { item: NavItem }) {
  const active = useNavigation((state) => state.route === item.id);
  const navigate = useNavigation((state) => state.navigate);
  const Icon = item.icon;

  return (
    <button
      type="button"
      onClick={() => navigate(item.id)}
      className={cn(
        "relative flex h-9 w-full shrink-0 cursor-pointer items-center gap-3 rounded-2xl px-3.5 text-[13px] font-medium transition-colors",
        active ? "text-fg" : "text-muted hover:text-fg",
      )}
    >
      {active && (
        <>
          <motion.span
            layoutId="sidebar-active"
            transition={springSnappy}
            className="absolute inset-0 rounded-2xl border border-accent/25 bg-[linear-gradient(120deg,rgb(139_92_246/0.22),rgb(34_211_238/0.07))] shadow-[0_8px_24px_-12px_rgb(139_92_246/0.6)]"
          />
          <motion.span
            layoutId="sidebar-active-bar"
            transition={springSnappy}
            className="absolute top-2.5 bottom-2.5 left-1 w-[3px] rounded-full bg-[linear-gradient(var(--color-accent-soft),var(--color-accent-2))] shadow-[0_0_10px_rgb(34_211_238/0.8)]"
          />
        </>
      )}
      <Icon size={16} className={cn("relative", active && "text-accent-soft")} />
      <span className="relative">{item.label}</span>
    </button>
  );
}

/** Resumen del último escaneo con atajo para repetirlo. */
function IndexCard() {
  const { t } = useTranslation();
  const summary = useScanStore((state) => state.summary);
  const status = useScanStore((state) => state.status);
  const startScan = useScanStore((state) => state.startScan);
  const navigate = useNavigation((state) => state.navigate);

  if (!summary) return null;

  return (
    <div className="gradient-border relative overflow-hidden rounded-2xl bg-[linear-gradient(140deg,rgb(139_92_246/0.16),rgb(34_211_238/0.06))] p-3.5 [--border-gradient:linear-gradient(140deg,rgb(167_139_250/0.55),rgb(34_211_238/0.15))]">
      <div className="flex items-center gap-2 text-xs text-muted">
        <HardDrive size={13} />
        <span className="truncate" title={summary.root}>
          {summary.root}
        </span>
      </div>
      <p className="mt-2 font-mono text-lg font-semibold tabular">{formatBytes(summary.totalBytes)}</p>
      <p className="text-[11px] text-subtle">
        {t("sidebar.indexSummary", { files: formatNumber(summary.totalFiles), when: formatRelative(summary.scannedAt) })}
      </p>
      <button
        type="button"
        disabled={status === "scanning"}
        onClick={() => {
          void startScan(summary.root);
          navigate("home");
        }}
        className="mt-3 flex cursor-pointer items-center gap-1.5 text-xs font-medium text-accent-soft transition-colors hover:text-fg disabled:opacity-40"
      >
        <RefreshCw size={12} className={cn(status === "scanning" && "animate-spin")} />
        {t("common.rescan")}
      </button>
    </div>
  );
}
