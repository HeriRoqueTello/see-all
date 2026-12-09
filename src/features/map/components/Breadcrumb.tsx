import { ChevronRight, HardDrive } from "lucide-react";
import { cn } from "@/design-system";
import { baseName } from "@/shared/lib/format";

interface BreadcrumbProps {
  /** Rutas desde la raíz hasta la carpeta actual */
  trail: string[];
  onSelect: (index: number) => void;
}

/** Camino de carpetas recorridas. Cada tramo permite volver a ese nivel. */
export function Breadcrumb({ trail, onSelect }: BreadcrumbProps) {
  return (
    <nav className="flex min-w-0 flex-wrap items-center gap-1 text-sm">
      {trail.map((path, index) => {
        const last = index === trail.length - 1;
        return (
          <span key={path} className="flex items-center gap-1">
            {index > 0 && <ChevronRight size={14} className="text-subtle" />}
            <button
              type="button"
              disabled={last}
              onClick={() => onSelect(index)}
              className={cn(
                "flex items-center gap-1.5 rounded-sm px-2 py-1 transition-colors",
                last ? "font-semibold text-fg" : "cursor-pointer text-muted hover:bg-surface-2 hover:text-fg",
              )}
            >
              {index === 0 && <HardDrive size={14} />}
              {baseName(path)}
            </button>
          </span>
        );
      })}
    </nav>
  );
}
