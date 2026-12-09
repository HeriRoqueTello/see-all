# Design system

Todo vive en `src/design-system`. Los tokens están en `styles/tokens.css` dentro de `@theme`, así Tailwind genera las utilidades (`bg-surface`, `text-muted`, `border-line`, `text-cat-image`...).

## Principios

- Oscuro por defecto, superficies en capas (`bg` < `surface` < `surface-2` < `surface-3`).
- Un solo color de marca: degradado violeta a cian, usado con moderación (botón principal, indicador activo, brillos).
- Números siempre en Geist Mono con cifras tabulares (`font-mono tabular`).
- Movimiento con resortes suaves; nada dura más de lo necesario. Se respeta "reducir movimiento".

## Temas

El tema se elige en Ajustes y se aplica con `data-theme="light"` en `<html>`. El tema claro redefine los mismos tokens en `tokens.css` (`:root[data-theme="light"]`), así ningún componente necesita saber qué tema está activo. En claro, los colores de categoría y de estado usan tonos más oscuros para tener contraste sobre blanco.

## Tipografía

| Uso | Fuente | Clase |
|---|---|---|
| Interfaz | Geist Variable | `font-sans` (por defecto) |
| Números, rutas, tamaños | Geist Mono Variable | `font-mono tabular` |
| Título de portada | Geist 650, -0.035em | `text-display` |
| Título de página | 28px semibold, -0.03em | en `PageHeader` |
| Eyebrow | 12px, mayúsculas, +0.14em | en `PageHeader` |

## Color

| Token | Valor | Uso |
|---|---|---|
| `bg` | `#07070B` | Fondo de la app |
| `surface` | `#0E0E15` | Tarjetas |
| `surface-2` | `#15151E` | Hover, inputs |
| `surface-3` | `#1C1C27` | Activo, pastillas |
| `line` / `line-strong` | `#23232E` / `#32323F` | Bordes |
| `fg` / `muted` / `subtle` | `#F4F4F7` / `#9A9AAB` / `#6B6B7B` | Texto |
| `accent` / `accent-soft` / `accent-2` | `#8B5CF6` / `#A78BFA` / `#22D3EE` | Marca |
| `success` / `warning` / `danger` | `#34D399` / `#FBBF24` / `#F87171` | Estados |

### Categorías

| Categoría | Token | Color |
|---|---|---|
| Imágenes | `cat-image` | `#F472B6` |
| Videos | `cat-video` | `#A78BFA` |
| Audio | `cat-audio` | `#22D3EE` |
| Documentos | `cat-document` | `#60A5FA` |
| Hojas y presentaciones | `cat-sheet` | `#34D399` |
| Comprimidos | `cat-archive` | `#FBBF24` |
| Instaladores | `cat-installer` | `#FB923C` |
| Código | `cat-code` | `#A3E635` |
| Fuentes | `cat-font` | `#E879F9` |
| Otros | `cat-other` | `#71717A` |
| Carpetas | `cat-folder` | `#94A3B8` |

El nombre, color e ícono de cada categoría salen de un único lugar: `src/shared/lib/categories.ts`.

## Radios y sombras

`radius-sm` 6px · `radius-md` 10px · `radius-lg` 16px · `radius-xl` 24px.
`shadow-card` para tarjetas, `shadow-glow` para el botón principal y acentos.

## Componentes

| Componente | Para qué |
|---|---|
| `Button` | Variantes `primary`, `secondary`, `ghost`, `danger`; tamaños `sm`, `md`, `lg`; ícono y `loading` |
| `Card` | Superficie base; `spotlight` agrega brillo que sigue al mouse; `interactive` agrega hover |
| `Badge` | Etiqueta con `tone` o un `color` propio (categorías) |
| `Input` | Campo con ícono a la izquierda |
| `Toggle` | Interruptor con etiqueta y descripción |
| `SegmentedControl` | Opciones exclusivas con pastilla animada |
| `Checkbox` | Con estado intermedio |
| `ProgressBar` | Barra animada con degradado de marca o color propio |
| `Dialog` | Modal con fondo desenfocado, cierra con Escape |
| `EmptyState` | Estado vacío con ícono, texto y acción |
| `PageHeader` | Eyebrow, título, descripción y acciones |
| `StatCard` | Métrica con ícono de color |
| `Toaster` / `toast` | Avisos `success`, `error`, `info`, con acción opcional (por ejemplo Deshacer) |

## Efectos (estilo React Bits)

| Efecto | Descripción |
|---|---|
| `CountUp` | Número que sube animado; acepta un `format` (bytes, miles) |
| `ShinyText` | Reflejo de luz que recorre el texto |
| `Aurora` | Fondo de luces difusas en movimiento y malla de puntos |
| `Stagger` / `StaggerItem` | Hijos que aparecen en cascada con desenfoque |
| `springSoft`, `springSnappy`, `fadeUpItem`, `staggerContainer` | Presets de `motion` para usar igual en toda la app |
