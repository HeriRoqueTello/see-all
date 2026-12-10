/** Qué tipo de cosa hay detrás de una ruta, para avisar antes de borrar algo delicado. */
export type PathContextKind =
  | "system"
  | "gameSave"
  | "game"
  | "devCritical"
  | "program"
  | "devRegenerable"
  | "devTool"
  | "appData"
  | "online";

/** Cuánto se rompe si se borra: alto (deja de funcionar o se pierde), medio (hay que reinstalar) o bajo. */
export type PathRisk = "high" | "medium" | "low";

export interface PathContext {
  kind: PathContextKind;
  risk: PathRisk;
  /** Launcher o herramienta reconocida, por ejemplo "Steam" o "npm" */
  source?: string;
}

interface Rule {
  kind: PathContextKind;
  /** Fragmentos de ruta en minúsculas, rodeados de barras invertidas */
  patterns: string[];
  source?: string;
}

const RISK: Record<PathContextKind, PathRisk> = {
  system: "high",
  gameSave: "high",
  game: "high",
  devCritical: "high",
  program: "high",
  devRegenerable: "low",
  devTool: "medium",
  appData: "medium",
  online: "low",
};

// El orden importa: gana la primera regla que coincide (Steam vive dentro de Program Files)
const RULES: Rule[] = [
  { kind: "system", patterns: ["\\windows\\", "\\system volume information\\", "\\$recycle.bin\\", "\\recovery\\"] },
  { kind: "gameSave", patterns: ["\\saved games\\", "\\my games\\", "\\documents\\my games\\"] },
  { kind: "gameSave", patterns: ["\\.minecraft\\saves\\"], source: "Minecraft" },
  { kind: "game", patterns: ["\\steamapps\\", "\\steam\\"], source: "Steam" },
  { kind: "game", patterns: ["\\epic games\\"], source: "Epic Games" },
  { kind: "game", patterns: ["\\riot games\\"], source: "Riot Games" },
  { kind: "game", patterns: ["\\gog galaxy\\", "\\gog games\\"], source: "GOG" },
  { kind: "game", patterns: ["\\xboxgames\\"], source: "Xbox" },
  { kind: "game", patterns: ["\\ubisoft\\", "\\ubisoft game launcher\\"], source: "Ubisoft" },
  { kind: "game", patterns: ["\\ea games\\", "\\electronic arts\\"], source: "EA" },
  { kind: "game", patterns: ["\\battle.net\\", "\\blizzard entertainment\\"], source: "Battle.net" },
  { kind: "game", patterns: ["\\rockstar games\\"], source: "Rockstar" },
  { kind: "game", patterns: ["\\.minecraft\\"], source: "Minecraft" },
  { kind: "devCritical", patterns: ["\\.git\\"], source: "Git" },
  { kind: "devCritical", patterns: ["\\docker\\wsl\\", "\\docker desktop\\"], source: "Docker" },
  { kind: "devCritical", patterns: ["\\wsl\\", "\\canonicalgrouplimited."], source: "WSL" },
  { kind: "program", patterns: ["\\program files\\", "\\program files (x86)\\", "\\programdata\\", "\\windowsapps\\"] },
  { kind: "devRegenerable", patterns: ["\\node_modules\\", "\\.pnpm-store\\", "\\.npm\\"], source: "npm" },
  { kind: "devRegenerable", patterns: ["\\__pycache__\\", "\\.venv\\", "\\venv\\"], source: "Python" },
  { kind: "devRegenerable", patterns: ["\\.gradle\\caches\\", "\\.m2\\repository\\"], source: "Java" },
  { kind: "devRegenerable", patterns: ["\\.nuget\\packages\\"], source: ".NET" },
  { kind: "devTool", patterns: ["\\.rustup\\", "\\.cargo\\"], source: "Rust" },
  { kind: "devTool", patterns: ["\\android\\sdk\\", "\\.android\\"], source: "Android SDK" },
  { kind: "devTool", patterns: ["\\anaconda3\\", "\\miniconda3\\"], source: "Conda" },
  { kind: "devTool", patterns: ["\\.vscode\\extensions\\"], source: "VS Code" },
  { kind: "devTool", patterns: ["\\.gradle\\", "\\.m2\\"], source: "Java" },
  { kind: "appData", patterns: ["\\appdata\\"] },
  { kind: "online", patterns: ["\\crossdevice\\", "\\onedrive\\", "\\google drive\\", "\\icloud drive\\"] },
];

/**
 * Reconoce si una ruta es parte de un juego, de un proyecto o herramienta de desarrollo,
 * del sistema o de un programa. `online` marca archivos que viven en el celular o la nube.
 */
export function detectPathContext(path: string, online = false): PathContext | null {
  const normalized = `\\${path.toLowerCase().replaceAll("/", "\\")}\\`;
  const rule = RULES.find((candidate) => candidate.patterns.some((pattern) => normalized.includes(pattern)));
  if (rule) return { kind: rule.kind, risk: RISK[rule.kind], source: rule.source };
  return online ? { kind: "online", risk: RISK.online } : null;
}

/** Contextos delicados (riesgo medio o alto) de una lista de rutas, sin repetir. */
export function riskyContexts(items: { path: string; online?: boolean }[]): PathContext[] {
  const found = new Map<string, PathContext>();
  for (const item of items) {
    const context = detectPathContext(item.path, item.online);
    if (context && context.risk !== "low") found.set(`${context.kind}:${context.source ?? ""}`, context);
  }
  return [...found.values()];
}
