import { Copy, FolderInput, Images, LayoutDashboard, Map, Radar, Sparkles, Wand2, type LucideIcon } from "lucide-react";

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
}

/** Lo que se muestra en el carrusel mientras se instala. */
export const FEATURES: Feature[] = [
  { icon: Radar, title: "Escanea todo en segundos", description: "Lee millones de archivos en paralelo y recuerda el resultado." },
  { icon: Map, title: "Mira dónde está tu espacio", description: "Un mapa en bloques para entrar carpeta por carpeta." },
  { icon: FolderInput, title: "Ordena Descargas en un clic", description: "Imágenes, videos, documentos... cada cosa en su carpeta, con deshacer." },
  { icon: Copy, title: "Encuentra duplicados", description: "Compara el contenido real, no el nombre." },
  { icon: Images, title: "Fotos casi iguales", description: "Detecta ráfagas y la misma foto en otro tamaño." },
  { icon: Sparkles, title: "Libera espacio de verdad", description: "Cachés, temporales, instaladores viejos y dependencias olvidadas." },
  { icon: Wand2, title: "Orden automático", description: "Cada descarga nueva va sola a su lugar." },
  { icon: LayoutDashboard, title: "Todo en un solo lugar", description: "Vista previa, búsqueda con Ctrl+K y atajos de teclado." },
];
