import { motion } from "motion/react";
import { useId, useMemo, useState, type MouseEvent } from "react";
import { useElementSize } from "../../hooks/useElementSize";

export interface ChartPoint {
  x: number;
  y: number;
}

interface AreaChartProps {
  points: ChartPoint[];
  formatX: (x: number) => string;
  formatY: (y: number) => string;
  height?: number;
  /** Nombre de la serie para lectores de pantalla y el tooltip */
  label: string;
}

const PADDING = { top: 14, right: 12, bottom: 22, left: 12 };
const GRID_LINES = 3;

/** Gráfica de área de una sola serie, con cruz y tooltip al pasar el mouse. */
export function AreaChart({ points, formatX, formatY, height = 170, label }: AreaChartProps) {
  const { ref, width } = useElementSize<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const gradientId = useId();

  const geometry = useMemo(() => buildGeometry(points, width, height), [points, width, height]);

  // Busca el punto más cercano al mouse en el eje horizontal
  const onMove = (event: MouseEvent<SVGSVGElement>) => {
    if (!geometry) return;
    const x = event.clientX - event.currentTarget.getBoundingClientRect().left;
    let nearest = 0;
    geometry.coords.forEach((coord, index) => {
      if (Math.abs(coord.x - x) < Math.abs(geometry.coords[nearest].x - x)) nearest = index;
    });
    setHover(nearest);
  };

  const active = hover !== null && geometry ? geometry.coords[hover] : null;

  return (
    <div ref={ref} className="relative w-full" style={{ height }}>
      {geometry && (
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={`${label}: ${points.map((p) => `${formatX(p.x)} ${formatY(p.y)}`).join(", ")}`}
          onMouseMove={onMove}
          onMouseLeave={() => setHover(null)}
          className="overflow-visible"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-accent)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--color-accent)" stopOpacity={0} />
            </linearGradient>
          </defs>

          {geometry.grid.map((y) => (
            <line key={y} x1={PADDING.left} x2={width - PADDING.right} y1={y} y2={y} stroke="var(--color-line)" strokeDasharray="2 4" />
          ))}

          <motion.path
            d={geometry.area}
            fill={`url(#${gradientId})`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
          />
          <motion.path
            d={geometry.line}
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          />

          <text x={PADDING.left} y={height - 4} className="fill-subtle text-[10px]">
            {formatX(points[0].x)}
          </text>
          <text x={width - PADDING.right} y={height - 4} textAnchor="end" className="fill-subtle text-[10px]">
            {formatX(points[points.length - 1].x)}
          </text>

          {active && (
            <g>
              <line x1={active.x} x2={active.x} y1={PADDING.top} y2={height - PADDING.bottom} stroke="var(--color-line-strong)" />
              <circle cx={active.x} cy={active.y} r={5} fill="var(--color-accent)" stroke="var(--color-surface)" strokeWidth={2} />
            </g>
          )}
        </svg>
      )}

      {active && hover !== null && (
        <div
          className="glass-panel pointer-events-none absolute z-10 rounded-xl px-3 py-2 text-xs whitespace-nowrap"
          style={{
            left: Math.min(Math.max(active.x - 70, 0), width - 140),
            top: Math.max(active.y - 58, 0),
          }}
        >
          <p className="text-subtle">{formatX(points[hover].x)}</p>
          <p className="font-mono font-semibold text-fg tabular">{formatY(points[hover].y)}</p>
        </div>
      )}
    </div>
  );
}

function buildGeometry(points: ChartPoint[], width: number, height: number) {
  if (width === 0 || points.length < 2) return null;

  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const [minX, maxX] = [Math.min(...xs), Math.max(...xs)];
  // El eje Y no arranca en cero para que se noten los cambios, pero deja aire arriba y abajo
  const [rawMin, rawMax] = [Math.min(...ys), Math.max(...ys)];
  const margin = (rawMax - rawMin || rawMax || 1) * 0.15;
  const [minY, maxY] = [Math.max(0, rawMin - margin), rawMax + margin];

  const innerWidth = width - PADDING.left - PADDING.right;
  const innerHeight = height - PADDING.top - PADDING.bottom;
  const toX = (x: number) => PADDING.left + ((x - minX) / (maxX - minX || 1)) * innerWidth;
  const toY = (y: number) => PADDING.top + (1 - (y - minY) / (maxY - minY || 1)) * innerHeight;

  const coords = points.map((p) => ({ x: toX(p.x), y: toY(p.y) }));
  const line = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x},${c.y}`).join(" ");
  const bottom = PADDING.top + innerHeight;
  const area = `${line} L${coords[coords.length - 1].x},${bottom} L${coords[0].x},${bottom} Z`;
  const grid = Array.from({ length: GRID_LINES }, (_, i) => PADDING.top + (innerHeight / (GRID_LINES - 1)) * i);

  return { coords, line, area, grid };
}
