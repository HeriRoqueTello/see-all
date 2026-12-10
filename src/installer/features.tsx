import type { FeatureVisualId } from "./FeatureVisuals";

interface Feature {
  visual: FeatureVisualId;
  title: string;
  description: string;
}

/** Lo que se muestra en el carrusel mientras se instala. */
export const FEATURES: Feature[] = [
  { visual: "scan", title: "Escanea todo en segundos", description: "Lee millones de archivos en paralelo y recuerda el resultado." },
  { visual: "map", title: "Mira dónde está tu espacio", description: "Un mapa en bloques para entrar carpeta por carpeta." },
  { visual: "organize", title: "Ordena Descargas en un clic", description: "Imágenes, videos, documentos... cada cosa en su carpeta, con deshacer." },
  { visual: "duplicates", title: "Encuentra duplicados", description: "Compara el contenido real, no el nombre." },
  { visual: "similar", title: "Fotos casi iguales", description: "Detecta ráfagas y la misma foto en otro tamaño." },
  { visual: "cleanup", title: "Libera espacio de verdad", description: "Cachés, temporales, instaladores viejos y dependencias olvidadas." },
  { visual: "auto", title: "Orden automático", description: "Cada descarga nueva va sola a su lugar." },
  { visual: "palette", title: "Todo en un solo lugar", description: "Vista previa, búsqueda con Ctrl+K y atajos de teclado." },
];
