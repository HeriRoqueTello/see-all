import { Orb, ShinyText } from "@/design-system";
import { Page } from "@/shared/components/Page";
import { useScanStore } from "@/shared/store/scanStore";
import { ScanProgressView } from "./components/ScanProgressView";
import { ScanTargets } from "./components/ScanTargets";

export function HomePage() {
  const status = useScanStore((state) => state.status);
  const startScan = useScanStore((state) => state.startScan);

  return (
    <div className="relative h-full">
      <Orb className="absolute top-10 right-24 size-56 opacity-40" />
      <Orb className="absolute top-64 right-72 size-24 opacity-50 [animation-delay:-3s]" from="#f472b6" to="#8b5cf6" />
      <div className="relative h-full">
        <Page>
          {status === "scanning" ? (
            <ScanProgressView />
          ) : (
            <>
              <header className="pt-6 pb-2">
                <p className="mb-3 text-xs font-medium tracking-[0.14em] text-accent-soft uppercase">See All</p>
                <h1 className="text-display max-w-3xl">
                  Ve todo. <ShinyText>Ordena todo.</ShinyText>
                </h1>
                <p className="mt-4 max-w-xl text-[15px] text-muted">
                  Elige un disco o una carpeta. Te muestro qué ocupa espacio, qué no usas hace tiempo y te ayudo a
                  dejarlo en orden.
                </p>
              </header>
              <ScanTargets onScan={(path) => void startScan(path)} />
            </>
          )}
        </Page>
      </div>
    </div>
  );
}
