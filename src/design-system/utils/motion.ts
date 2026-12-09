import type { Transition, Variants } from "motion/react";

/** Resorte suave usado en casi todas las transiciones. */
export const springSoft: Transition = { type: "spring", stiffness: 260, damping: 30, mass: 0.9 };

/** Resorte rápido para elementos pequeños (pills, toggles). */
export const springSnappy: Transition = { type: "spring", stiffness: 500, damping: 38 };

/** Contenedor que hace aparecer a sus hijos en cascada. */
export const staggerContainer: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.045, delayChildren: 0.04 } },
};

/** Hijo que entra subiendo y desenfocado. */
export const fadeUpItem: Variants = {
  hidden: { opacity: 0, y: 12, filter: "blur(6px)" },
  visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: springSoft },
};
