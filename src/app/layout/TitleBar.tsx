import { getCurrentWindow } from "@tauri-apps/api/window";
import { Copy, Minus, Square, X, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/design-system";

const appWindow = getCurrentWindow();

/** Barra de título propia: se puede arrastrar y tiene los botones de ventana. */
export function TitleBar() {
  const { t } = useTranslation();
  const [maximized, setMaximized] = useState(false);

  // Sigue el estado de maximizado para cambiar el ícono del botón
  useEffect(() => {
    void appWindow.isMaximized().then(setMaximized);
    const unlisten = appWindow.onResized(() => void appWindow.isMaximized().then(setMaximized));
    return () => void unlisten.then((dispose) => dispose());
  }, []);

  return (
    <div data-tauri-drag-region className="relative z-40 flex h-10 shrink-0 items-center justify-end">
      <div className="flex h-full">
        <WindowButton icon={Minus} label={t("titleBar.minimize")} onClick={() => void appWindow.minimize()} />
        <WindowButton
          icon={maximized ? Copy : Square}
          label={maximized ? t("titleBar.restore") : t("titleBar.maximize")}
          onClick={() => void appWindow.toggleMaximize()}
        />
        <WindowButton icon={X} label={t("titleBar.close")} danger onClick={() => void appWindow.close()} />
      </div>
    </div>
  );
}

interface WindowButtonProps {
  icon: LucideIcon;
  label: string;
  danger?: boolean;
  onClick: () => void;
}

function WindowButton({ icon: Icon, label, danger, onClick }: WindowButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "flex h-full w-12 cursor-pointer items-center justify-center text-muted transition-colors",
        danger ? "hover:bg-[#e81123] hover:text-white" : "hover:bg-surface-3 hover:text-fg",
      )}
    >
      <Icon size={14} strokeWidth={1.75} />
    </button>
  );
}
