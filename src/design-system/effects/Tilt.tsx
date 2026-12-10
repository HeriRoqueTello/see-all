import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import type { MouseEvent, ReactNode } from "react";

interface TiltProps {
  children: ReactNode;
  /** Grados máximos de inclinación */
  max?: number;
  className?: string;
}

const SPRING = { stiffness: 260, damping: 22 };

/** Inclina su contenido en 3D siguiendo el mouse, como una tarjeta física. */
export function Tilt({ children, max = 7, className }: TiltProps) {
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(y, [0, 1], [max, -max]), SPRING);
  const rotateY = useSpring(useTransform(x, [0, 1], [-max, max]), SPRING);

  const onMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - rect.left) / rect.width);
    y.set((event.clientY - rect.top) / rect.height);
  };

  const reset = () => {
    x.set(0.5);
    y.set(0.5);
  };

  return (
    <div style={{ perspective: 900 }} className={className}>
      <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} onMouseMove={onMove} onMouseLeave={reset}>
        {children}
      </motion.div>
    </div>
  );
}
