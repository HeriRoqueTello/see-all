import { Aurora, useThemeMode } from "@/design-system";
import { useScanStore } from "@/shared/store/scanStore";

const BRAND_STOPS = ["#8b5cf6", "#22d3ee", "#db2777"];

/** Fondo de toda la app: Aurora de React Bits con los colores de marca y grano fino encima. */
export function Backdrop() {
  const scanning = useScanStore((state) => state.status === "scanning");
  const theme = useThemeMode();

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-0">
      <div className="absolute inset-0" style={{ background: "var(--backdrop-base)" }} />
      <Aurora
        colorStops={BRAND_STOPS}
        amplitude={scanning ? 1.3 : 0.9}
        speed={scanning ? 1.4 : 0.6}
        blend={0.6}
        opacity={theme === "light" ? 0.35 : 0.8}
        lightMode={theme === "light"}
      />
      <div className="noise absolute inset-0 opacity-[0.045] mix-blend-overlay" />
    </div>
  );
}
