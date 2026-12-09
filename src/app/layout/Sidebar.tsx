import { motion } from "motion/react";
import { HardDrive, RefreshCw, Search } from "lucide-react";
import { cn, springSnappy } from "@/design-system";
import { usePalette } from "@/features/command-palette/paletteStore";
import { formatBytes, formatNumber, formatRelative } from "@/shared/lib/format";
import { useScanStore } from "@/shared/store/scanStore";
import { NAV_ITEMS, SETTINGS_ITEM, useNavigation, type NavItem } from "../navigation";
import { Logo } from "./Logo";

export function Sidebar() {
  const openPalette = usePalette((state) => state.setOpen);

  return (
    <aside className="flex w-[248px] shrink-0 flex-col border-r border-line bg-surface/60">
      <div data-tauri-drag-region className="flex h-16 items-center gap-2.5 px-5">
        <Logo />
        <div className="pointer-events-none leading-tight">
          <p className="text-[15px] font-semibold tracking-tight">See All</p>
          <p className="text-[11px] text-subtle">Tus archivos, en orden</p>
        </div>
      </div>

      <div className="px-3">
        <button
          type="button"
          onClick={() => openPalette(true)}
          className="flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-md border border-line bg-surface-2 px-3 text-[13px] text-subtle transition-colors hover:border-line-strong hover:text-muted"
        >
          <Search size={14} />
          <span className="flex-1 text-left">Buscar…</span>
          <kbd className="rounded-sm border border-line px-1.5 font-mono text-[10px]">Ctrl K</kbd>
        </button>
      </div>

      <nav className="mt-3 flex flex-col gap-0.5 px-3">
        {NAV_ITEMS.map((item) => (
          <NavButton key={item.id} item={item} />
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-2 p-3">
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
        "relative flex h-9 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-[13px] font-medium transition-colors",
        active ? "text-fg" : "text-muted hover:text-fg",
      )}
    >
      {active && (
        <>
          <motion.span
            layoutId="sidebar-active"
            transition={springSnappy}
            className="absolute inset-0 rounded-md border border-line-strong bg-surface-3"
          />
          <motion.span
            layoutId="sidebar-active-bar"
            transition={springSnappy}
            className="absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-[linear-gradient(var(--color-accent),var(--color-accent-2))]"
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
  const summary = useScanStore((state) => state.summary);
  const status = useScanStore((state) => state.status);
  const startScan = useScanStore((state) => state.startScan);
  const navigate = useNavigation((state) => state.navigate);

  if (!summary) return null;

  return (
    <div className="rounded-lg border border-line bg-surface-2 p-3.5">
      <div className="flex items-center gap-2 text-xs text-muted">
        <HardDrive size={13} />
        <span className="truncate" title={summary.root}>
          {summary.root}
        </span>
      </div>
      <p className="mt-2 font-mono text-lg font-semibold tabular">{formatBytes(summary.totalBytes)}</p>
      <p className="text-[11px] text-subtle">
        {formatNumber(summary.totalFiles)} archivos · {formatRelative(summary.scannedAt)}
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
        Volver a escanear
      </button>
    </div>
  );
}
