# Roadmap

Estado: `[x]` hecho, `[~]` en progreso, `[ ]` pendiente.

**Siguiente paso:** el usuario prueba la versión 0.2.0. Pendientes que necesitan decisiones del usuario: integración con Google Drive (credenciales OAuth propias) y actualizaciones automáticas desde GitHub (repositorio y claves de firma).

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

## Fase 7: Comodidad y pulido (versión 0.2.0)
- [x] Interfaz con vidrio, formas suaves y componentes reales de React Bits
- [x] Vista previa con Abrir, Renombrar, Mover a…, exportar CSV y atajos de teclado
- [x] Bandeja, inicio con Windows, clic derecho del Explorador, notificaciones, arrastrar y soltar
- [x] Limpieza a fondo: cachés, Papelera, archivos del sistema, sospechosos, programas instalados
- [x] Historial de espacio, comparación entre escaneos, fotos parecidas, EXIF
- [x] Ordenar con reglas propias y subcarpetas
- [x] Reescaneo de una carpeta

## Fase 8: Nube y actualizaciones
- [ ] Google Drive: ver uso, archivos pesados y duplicados en Drive, subir respaldos (necesita credenciales OAuth del usuario)
- [x] Actualizador desde GitHub Releases con botón "Buscar actualizaciones" (falta cargar los secretos en GitHub, ver RELEASING)
- [x] Instalador propio animado con carrusel de funcionalidades
- [x] Idiomas: español, inglés y portugués (interfaz, motor e instalador)
- [x] README en inglés y portugués y archivos de comunidad de GitHub
- [x] Licencia MIT (React Bits con su propia licencia)

## Fase 9: Rendimiento y seguridad al borrar (versión 0.4.0)
- [x] Comandos pesados fuera del hilo de la ventana (se acabó el "sin responder")
- [x] Caché de la última consulta del Explorador
- [x] Archivos del celular y la nube fuera de Duplicados y Fotos parecidas, con opción para incluirlos
- [x] Avisos de juegos, desarrollo, sistema y programas en tablas, vista previa, listas, mapa y Papelera
- [ ] Bajar la memoria del índice con millones de archivos (rutas compartidas por carpeta)
