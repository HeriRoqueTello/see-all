import { motion, type HTMLMotionProps } from "motion/react";
import { fadeUpItem, staggerContainer } from "../utils/motion";

/** Contenedor cuyos hijos `StaggerItem` aparecen en cascada. */
export function Stagger(props: HTMLMotionProps<"div">) {
  return <motion.div variants={staggerContainer} initial="hidden" animate="visible" {...props} />;
}

export function StaggerItem(props: HTMLMotionProps<"div">) {
  return <motion.div variants={fadeUpItem} {...props} />;
}
