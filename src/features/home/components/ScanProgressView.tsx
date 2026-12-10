import { motion } from "motion/react";
import { Square } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button, Card, DecryptedText, Orb, ShinyText, useThemeMode } from "@/design-system";
import { formatBytes, formatDuration, formatNumber } from "@/shared/lib/format";
import { useScanStore } from "@/shared/store/scanStore";

const ORB_COLORS = ["#8b5cf6", "#22d3ee", "#db2777"];

/** Pantalla que se ve mientras el escaneo está en curso. */
export function ScanProgressView() {
  const { t } = useTranslation("home");
  const theme = useThemeMode();
  const progress = useScanStore((state) => state.progress);
  const target = useScanStore((state) => state.target);
  const cancelScan = useScanStore((state) => state.cancelScan);

  const elapsedSeconds = Math.max((progress?.elapsedMs ?? 0) / 1000, 0.001);
  const filesPerSecond = (progress?.files ?? 0) / elapsedSeconds;

  return (
    <div className="flex flex-col items-center gap-10 pt-6">
      <div className="size-56">
        <Orb colors={ORB_COLORS} forceHoverState hoverIntensity={0.6} speed={1.6} clickPulse />
      </div>

      <div className="text-center">
        <h1 className="text-display">
          <ShinyText text={t("scanning.title")} color={theme === "light" ? "#14141c" : "#f4f4f7"} shineColor={theme === "light" ? "#8b5cf6" : "#ffffff"} speed={2.4} />
        </h1>
        {target && (
          <p className="mt-3 font-mono text-sm text-muted">
            <DecryptedText text={target} animateOn="view" sequential speed={40} />
          </p>
        )}
      </div>

      <div className="grid w-full max-w-3xl grid-cols-3 gap-4">
        <LiveStat label={t("scanning.files")} value={formatNumber(progress?.files ?? 0)} />
        <LiveStat label={t("scanning.bytes")} value={formatBytes(progress?.bytes ?? 0)} />
        <LiveStat label={t("scanning.dirs")} value={formatNumber(progress?.dirs ?? 0)} />
      </div>

      <div className="w-full max-w-3xl">
        <div className="flex justify-between text-xs text-subtle">
          <span>{t("scanning.perSecond", { rate: formatNumber(filesPerSecond) })}</span>
          <span>{formatDuration(progress?.elapsedMs ?? 0)}</span>
        </div>
        <p className="mt-2 truncate rounded-md border border-line bg-surface px-3 py-2 font-mono text-[11px] text-muted">
          {progress?.current || t("scanning.preparing")}
        </p>
      </div>

      <Button variant="secondary" icon={Square} onClick={() => void cancelScan()}>
        {t("common:common.cancel")}
      </Button>
    </div>
  );
}

function LiveStat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="text-center">
      <p className="text-xs text-muted">{label}</p>
      <motion.p
        key={value}
        initial={{ opacity: 0.6 }}
        animate={{ opacity: 1 }}
        className="mt-2 font-mono text-2xl font-semibold tabular"
      >
        {value}
      </motion.p>
    </Card>
  );
}
