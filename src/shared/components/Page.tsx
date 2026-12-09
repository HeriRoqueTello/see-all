import type { ReactNode } from "react";
import { cn } from "@/design-system";

interface PageProps {
  children: ReactNode;
  /** false para pantallas con tabla, que manejan su propio scroll */
  scroll?: boolean;
  className?: string;
}

/** Contenedor estándar de cada pantalla, con márgenes y ancho máximo comunes. */
export function Page({ children, scroll = true, className }: PageProps) {
  return (
    <div className={cn("h-full", scroll ? "overflow-y-auto" : "overflow-hidden")}>
      <div
        className={cn(
          "mx-auto flex w-full max-w-[1320px] flex-col gap-6 px-10 pb-8",
          !scroll && "h-full",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
