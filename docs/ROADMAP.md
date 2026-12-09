# Roadmap

Estado: `[x]` hecho, `[~]` en progreso, `[ ]` pendiente.

## Fase 0: Entorno y proyecto
- [x] Instalar Rust (rustup, stable 1.100.1)
- [~] Instalar Visual Studio Build Tools con C++ (necesario para compilar en Windows)
- [~] Estructura Tauri 2 + React + Vite + Tailwind v4
- [x] Documentación base y reglas de trabajo

## Fase 1: Design system
- [ ] Tokens (colores, fuentes, radios, sombras)
- [ ] Componentes base: Button, Card, Badge, Input, Toggle, Segmented, Dialog, Toast, Progress
- [ ] Efectos: CountUp, ShinyText, GradientText, Aurora, SpotlightCard
- [ ] Layout: TitleBar propia, Sidebar, transiciones entre páginas

## Fase 2: Motor de escaneo
- [ ] Escaneo paralelo con progreso y cancelación
- [ ] Índice en memoria, resumen y carpetas más pesadas
- [ ] Consultas con filtros, orden y paginación
- [ ] Discos y carpetas conocidas

## Fase 3: Pantallas principales
- [ ] Inicio (elegir qué escanear, vista de escaneo en vivo)
- [ ] Dashboard
- [ ] Explorar
- [ ] Pesados
- [ ] Sin usar
- [ ] Ordenar carpeta con vista previa, opciones e historial con deshacer

## Fase 4: Visual y limpieza
- [ ] Mapa del disco (treemap, sunburst)
- [ ] Duplicados
- [ ] Limpieza inteligente

## Fase 5: Productividad
- [ ] Búsqueda `Ctrl+K`
- [ ] Índice persistente en SQLite
- [ ] Vigilancia de cambios y orden automático de Descargas

## Fase 6: Pulido y entrega
- [ ] Ajustes (exclusiones, tema, umbrales)
- [ ] Rendimiento con discos grandes
- [ ] Instalador `.msi` / `.exe`
