# Design system

Todo vive en `src/design-system`. Los tokens están en `styles/tokens.css` dentro de `@theme`, así Tailwind genera las utilidades (`bg-surface`, `text-muted`, `border-line`, `text-cat-image`...).

## Principios

- Oscuro por defecto, superficies en capas (`bg` < `surface` < `surface-2` < `surface-3`).
- **Vidrio**: casi todo panel es `glass-panel` (fondo translúcido con degradado, desenfoque y reflejo arriba) sobre un fondo vivo (aurora, halo que sigue al mouse y grano).
- **Formas suaves**: botones, inputs, chips y controles en píldora (`rounded-full`); tarjetas con radio grande; íconos en forma de "squircle" (`rounded-[35%]`).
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
| `bg` | `#11111C` | Fondo de la app (oscuro) |
| `surface` | `#1A1A29` | Tarjetas |
| `surface-2` | `#22223A` | Hover, inputs |
| `surface-3` | `#2B2B46` | Activo, pastillas |
| `line` / `line-strong` | `#2F2F48` / `#40405E` | Bordes |
| `fg` / `muted` / `subtle` | `#F4F4F7` / `#A8A8C0` / `#7A7A96` | Texto |
| `--backdrop-base` | brillos violeta, cian y rosa | Fondo debajo de la Aurora en oscuro; `none` en claro |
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

`radius-sm` 8px · `radius-md` 12px · `radius-lg` 20px · `radius-xl` 28px.

### Utilidades propias (`global.css`)

| Utilidad | Efecto |
|---|---|
| `glass-panel` | Panel de vidrio con degradado, desenfoque, borde sutil y reflejo superior |
| `glass` | Vidrio simple para barras flotantes |
| `gradient-border` | Borde de 1px con degradado; se cambia con la variable `--border-gradient` |
| `shine-on-hover` | Reflejo que cruza el elemento al pasar el mouse (botón principal) |
| `noise` | Grano fino en SVG para que los degradados no se vean planos |
| `text-gradient` | Texto con el degradado de marca |
| `tabular` | Cifras de ancho fijo |
`shadow-card` para tarjetas, `shadow-glow` para el botón principal y acentos.

## Componentes

| Componente | Para qué |
|---|---|
| `Button` | Píldora con variantes `primary` (degradado con reflejo), `secondary` (vidrio), `ghost`, `danger`; crece al pasar el mouse y se hunde al hacer clic |
| `Card` | Vidrio por defecto (`variant="solid"` para opaco); `spotlight` agrega resplandor interior y borde que se ilumina cerca del mouse; `interactive` se eleva al pasar el mouse |
| `Skeleton` / `SkeletonRows` | Bloques con brillo para estados de carga |
| `Badge` | Etiqueta con `tone` o un `color` propio (categorías) |
| `Input` | Campo con ícono a la izquierda |
| `Toggle` | Interruptor con etiqueta y descripción |
| `SegmentedControl` | Opciones exclusivas con pastilla animada |
| `Checkbox` | Redondeado, con la marca dibujada por animación de trazo y estado intermedio |
| `ProgressBar` | Barra animada con degradado de marca o color propio |
| `Dialog` | Modal con fondo desenfocado, cierra con Escape |
| `EmptyState` | Estado vacío con ícono, texto y acción |
| `PageHeader` | Eyebrow, título, descripción y acciones |
| `StatCard` | Métrica con ícono de color |
| `Toaster` / `toast` | Avisos `success`, `error`, `info`, con acción opcional (por ejemplo Deshacer) |

## React Bits

Los efectos y animaciones vienen de [React Bits](https://reactbits.dev), en su variante TypeScript + Tailwind, instalados con el CLI de shadcn. Los archivos quedan en `src/design-system/react-bits/` y se exportan desde `src/design-system/index.ts`. No se escriben versiones propias de algo que React Bits ya tiene.

```powershell
npx shadcn@latest add @react-bits/<Componente>-TS-TW --yes
```

`components.json` (en la raíz) apunta los alias a `src/design-system/react-bits` y no toca los estilos globales. Licencia: MIT + Commons Clause (uso libre en la app; no se pueden revender los componentes por separado).

| Componente | Dónde se usa |
|---|---|
| `Aurora` | Fondo de toda la app (`Backdrop`), más intenso durante el escaneo |
| `Orb` | Portada y pantalla de escaneo |
| `BlurText` + `RotatingText` | Título de la portada ("Ve todo. Ordena todo / tus fotos / ...") |
| `ShinyText` | Título "Leyendo tus archivos" |
| `DecryptedText` | Ruta que se está escaneando |
| `CountUp` | Números animados, vía `AnimatedNumber` y `AnimatedBytes` (adaptadores que eligen la unidad) |
| `GradientText` | Total recuperable en Limpieza |
| `SpotlightCard` | `Card` con `spotlight` |
| `MagicBento` | Grilla principal del Dashboard |
| `Magnet` | Tarjetas de disco y `StatCard` |
| `GlareHover` | Accesos rápidos a carpetas en la portada |
| `StarBorder` | `HeroButton`, el botón principal de Ordenar y Duplicados |
| `Folder` | Una carpeta animada por destino en Ordenar carpeta |
| `AnimatedList` | Archivos más pesados en el Dashboard |
| `ElectricBorder` | Zona de arrastrar y soltar |
| `ClickSpark` | Chispas al hacer clic en toda el área principal |

Los componentes que reciben `theme` usan `useThemeMode()`, que lee `data-theme` de `<html>`. Los que dibujan en canvas necesitan colores reales: `resolveCssColor()` convierte `var(--color-x)` al color del tema activo.

### Animaciones propias que quedan

Solo presets de `motion` para el design system (`springSoft`, `springSnappy`, `fadeUpItem`, `staggerContainer`, `Stagger`), que no son componentes de React Bits sino configuración de la librería.
