import { getCurrentWindow } from "@tauri-apps/api/window";
import { useTranslation } from "react-i18next";
import { open } from "@tauri-apps/plugin-dialog";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Download, FolderOpen, Minus, Rocket, RotateCcw, X } from "lucide-react";
import { Aurora, BlurText, Button, ClickSpark, HeroButton, ProgressBar, ShinyText, springSoft } from "@/design-system";
import Carousel from "@/design-system/react-bits/Carousel";
import { Logo } from "@/app/layout/Logo";
import { FEATURES } from "./features";
import { FeatureVisual } from "./FeatureVisuals";
import { useInstaller } from "./useInstaller";

const BRAND_STOPS = ["#8b5cf6", "#22d3ee", "#db2777"];
const appWindow = getCurrentWindow();

/** Instalador de See All: carrusel de funcionalidades a la izquierda y pasos de instalación a la derecha. */
export function InstallerApp() {
  const { t } = useTranslation("installer");
  const installer = useInstaller();

  // Cada tarjeta lleva una ilustración animada arriba y el texto abajo
  const slides = FEATURES.map((visual) => (
    <div
      key={visual}
      className="flex h-full flex-col bg-[linear-gradient(160deg,rgb(139_92_246/0.22),rgb(34_211_238/0.06)_55%,rgb(14_14_21/0.9))]"
    >
      <div className="min-h-0 flex-1">
        <FeatureVisual id={visual} />
      </div>
      <div className="px-6 pb-6">
        <p className="text-lg font-semibold text-white">{t(`features.${visual}.title`)}</p>
        <p className="mt-1 text-sm text-white/65">{t(`features.${visual}.description`)}</p>
      </div>
    </div>
  ));

  return (
    <ClickSpark sparkColor={["#a78bfa", "#22d3ee"]} className="relative flex h-full overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <Aurora colorStops={BRAND_STOPS} amplitude={1.1} speed={0.8} opacity={0.7} />
      </div>
      <div className="noise pointer-events-none absolute inset-0 opacity-[0.05] mix-blend-overlay" />

      <WindowBar />

      <section className="relative flex w-[56%] flex-col justify-center gap-8 px-12">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-accent-soft uppercase">{t("carousel.eyebrow")}</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">
            <ShinyText text={t("carousel.title")} color="#e4e4ea" shineColor="#ffffff" />
          </h2>
        </div>
        <Carousel items={slides} baseWidth={420} effect="tilt" indicator="bars" autoplay autoplayDelay={3200} loop round={false} />
      </section>

      <section className="glass-panel relative m-4 ml-0 flex flex-1 flex-col rounded-xl p-8">
        <div className="flex items-center gap-3">
          <Logo size={44} />
          <div>
            <p className="text-lg font-semibold">See All</p>
            <p className="font-mono text-xs text-subtle">{t("version", { version: installer.info?.version ?? "" })}</p>
          </div>
        </div>

        <div className="mt-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={installer.phase}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={springSoft}
            >
              {installer.phase === "welcome" && <Welcome installer={installer} />}
              {installer.phase === "installing" && <Installing installer={installer} />}
              {installer.phase === "done" && <Done installer={installer} />}
              {installer.phase === "error" && <Failed installer={installer} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </ClickSpark>
  );
}

type InstallerState = ReturnType<typeof useInstaller>;

function Welcome({ installer }: { installer: InstallerState }) {
  const { t } = useTranslation("installer");
  const chooseFolder = async () => {
    const selected = await open({ directory: true, title: t("welcome.chooseFolder") });
    if (typeof selected === "string") installer.setDir(`${selected}\\See All`);
  };

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-[28px] leading-tight font-semibold tracking-tight">
        <BlurText text={installer.info?.alreadyInstalled ? t("welcome.updateTitle") : t("welcome.installTitle")} animateBy="words" />
      </h1>
      <div className="rounded-2xl border border-line bg-surface-2/50 p-3">
        <p className="text-[11px] text-subtle">{t("welcome.installsIn")}</p>
        <div className="mt-1 flex items-center gap-2">
          <p className="min-w-0 flex-1 truncate font-mono text-xs" title={installer.dir}>
            {installer.dir}
          </p>
          <Button size="sm" variant="ghost" icon={FolderOpen} onClick={() => void chooseFolder()}>
            {t("welcome.change")}
          </Button>
        </div>
      </div>
      <p className="text-xs text-subtle">{t("welcome.note")}</p>
      <HeroButton size="lg" icon={Download} onClick={installer.install}>
        {installer.info?.alreadyInstalled ? t("welcome.update") : t("welcome.install")}
      </HeroButton>
    </div>
  );
}

function Installing({ installer }: { installer: InstallerState }) {
  const { t } = useTranslation("installer");
  const percent = Math.round(installer.progress.percent * 100);
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-[26px] font-semibold tracking-tight">{t("installing.title")}</h1>
      <div className="flex items-end justify-between">
        <p className="text-sm text-muted">{installer.progress.step && t(`steps.${installer.progress.step}`)}</p>
        <p className="font-mono text-3xl font-semibold tabular">{percent}%</p>
      </div>
      <ProgressBar value={installer.progress.percent} className="h-2.5" />
      <p className="text-xs text-subtle">{t("installing.meanwhile")}</p>
    </div>
  );
}

function Done({ installer }: { installer: InstallerState }) {
  const { t } = useTranslation("installer");
  const launch = async () => {
    await installer.launch();
    await appWindow.close();
  };
  return (
    <div className="flex flex-col gap-5">
      <motion.div initial={{ scale: 0.6, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={springSoft}>
        <CheckCircle2 size={48} className="text-success" />
      </motion.div>
      <h1 className="text-[28px] font-semibold tracking-tight">{t("done.title")}</h1>
      <p className="text-sm text-muted">{t("done.description")}</p>
      <HeroButton size="lg" icon={Rocket} onClick={() => void launch()}>
        {t("done.open")}
      </HeroButton>
    </div>
  );
}

function Failed({ installer }: { installer: InstallerState }) {
  const { t } = useTranslation("installer");
  // El motor manda "codigo:detalle"; se muestra el texto traducido y el detalle técnico aparte
  const [code, ...detail] = (installer.error ?? "").split(":");
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-[26px] font-semibold tracking-tight text-danger">{t("failed.title")}</h1>
      <p className="text-sm text-muted">{t(`errors.${code}`, { defaultValue: installer.error })}</p>
      {detail.length > 0 && <p className="font-mono text-xs text-subtle">{detail.join(":")}</p>}
      <Button icon={RotateCcw} onClick={installer.install}>
        {t("failed.retry")}
      </Button>
    </div>
  );
}

/** Barra superior arrastrable con minimizar y cerrar. */
function WindowBar() {
  const { t } = useTranslation("common");
  return (
    <div data-tauri-drag-region className="absolute inset-x-0 top-0 z-20 flex h-10 justify-end">
      <button
        type="button"
        aria-label={t("titleBar.minimize")}
        onClick={() => void appWindow.minimize()}
        className="flex w-12 cursor-pointer items-center justify-center text-muted hover:bg-surface-3 hover:text-fg"
      >
        <Minus size={14} />
      </button>
      <button
        type="button"
        aria-label={t("titleBar.close")}
        onClick={() => void appWindow.close()}
        className="flex w-12 cursor-pointer items-center justify-center text-muted hover:bg-[#e81123] hover:text-white"
      >
        <X size={14} />
      </button>
    </div>
  );
}
