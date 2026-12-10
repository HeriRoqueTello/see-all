import type { CSSProperties, HTMLAttributes } from "react";
import { useThemeMode } from "../hooks/useThemeMode";
import SpotlightCard from "../react-bits/SpotlightCard";
import { cn } from "../utils/cn";

type CardVariant = "glass" | "solid";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  /** Usa el SpotlightCard de React Bits: luz y borde que siguen al mouse */
  spotlight?: boolean;
  interactive?: boolean;
  padded?: boolean;
}

const variantClasses: Record<CardVariant, string> = {
  glass: "glass-panel",
  solid: "border border-line bg-surface shadow-card",
};

const INTERACTIVE_CLASSES =
  "cursor-pointer transition-[transform,box-shadow] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:shadow-[0_28px_60px_-30px_rgb(139_92_246/0.45)]";

/** Superficie base del design system: vidrio por defecto, opaca con variant="solid". */
export function Card({
  variant = "glass",
  spotlight = false,
  interactive = false,
  padded = true,
  className,
  style,
  children,
  ...props
}: CardProps) {
  const theme = useThemeMode();
  const classes = cn("relative rounded-lg", padded && "p-5", interactive && INTERACTIVE_CLASSES, className);

  if (spotlight) {
    // SpotlightCard trae su propio radio y padding; se reemplazan con los del design system
    return (
      <SpotlightCard
        theme={theme}
        spotlightColor="rgba(139, 92, 246, 0.28)"
        className={cn(classes, "rounded-lg! border border-line backdrop-blur-xl", padded ? "p-5!" : "p-0!")}
        style={
          {
            "--spotlight-card-surface": "color-mix(in srgb, var(--color-surface) 70%, transparent)",
            ...style,
          } as CSSProperties
        }
        {...props}
      >
        {children}
      </SpotlightCard>
    );
  }

  return (
    <div className={cn(variantClasses[variant], classes)} style={style} {...props}>
      {children}
    </div>
  );
}
