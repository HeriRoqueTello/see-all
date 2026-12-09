# Roadmap

Estado: `[x]` hecho, `[~]` en progreso, `[ ]` pendiente.

**Siguiente paso:** probar la app a mano (`pnpm tauri dev`) con un escaneo real y Ordenar en Descargas, ajustar lo visual que haga falta y empezar la fase 4.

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
- [ ] Virtualizar la lista de Ordenar para carpetas enormes
- [ ] Rendimiento con discos grandes
- [ ] Instalador `.msi` / `.exe`
