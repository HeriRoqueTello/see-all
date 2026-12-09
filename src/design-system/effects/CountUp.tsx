import { animate, useMotionValue, useMotionValueEvent } from "motion/react";
import { useEffect, useState } from "react";

interface CountUpProps {
  value: number;
  /** Convierte el número animado al texto que se muestra */
  format?: (value: number) => string;
  duration?: number;
  className?: string;
}

const defaultFormat = (value: number) => Math.round(value).toLocaleString("es");

/** Número que sube animado hasta su valor cada vez que cambia. */
export function CountUp({ value, format = defaultFormat, duration = 1.1, className }: CountUpProps) {
  const motionValue = useMotionValue(0);
  const [display, setDisplay] = useState(() => format(0));

  useMotionValueEvent(motionValue, "change", (latest) => setDisplay(format(latest)));

  useEffect(() => {
    const controls = animate(motionValue, value, { duration, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [motionValue, value, duration]);

  return <span className={className}>{display}</span>;
}
