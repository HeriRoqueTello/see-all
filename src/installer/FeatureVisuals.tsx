import { motion } from "motion/react";
import { Copy, Download, File, FileText, Film, Folder, Image, Mountain, Search, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

/** Ilustración animada de cada funcionalidad para las tarjetas del carrusel del instalador. */
export type FeatureVisualId = "scan" | "map" | "organize" | "duplicates" | "similar" | "cleanup" | "auto" | "palette";

const LOOP = { repeat: Infinity, ease: "easeInOut" } as const;

export function FeatureVisual({ id }: { id: FeatureVisualId }) {
  const visuals: Record<FeatureVisualId, ReactNode> = {
    scan: <ScanVisual />,
    map: <MapVisual />,
    organize: <OrganizeVisual />,
    duplicates: <DuplicatesVisual />,
    similar: <SimilarVisual />,
    cleanup: <CleanupVisual />,
    auto: <AutoVisual />,
    palette: <PaletteVisual />,
  };
  return <div className="relative flex h-full w-full items-center justify-center overflow-hidden">{visuals[id]}</div>;
}

/** Anillos que se expanden alrededor de un núcleo, como un radar. */
function ScanVisual() {
  return (
    <div className="relative flex size-40 items-center justify-center">
      {[0, 1, 2].map((ring) => (
        <motion.span
          key={ring}
          className="absolute inset-0 rounded-full border border-accent-soft/50"
          initial={{ scale: 0.3, opacity: 0.9 }}
          animate={{ scale: 1.2, opacity: 0 }}
          transition={{ ...LOOP, duration: 2.4, delay: ring * 0.8, ease: "easeOut" }}
        />
      ))}
      <motion.span
        className="absolute inset-4 rounded-full"
        style={{ background: "conic-gradient(from 0deg, transparent, rgb(34 211 238 / 0.45) 50deg, transparent 90deg)" }}
        animate={{ rotate: 360 }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
      />
      <span className="size-5 rounded-full bg-[linear-gradient(135deg,#a78bfa,#22d3ee)] shadow-[0_0_24px_#8b5cf6]" />
    </div>
  );
}

/** Bloques de distintos tamaños que aparecen como un treemap. */
function MapVisual() {
  const blocks = [
    { area: "col-span-3 row-span-2", color: "#a78bfa" },
    { area: "col-span-2 row-span-2", color: "#f472b6" },
    { area: "col-span-2", color: "#22d3ee" },
    { area: "col-span-1", color: "#fbbf24" },
    { area: "col-span-2", color: "#34d399" },
    { area: "col-span-1", color: "#60a5fa" },
  ];
  return (
    <div className="grid h-36 w-56 grid-cols-5 grid-rows-3 gap-1.5">
      {blocks.map((block, index) => (
        <motion.div
          key={index}
          className={`${block.area} rounded-lg border`}
          style={{ background: `${block.color}40`, borderColor: `${block.color}80` }}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: [0.6, 1, 1, 0.6], opacity: [0, 1, 1, 0] }}
          transition={{ ...LOOP, duration: 4, delay: index * 0.12, times: [0, 0.2, 0.85, 1] }}
        />
      ))}
    </div>
  );
}

/** Archivos que vuelan hacia su carpeta. */
function OrganizeVisual() {
  const files = [
    { icon: Image, color: "#f472b6", x: -70 },
    { icon: Film, color: "#a78bfa", x: 0 },
    { icon: FileText, color: "#60a5fa", x: 70 },
  ];
  return (
    <div className="relative h-40 w-60">
      {files.map(({ icon: Icon, color, x }, index) => (
        <div key={index} className="absolute bottom-0 flex flex-col items-center" style={{ left: `calc(50% + ${x}px - 22px)` }}>
          <motion.div
            className="mb-2 flex size-9 items-center justify-center rounded-xl"
            style={{ background: `${color}30`, color }}
            animate={{ y: [-70, 0, 0], opacity: [0, 1, 0] }}
            transition={{ ...LOOP, duration: 2.2, delay: index * 0.35, times: [0, 0.6, 1] }}
          >
            <Icon size={18} />
          </motion.div>
          <Folder size={44} style={{ color }} fill={`${color}35`} />
        </div>
      ))}
    </div>
  );
}

/** Dos archivos idénticos que se superponen. */
function DuplicatesVisual() {
  const card = (x: number) => (
    <motion.div
      className="absolute flex h-28 w-20 flex-col items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/8 backdrop-blur"
      animate={{ x: [x, x * 0.25, x] }}
      transition={{ ...LOOP, duration: 3 }}
    >
      <File size={28} className="text-accent-soft" />
      <span className="h-1.5 w-10 rounded-full bg-white/25" />
      <span className="h-1.5 w-7 rounded-full bg-white/15" />
    </motion.div>
  );
  return (
    <div className="relative flex h-36 w-56 items-center justify-center">
      {card(-46)}
      {card(46)}
      <motion.div
        className="relative z-10 flex size-10 items-center justify-center rounded-full bg-[linear-gradient(135deg,#fbbf24,#f97316)] text-white shadow-lg"
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ ...LOOP, duration: 1.5 }}
      >
        <Copy size={18} />
      </motion.div>
    </div>
  );
}

/** Fotos casi iguales apiladas en abanico. */
function SimilarVisual() {
  const photos = [
    { rotate: -12, from: "#8b5cf6", to: "#22d3ee" },
    { rotate: 0, from: "#7c3aed", to: "#06b6d4" },
    { rotate: 12, from: "#a78bfa", to: "#67e8f9" },
  ];
  return (
    <div className="relative flex h-36 w-56 items-center justify-center">
      {photos.map((photo, index) => (
        <motion.div
          key={index}
          className="absolute flex size-24 items-end justify-center overflow-hidden rounded-xl border-2 border-white/30 shadow-xl"
          style={{ background: `linear-gradient(160deg, ${photo.from}, ${photo.to})` }}
          animate={{ rotate: [photo.rotate, photo.rotate * 1.6, photo.rotate], x: [0, photo.rotate * 2, 0] }}
          transition={{ ...LOOP, duration: 3, delay: index * 0.1 }}
        >
          <Mountain size={48} className="-mb-1 text-white/60" />
        </motion.div>
      ))}
    </div>
  );
}

/** Barra de disco que se vacía con chispas. */
function CleanupVisual() {
  return (
    <div className="flex w-56 flex-col gap-3">
      <div className="flex justify-between text-xs text-white/60">
        <span>C:</span>
        <Sparkles size={14} className="text-accent-2" />
      </div>
      <div className="h-4 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full rounded-full"
          animate={{
            width: ["92%", "38%", "38%", "92%"],
            background: ["#f87171", "#34d399", "#34d399", "#f87171"],
          }}
          transition={{ ...LOOP, duration: 4, times: [0, 0.4, 0.85, 1] }}
        />
      </div>
      <div className="flex gap-2">
        {[0, 1, 2, 3].map((index) => (
          <motion.span
            key={index}
            className="h-8 flex-1 rounded-lg bg-white/10"
            animate={{ opacity: [1, 0.15, 0.15, 1], scale: [1, 0.85, 0.85, 1] }}
            transition={{ ...LOOP, duration: 4, delay: index * 0.1, times: [0, 0.4, 0.85, 1] }}
          />
        ))}
      </div>
    </div>
  );
}

/** Una descarga que cae sola dentro de su carpeta. */
function AutoVisual() {
  return (
    <div className="relative flex h-40 w-40 flex-col items-center justify-end">
      <motion.div
        className="absolute top-2 flex size-10 items-center justify-center rounded-full bg-accent-2/20 text-accent-2"
        animate={{ y: [0, 70, 70], opacity: [1, 1, 0], scale: [1, 0.7, 0.5] }}
        transition={{ ...LOOP, duration: 2, times: [0, 0.7, 1] }}
      >
        <Download size={18} />
      </motion.div>
      <motion.div animate={{ scale: [1, 1, 1.12, 1] }} transition={{ ...LOOP, duration: 2, times: [0, 0.65, 0.8, 1] }}>
        <Folder size={64} className="text-accent-soft" fill="rgb(167 139 250 / 0.25)" />
      </motion.div>
    </div>
  );
}

/** Una paleta de búsqueda escribiendo y mostrando resultados. */
function PaletteVisual() {
  const { t } = useTranslation("installer");
  return (
    <div className="w-60 rounded-xl border border-white/15 bg-white/8 p-3 backdrop-blur">
      <div className="flex items-center gap-2 border-b border-white/10 pb-2 text-xs text-white/70">
        <Search size={13} />
        <motion.span
          className="overflow-hidden whitespace-nowrap"
          animate={{ width: ["0ch", "8ch", "8ch", "0ch"] }}
          transition={{ ...LOOP, duration: 3.5, times: [0, 0.4, 0.85, 1] }}
        >
          {t("visuals.searchExample")}
        </motion.span>
        <span className="ml-auto rounded border border-white/20 px-1 text-[10px]">Ctrl K</span>
      </div>
      {["#f472b6", "#a78bfa", "#22d3ee"].map((color, index) => (
        <motion.div
          key={color}
          className="mt-2 flex items-center gap-2"
          animate={{ opacity: [0, 0, 1, 1, 0] }}
          transition={{ ...LOOP, duration: 3.5, times: [0, 0.35 + index * 0.08, 0.5 + index * 0.08, 0.85, 1] }}
        >
          <span className="size-5 rounded-md" style={{ background: `${color}55` }} />
          <span className="h-1.5 flex-1 rounded-full bg-white/20" />
        </motion.div>
      ))}
    </div>
  );
}
