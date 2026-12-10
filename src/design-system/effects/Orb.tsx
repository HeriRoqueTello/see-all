import { cn } from "../utils/cn";

interface OrbProps {
  className?: string;
  /** Colores del degradado de la esfera */
  from?: string;
  to?: string;
}

/** Esfera de luz decorativa que flota lentamente. */
export function Orb({ className, from = "#8b5cf6", to = "#22d3ee" }: OrbProps) {
  return (
    <div
      aria-hidden
      className={cn("animate-float pointer-events-none rounded-full blur-2xl", className)}
      style={{ background: `radial-gradient(circle at 30% 30%, ${from}, ${to} 60%, transparent 75%)` }}
    />
  );
}
