import { hierarchy, treemap, treemapSquarify } from "d3-hierarchy";
import { AnimatePresence, motion } from "motion/react";
import { useMemo } from "react";
import type { TreeNode } from "@/shared/api/types";
import { useElementSize } from "@/shared/hooks/useElementSize";
import { CATEGORY_META } from "@/shared/lib/categories";
import { formatBytes } from "@/shared/lib/format";

/** Tonos para las carpetas, se reparten en orden para distinguir bloques vecinos. */
const FOLDER_TONES = ["#8b5cf6", "#22d3ee", "#f472b6", "#60a5fa", "#34d399", "#fbbf24", "#a78bfa", "#fb923c"];
const REST_COLOR = "#52525b";
const MIN_LABEL_WIDTH = 70;
const MIN_LABEL_HEIGHT = 34;

interface TreemapProps {
  nodes: TreeNode[];
  onOpen: (node: TreeNode) => void;
}

interface Tile {
  node: TreeNode;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
}

/** Mapa de bloques: el área de cada bloque es proporcional a su tamaño. */
export function Treemap({ nodes, onOpen }: TreemapProps) {
  const { ref, width, height } = useElementSize<HTMLDivElement>();
  const tiles = useMemo(() => layout(nodes, width, height), [nodes, width, height]);

  return (
    <div ref={ref} className="relative h-full w-full overflow-hidden rounded-lg">
      <AnimatePresence>
        {tiles.map((tile) => (
          <TreemapTile key={tile.node.path} tile={tile} onOpen={onOpen} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function TreemapTile({ tile, onOpen }: { tile: Tile; onOpen: (node: TreeNode) => void }) {
  const { node, color } = tile;
  const showLabel = tile.width > MIN_LABEL_WIDTH && tile.height > MIN_LABEL_HEIGHT;

  return (
    <motion.button
      type="button"
      title={`${node.name} · ${formatBytes(node.size)}`}
      onClick={() => onOpen(node)}
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1, x: tile.x, y: tile.y, width: tile.width, height: tile.height }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ type: "spring", stiffness: 220, damping: 28 }}
      className="group absolute top-0 left-0 cursor-pointer overflow-hidden rounded-md border text-left transition-[filter] hover:brightness-125"
      style={{
        borderColor: `color-mix(in srgb, ${color} 45%, transparent)`,
        background: `linear-gradient(140deg, color-mix(in srgb, ${color} 32%, transparent), color-mix(in srgb, ${color} 12%, transparent))`,
      }}
    >
      {showLabel && (
        <div className="p-2 leading-tight">
          <p className="truncate text-xs font-semibold text-fg">{node.name}</p>
          <p className="font-mono text-[11px] text-muted tabular">{formatBytes(node.size)}</p>
        </div>
      )}
    </motion.button>
  );
}

function layout(nodes: TreeNode[], width: number, height: number): Tile[] {
  if (width === 0 || height === 0 || nodes.length === 0) return [];

  const root = hierarchy<{ children?: TreeNode[] } | TreeNode>({ children: nodes })
    .sum((datum) => ("size" in datum ? datum.size : 0))
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));

  treemap<{ children?: TreeNode[] } | TreeNode>()
    .tile(treemapSquarify)
    .size([width, height])
    .paddingInner(4)
    .round(true)(root);

  let folderIndex = 0;
  return root.leaves().map((leaf) => {
    const node = leaf.data as TreeNode;
    const rect = leaf as unknown as { x0: number; y0: number; x1: number; y1: number };
    return {
      node,
      x: rect.x0,
      y: rect.y0,
      width: rect.x1 - rect.x0,
      height: rect.y1 - rect.y0,
      color: tileColor(node, () => FOLDER_TONES[folderIndex++ % FOLDER_TONES.length]),
    };
  });
}

function tileColor(node: TreeNode, nextFolderTone: () => string): string {
  if (node.isRest) return REST_COLOR;
  if (node.category) return CATEGORY_META[node.category].color;
  return nextFolderTone();
}
