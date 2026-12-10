import CountUp from "../react-bits/CountUp";

const BYTE_UNITS = ["B", "KB", "MB", "GB", "TB", "PB"];

interface AnimatedNumberProps {
  value: number;
  className?: string;
}

/** Cantidad que sube animada con el CountUp de React Bits, con separador de miles. */
export function AnimatedNumber({ value, className }: AnimatedNumberProps) {
  return <CountUp to={Math.round(value)} separator="." duration={1.1} className={className} />;
}

interface AnimatedBytesProps {
  bytes: number;
  className?: string;
}

/** Tamaño que sube animado. Elige la unidad (KB, MB, GB...) y anima solo el número. */
export function AnimatedBytes({ bytes, className }: AnimatedBytesProps) {
  const exponent = bytes > 0 ? Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), BYTE_UNITS.length - 1) : 0;
  const value = bytes / 1024 ** exponent;
  const decimals = exponent === 0 || value >= 100 ? 0 : 1;

  return (
    <CountUp
      to={Number(value.toFixed(decimals))}
      decimals={decimals}
      suffix={` ${BYTE_UNITS[exponent]}`}
      duration={1.1}
      className={className}
    />
  );
}
