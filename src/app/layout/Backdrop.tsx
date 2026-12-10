import { useEffect, useRef } from "react";
import { Aurora } from "@/design-system";
import { useScanStore } from "@/shared/store/scanStore";

/** Fondo de toda la app: luces en movimiento, un halo que sigue al mouse y grano fino. */
export function Backdrop() {
  const scanning = useScanStore((state) => state.status === "scanning");
  const glowRef = useRef<HTMLDivElement>(null);

  // Mueve el halo con variables CSS para no redibujar React en cada movimiento
  useEffect(() => {
    const onMove = (event: MouseEvent) => {
      glowRef.current?.style.setProperty("--mouse-x", `${event.clientX}px`);
      glowRef.current?.style.setProperty("--mouse-y", `${event.clientY}px`);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-0">
      <Aurora intensity={scanning ? 1.25 : 0.7} />
      <div
        ref={glowRef}
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background:
            "radial-gradient(600px circle at var(--mouse-x, 50%) var(--mouse-y, 30%), rgb(139 92 246 / 0.08), transparent 60%)",
        }}
      />
      <div className="noise absolute inset-0 opacity-[0.045] mix-blend-overlay" />
    </div>
  );
}
