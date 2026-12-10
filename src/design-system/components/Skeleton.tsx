import { cn } from "../utils/cn";

interface SkeletonProps {
  className?: string;
}

/** Bloque gris con un brillo que lo recorre, para mostrar mientras algo carga. */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden
      className={cn("animate-shimmer rounded-md", className)}
      style={{
        backgroundImage:
          "linear-gradient(90deg, var(--color-surface-2) 0%, var(--color-surface-3) 40%, var(--color-surface-2) 80%)",
        backgroundSize: "200% 100%",
      }}
    />
  );
}

/** Varias filas de esqueleto, útil para listas y tablas. */
export function SkeletonRows({ rows = 6 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-2.5">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-3">
          <Skeleton className="size-9 rounded-xl" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-3 w-2/5" />
            <Skeleton className="h-2.5 w-3/5" />
          </div>
          <Skeleton className="h-3 w-16" />
        </div>
      ))}
    </div>
  );
}
