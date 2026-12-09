import { cn } from "../utils/cn";

interface AuroraProps {
  className?: string;
  intensity?: number;
}

/** Fondo de luces difusas en movimiento lento, con los colores de marca. */
export function Aurora({ className, intensity = 1 }: AuroraProps) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <div
        className="animate-aurora absolute -top-1/3 left-[-10%] h-[80%] w-[70%] rounded-full blur-[110px]"
        style={{ background: "radial-gradient(circle, #8b5cf6, transparent 65%)", opacity: 0.38 * intensity }}
      />
      <div
        className="animate-aurora absolute -top-1/4 right-[-15%] h-[70%] w-[60%] rounded-full blur-[120px]"
        style={{
          background: "radial-gradient(circle, #22d3ee, transparent 65%)",
          opacity: 0.22 * intensity,
          animationDelay: "-6s",
        }}
      />
      <div
        className="animate-aurora absolute bottom-[-30%] left-[25%] h-[60%] w-[50%] rounded-full blur-[130px]"
        style={{
          background: "radial-gradient(circle, #db2777, transparent 65%)",
          opacity: 0.14 * intensity,
          animationDelay: "-12s",
        }}
      />
      {/* Malla de puntos sutil para dar textura */}
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: "radial-gradient(rgb(255 255 255 / 0.07) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
          maskImage: "radial-gradient(ellipse at top, black 20%, transparent 70%)",
        }}
      />
    </div>
  );
}
