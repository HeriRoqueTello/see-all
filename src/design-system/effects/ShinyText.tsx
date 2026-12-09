import type { ReactNode } from "react";
import { cn } from "../utils/cn";

interface ShinyTextProps {
  children: ReactNode;
  className?: string;
}

/** Texto con un reflejo de luz que lo recorre en bucle. */
export function ShinyText({ children, className }: ShinyTextProps) {
  return (
    <span
      className={cn("animate-shine bg-clip-text text-transparent", className)}
      style={{
        backgroundImage:
          "linear-gradient(110deg, var(--color-fg) 35%, #ffffff 45%, var(--color-accent-2) 50%, var(--color-fg) 60%)",
        backgroundSize: "200% auto",
      }}
    >
      {children}
    </span>
  );
}
