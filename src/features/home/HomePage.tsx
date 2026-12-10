import { BlurText, Orb, RotatingText } from "@/design-system";
import { Page } from "@/shared/components/Page";
import { useScanStore } from "@/shared/store/scanStore";
import { ScanProgressView } from "./components/ScanProgressView";
import { ScanTargets } from "./components/ScanTargets";

/** Lo que se va alternando en el título de la portada. */
const ROTATING_WORDS = ["todo.", "tus fotos.", "tus Descargas.", "tu disco."];
const ORB_COLORS = ["#8b5cf6", "#22d3ee", "#db2777"];

export function HomePage() {
  const status = useScanStore((state) => state.status);
  const startScan = useScanStore((state) => state.startScan);

  return (
    <Page>
      {status === "scanning" ? (
        <ScanProgressView />
      ) : (
        <>
          <header className="relative flex items-center justify-between gap-8 pt-6 pb-2">
            <div className="relative z-10">
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-accent-soft uppercase">
                See All
              </p>
              <h1 className="text-display max-w-3xl">
                <BlurText text="Ve todo." animateBy="letters" direction="top" delay={40} className="inline-flex" />
                <span className="mt-1 flex items-baseline gap-3">
                  Ordena
                  <RotatingText
                    texts={ROTATING_WORDS}
                    rotationInterval={2600}
                    staggerDuration={0.02}
                    mainClassName="text-gradient overflow-hidden"
                  />
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-[15px] text-muted">
                Elige un disco o una carpeta. Te muestro qué ocupa espacio, qué no usas hace tiempo y te ayudo a
                dejarlo en orden.
              </p>
            </div>
            <div className="hidden size-[260px] shrink-0 xl:block">
              <Orb colors={ORB_COLORS} size={1} hoverIntensity={0.4} rotateOnHover followCursor />
            </div>
          </header>
          <ScanTargets onScan={(path) => void startScan(path)} />
        </>
      )}
    </Page>
  );
}
