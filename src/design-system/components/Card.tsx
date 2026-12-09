import { useRef, type HTMLAttributes, type MouseEvent } from "react";
import { cn } from "../utils/cn";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Activa un brillo que sigue al mouse */
  spotlight?: boolean;
  interactive?: boolean;
  padded?: boolean;
}

export function Card({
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
        "group/card relative overflow-hidden rounded-lg border border-line bg-surface shadow-card",
        padded && "p-5",
        interactive &&
          "cursor-pointer transition-[border-color,transform,background] duration-300 hover:-translate-y-0.5 hover:border-line-strong hover:bg-surface-2",
        className,
      )}
      {...props}
    >
      {spotlight && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
          style={{
            background:
              "radial-gradient(420px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgb(139 92 246 / 0.13), transparent 45%)",
          }}
        />
      )}
      <div className="relative">{children}</div>
    </div>
  );
}
