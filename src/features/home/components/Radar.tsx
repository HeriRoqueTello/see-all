import { motion } from "motion/react";

const RINGS = [0, 1, 2];

/** Animación de radar: anillos que se expanden y un haz que gira. */
export function Radar() {
  return (
    <div className="relative flex size-44 items-center justify-center">
      {RINGS.map((ring) => (
        <motion.span
          key={ring}
          className="absolute inset-0 rounded-full border border-accent/40"
          initial={{ scale: 0.35, opacity: 0.9 }}
          animate={{ scale: 1.15, opacity: 0 }}
          transition={{ duration: 2.4, repeat: Infinity, delay: ring * 0.8, ease: "easeOut" }}
        />
      ))}

      <motion.span
        className="absolute inset-3 rounded-full"
        style={{
          background: "conic-gradient(from 0deg, transparent 0deg, rgb(34 211 238 / 0.35) 50deg, transparent 90deg)",
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
      />

      <span className="absolute inset-3 rounded-full border border-line-strong" />
      <span className="absolute inset-12 rounded-full border border-line" />

      <span className="relative size-5 rounded-full bg-[linear-gradient(135deg,var(--color-accent),var(--color-accent-2))] shadow-glow" />
    </div>
  );
}
