import { useRef, type HTMLAttributes, type MouseEvent } from "react";
import { cn } from "../utils/cn";

type CardVariant = "glass" | "solid";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  /** Brillo interior y borde iluminado que siguen al mouse */
  spotlight?: boolean;
  interactive?: boolean;
  padded?: boolean;
}

const variantClasses: Record<CardVariant, string> = {
  glass: "glass-panel",
  solid: "border border-line bg-surface shadow-card",
};

export function Card({
  variant = "glass",
  spotlight = false,
  interactive = false,
  padded = true,
  className,
  children,
  onMouseMove,
  ...props
}: CardProps) {
  const ref = useRef<HTMLDivElement>(null);

  // Guarda la posición del mouse en variables CSS para dibujar el brillo
  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (spotlight && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      ref.current.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
      ref.current.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
    }
    onMouseMove?.(event);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      className={cn(
        "group/card relative rounded-lg",
        variantClasses[variant],
        padded && "p-5",
        interactive &&
          "cursor-pointer transition-[transform,box-shadow,background] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:shadow-[0_28px_60px_-30px_rgb(139_92_246/0.45)]",
        className,
      )}
      {...props}
    >
      {spotlight && <SpotlightLayers />}
      <div className="relative">{children}</div>
    </div>
  );
}

/** Capas del efecto spotlight: un resplandor interior y un borde que se ilumina cerca del mouse. */
function SpotlightLayers() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover/card:opacity-100"
        style={{
          background:
            "radial-gradient(380px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgb(139 92 246 / 0.14), transparent 45%)",
        }}
      />
      <div
        aria-hidden
        className="gradient-border pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover/card:opacity-100"
        style={
          {
            "--border-gradient":
              "radial-gradient(220px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgb(167 139 250 / 0.9), rgb(34 211 238 / 0.35) 40%, transparent 70%)",
          } as React.CSSProperties
        }
      />
    </>
  );
}
