# Roadmap

Estado: `[x]` hecho, `[~]` en progreso, `[ ]` pendiente.

**Siguiente paso:** probar la app a mano (instalador o `pnpm tauri dev`) con un escaneo real, Ordenar en Descargas y el tema claro, y ajustar lo que haga falta.

## Fase 0: Entorno y proyecto
- [x] Instalar Rust (rustup, stable 1.100.1)
- [x] Instalar Visual Studio Build Tools 2022 con C++ y Windows 11 SDK
- [x] Estructura Tauri 2 + React + Vite + Tailwind v4
- [x] Documentación base y reglas de trabajo
- [x] Íconos de la app generados desde `src-tauri/icons/logo.svg`

## Fase 1: Design system
- [x] Tokens (colores, fuentes, radios, sombras, animaciones)
- [x] Componentes base: Button, Card, Badge, Input, Toggle, SegmentedControl, Checkbox, Dialog, Toaster, ProgressBar, EmptyState, PageHeader, StatCard
- [x] Efectos: CountUp, ShinyText, Aurora, Stagger, spotlight en Card
- [x] Layout: barra de título propia, Sidebar animada, transiciones entre páginas

## Fase 2: Motor de escaneo
- [x] Escaneo paralelo con progreso y cancelación
- [x] Índice en memoria, resumen y carpetas más pesadas
- [x] Consultas con filtros, orden y paginación
- [x] Discos y carpetas conocidas
- [x] Tests: clasificación, escaneo, planificación, aplicar y deshacer

## Fase 3: Pantallas principales
- [x] Inicio (elegir qué escanear, vista de escaneo en vivo)
- [x] Dashboard
- [x] Explorar
- [x] Pesados
- [x] Sin usar
- [x] Ordenar carpeta con vista previa, opciones e historial con deshacer
- [ ] Prueba manual completa en la app y ajustes visuales

## Fase 4: Visual y limpieza
- [x] Mapa del disco (treemap navegable; sunburst descartado, ver DECISIONS)
- [x] Duplicados (tamaño, hash parcial, blake3)
- [x] Limpieza inteligente (temporales, logs, node_modules/target viejos, instaladores, vacíos)

## Fase 5: Productividad
- [x] Búsqueda `Ctrl+K`
- [x] Índice persistente (snapshot MessagePack en vez de SQLite, ver DECISIONS)
- [x] Orden automático de Descargas (vigilancia con notify)
- [x] Actualizar el índice después de Ordenar sin volver a escanear

## Fase 6: Pulido y entrega
- [x] Ajustes (tema claro/oscuro, exclusiones, orden automático, fecha por defecto)
- [x] Lista de Ordenar por tandas de 100 filas para carpetas enormes
- [x] Medir rendimiento con un disco grande real (4,4 M archivos en 106 s, ver ARCHITECTURE)
- [ ] Reducir memoria del índice con millones de archivos
- [x] Instalador `.msi` (3.7 MB) y `.exe` (2.6 MB) con `pnpm tauri build`
