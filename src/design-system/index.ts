// Componentes propios del design system
export { AnimatedBytes, AnimatedNumber } from "./components/AnimatedValue";
export { Badge } from "./components/Badge";
export { Button } from "./components/Button";
export { Card } from "./components/Card";
export { Checkbox } from "./components/Checkbox";
export { Dialog } from "./components/Dialog";
export { EmptyState } from "./components/EmptyState";
export { HeroButton } from "./components/HeroButton";
export { Input } from "./components/Input";
export { PageHeader } from "./components/PageHeader";
export { ProgressBar } from "./components/ProgressBar";
export { SegmentedControl, type SegmentOption } from "./components/SegmentedControl";
export { Skeleton, SkeletonRows } from "./components/Skeleton";
export { StatCard } from "./components/StatCard";
export { Toaster, toast } from "./components/Toaster";
export { Toggle } from "./components/Toggle";
export { Stagger, StaggerItem } from "./effects/Stagger";

// Componentes de React Bits (https://reactbits.dev), instalados con el CLI de shadcn
export { default as AnimatedList } from "./react-bits/AnimatedList";
export { default as Aurora } from "./react-bits/Aurora";
export { default as BlurText } from "./react-bits/BlurText";
export { default as ClickSpark } from "./react-bits/ClickSpark";
export { default as DecryptedText } from "./react-bits/DecryptedText";
export { default as ElectricBorder } from "./react-bits/ElectricBorder";
export { default as Folder } from "./react-bits/Folder";
export { default as GlareHover } from "./react-bits/GlareHover";
export { default as GradientText } from "./react-bits/GradientText";
export { default as MagicBento, type MagicBentoItem } from "./react-bits/MagicBento";
export { default as Magnet } from "./react-bits/Magnet";
export { default as Orb } from "./react-bits/Orb";
export { default as RotatingText } from "./react-bits/RotatingText";
export { default as ShinyText } from "./react-bits/ShinyText";
export { default as SpotlightCard } from "./react-bits/SpotlightCard";
export { default as StarBorder } from "./react-bits/StarBorder";

export { useThemeMode, type ThemeMode } from "./hooks/useThemeMode";
export { cn } from "./utils/cn";
export * from "./utils/motion";
