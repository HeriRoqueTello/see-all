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
- [x] Modo de fondo de Windows, núcleos reservados y mimalloc
- [x] Papelera en lote y lectura secuencial en hashes
- [x] Bloqueo de carpetas del sistema en el motor
- [x] Errores inesperados atrapados y logs con rotación
- [x] Ventana destruida en la bandeja, inicio con Windows liviano
- [x] Aviso de apps abiertas antes de limpiar cachés

## Fase 10: Memoria, datos y fotos (lo hecho salió en la 0.4.0)
- [x] Índice más liviano: cada archivo guarda solo su ruta (nombre, extensión y minúsculas se calculan)
- [ ] Índice compacto: cada carpeta guardada una sola vez (siguiente paso de memoria)
- [x] Deshacer a prueba de cortes (registro de la operación en curso)
- [x] SQLite para la caché de miniaturas
- [x] Miniaturas en Fotos parecidas, Duplicados y tablas de archivos (caché SQLite con tope de 200 MB)
- [x] Tamaño real en disco (comprimidos y dispersos)
- [x] Fotos parecidas: miniatura EXIF y decodificación a escala medidas y descartadas (ver DECISIONS)
- [ ] Fotos parecidas con BK-Tree (solo si hace falta con más de 60.000 fotos)
- [x] Hardlinks fuera de Duplicados
- [x] Pantallas cargadas a pedido

## Fase 11: Escaneo turbo (próxima versión)
- [x] Detectar disco mecánico o SSD y leer los mecánicos con dos hilos en orden de carpeta (Duplicados y Fotos parecidas)
- [ ] Escaneo turbo NTFS con ayudante de administrador y advertencia
- [ ] Actualización rápida por cambios (USN Journal)
