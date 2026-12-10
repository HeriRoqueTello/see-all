# Arquitectura

## Vista general

```
┌──────────────────────── Interfaz (React, WebView2) ────────────────────────┐
│  features/*  ──usa──►  shared/*  ──usa──►  design-system/*                 │
│        │                   │                                               │
│        └──── shared/api/commands.ts (invoke + eventos tipados) ────────────┤
└───────────────────────────────────┬────────────────────────────────────────┘
                                    │  IPC de Tauri (JSON)
┌───────────────────────────────────▼──────── Motor (Rust) ──────────────────┐
│  commands/*  ──►  scanner  ──►  index (query, summary, tree, snapshot)     │
│              ──►  workflows ──► organizer (planner, executor, journal)     │
│              ──►  duplicates · cleanup · settings · watcher                │
│              ──►  system (drives, known_folders, file_actions)             │
│  state.rs: AppState { index, settings, journal, watcher, banderas }        │
└────────────────────────────────────────────────────────────────────────────┘
```

Regla de dependencias de la interfaz: `features` puede usar `shared` y `design-system`; `shared` puede usar `design-system`; `design-system` no depende de nada del proyecto. Una feature solo importa de otra a través de un store o función exportada a propósito (por ejemplo `openExplorerWithCategory`).

## Motor (src-tauri/src)

| Módulo | Archivo | Responsabilidad |
|---|---|---|
| raíz | `lib.rs` | Arma la app Tauri, registra plugins, estado y comandos |
| | `model.rs` | `Category`, `FileEntry`, `DirStat`, utilidades de fechas, extensión y atributos ocultos |
| | `error.rs` | `AppError`: error que se serializa como texto para la interfaz |
| | `state.rs` | `AppState`: índice, ajustes, historial, vigilante y banderas. Rutas de archivos de datos y guardado del índice en segundo plano |
| | `settings.rs` | `Settings` guardados en `settings.json` |
| | `workflows.rs` | Operaciones que combinan módulos: ordenar, deshacer y Papelera actualizando y guardando el índice |
| `desktop` | `mod.rs` | Mostrar la ventana, notificaciones y `apply_system_settings` (inicio con Windows, clic derecho, vigilante) |
| | `tray.rs` | Ícono y menú de la bandeja |
| | `launch.rs` | Argumentos `--scan`, `--organize` y `--minimized` |
| | `context_menu.rs` | Entradas del clic derecho en el registro (HKCU) |
| | `disk_monitor.rs` | Revisa los discos cada 30 minutos y avisa si se llenan |
| | `watcher.rs` | Vigila Descargas con `notify` y ordena cada archivo nuevo cuando deja de cambiar |
| `scanner` | `mod.rs` | `scan()`: coordina el recorrido, el hilo de progreso y arma el `Index` |
| | `walker.rs` | Recorrido paralelo con `rayon::scope`, una tarea por carpeta |
| | `aggregate.rs` | Suma tamaños y último uso por carpeta (incluye subcarpetas) |
| `index` | `mod.rs` | `Index`: top carpetas, quitar rutas (también carpetas completas), seguir archivos movidos |
| | `snapshot.rs` | Guarda y carga el índice en MessagePack (`index.msgpack`) |
| | `tree.rs` | Hijos directos de una carpeta para el mapa del disco |
| | `query.rs` | Filtros, orden y paginación en paralelo |
| | `summary.rs` | Resumen para el Dashboard |
| `organizer` | `mod.rs` | Tipos del plan (`PlannedMove`, `GroupStat`, `OrganizePlan`) |
| | `planner.rs` | Clasifica cada elemento y calcula destinos sin mover nada |
| | `executor.rs` | Mueve archivos, crea carpetas y arma el registro para deshacer |
| | `journal.rs` | Historial persistente en JSON y deshacer |
| | `paths.rs` | Nombres libres "foto (1).jpg", creación y limpieza de carpetas |
| `duplicates` | `mod.rs` | Búsqueda en tres etapas: tamaño, hash parcial, hash completo |
| | `hashing.rs` | Hash parcial (inicio y final) y completo con BLAKE3 |
| `cleanup` | `mod.rs` | Arma los grupos de limpieza a partir del índice |
| | `rules.rs` | Reglas: temporales, logs, dependencias de desarrollo, instaladores viejos |
| `system` | `drives.rs` | Lista de discos con `sysinfo` |
| | `known_folders.rs` | Descargas, Escritorio, Documentos, Imágenes, Videos, Música |
| | `file_actions.rs` | Enviar a la Papelera con `trash` |
| `commands` | `scan.rs`, `files.rs`, `organizer.rs`, `duplicates.rs`, `cleanup.rs`, `settings.rs`, `system.rs` | Comandos `#[tauri::command]`, delgados: validan y delegan |

### Comandos expuestos

| Comando | Entrada | Salida |
|---|---|---|
| `start_scan` | `root` | nada, el avance llega por eventos |
| `cancel_scan` | | |
| `get_summary` | | `Summary \| null` |
| `query_files` | `FileQuery` | `FilePage` |
| `top_dirs` | `limit` | `DirStat[]` |
| `dir_children` | `path?` | `TreeLevel` |
| `start_duplicates` | `minSize` | nada, el avance llega por eventos |
| `cancel_duplicates` | | |
| `analyze_cleanup` | | `CleanupReport` |
| `get_settings` | | `Settings` |
| `update_settings` | `Settings` | `Settings` |
| `trash_files` | `paths` | `TrashResult` |
| `open_path`, `reveal_path` | `path` | |
| `organize_preview` | `OrganizeRequest` | `OrganizePlan` |
| `organize_apply` | `OrganizeRequest` con `selection` | `ExecutionResult` |
| `organize_undo` | `id` | `UndoResult` |
| `organize_history` | | `HistoryItem[]` |
| `list_drives` | | `Drive[]` |
| `known_folders` | | `KnownFolder[]` |

### Eventos

| Evento | Payload | Cuándo |
|---|---|---|
| `scan://progress` | `ScanProgress` | Cada 120 ms durante el escaneo |
| `scan://done` | `Summary` | Al terminar |
| `scan://error` | `string` | Si falla o se cancela |
| `duplicates://progress` | `DuplicateProgress` | Cada 150 ms durante la búsqueda |
| `duplicates://done` | `DuplicateReport` | Al terminar |
| `duplicates://error` | `string` | Si falla o se cancela |
| `organizer://auto` | `AutoOrganized` | Cada archivo que el orden automático mueve |
| `app://launch-request` | `LaunchRequest` | Pedido de escanear u ordenar cuando la app ya estaba abierta |

### Archivos de datos

En `%APPDATA%\com.seeall.app\`: `index.msgpack` (último escaneo), `settings.json` (ajustes) y `organize-journal.json` (historial de Ordenar).

### Flujo del escaneo

1. `start_scan` marca `scanning`, lanza un hilo y responde de inmediato.
2. `scanner::scan` crea un `WalkContext` compartido y llama a `walker::walk` dentro de `rayon::scope`. Cada carpeta encontrada se lanza como tarea nueva.
3. Un hilo aparte lee los contadores atómicos y emite `scan://progress`.
4. Al terminar se calculan los totales por carpeta, se guarda el `Index` en `AppState`, se emite `scan://done` con el resumen y se escribe el snapshot en segundo plano.
5. Al abrir la app, `restore_last_index` carga el snapshot y emite `scan://done` para que la interfaz lo muestre.

### Flujo de Ordenar carpeta

1. `organize_preview` llama a `planner::plan` sin `selection`: lee solo el primer nivel de la carpeta, clasifica y calcula destinos únicos.
2. La interfaz deja desmarcar elementos y cambiar categorías.
3. `organize_apply` llama a `workflows::organize`: vuelve a planificar con `selection` (lo marcado y su categoría), ejecuta, guarda el registro en `journal` y actualiza las rutas del índice.
4. `organize_undo` (vía `workflows::undo_organize`) recorre el registro al revés, devuelve cada archivo, borra las carpetas creadas que quedaron vacías y actualiza el índice.
5. El vigilante de Descargas usa el mismo `workflows::organize` con un solo archivo seleccionado.

## Interfaz (src)

```
src/
  main.tsx                    punto de entrada
  app/
    App.tsx                   shell: sidebar, barra de título, páginas con transición
    navigation.ts             rutas, menú y store de navegación
    layout/                   TitleBar, Sidebar, Logo
  design-system/
    styles/                   tokens.css (@theme) y global.css
    components/               primitivas reutilizables
    effects/                  animaciones estilo React Bits
    utils/                    cn y presets de motion
    index.ts                  punto único de importación
  shared/
    api/                      types.ts (espejo de Rust) y commands.ts (invoke tipado)
    store/scanStore.ts        estado del escaneo y resumen
    hooks/                    useSelection, useDebouncedValue, useKnownFolders
    lib/                      format, categories, knownFolders, pickFolder
    components/               Page, RequireScan, CategoryIcon, CategoryChips, DirectoryList
    components/file-table/    tabla virtualizada reutilizable
  features/
    home/                     elegir qué escanear y progreso en vivo
    dashboard/                resumen
    map/                      treemap navegable
    duplicates/               búsqueda de duplicados (+ duplicatesStore)
    cleanup/                  limpieza inteligente
    command-palette/          paleta Ctrl+K
    settings/                 ajustes
    explorer/                 búsqueda y filtros (+ explorerStore)
    heavy/                    pesados
    unused/                   sin usar
    organizer/                ordenar carpeta (hook, lógica pura y componentes)
```

### Estado

- `useScanStore` (zustand): estado del escaneo, progreso, resumen y `revision`. `revision` sube cada vez que el índice cambia y hace que las tablas recarguen.
- `useNavigation`: ruta actual. La navegación es por estado, sin router, porque es una app de escritorio con pocas pantallas.
- `useExplorerFilters`: filtros de Explorar, para que el Dashboard pueda abrirlo ya filtrado.
- `useSettingsStore`: ajustes del usuario; aplica el tema al documento.
- `useDuplicatesStore`: estado de la búsqueda de duplicados, vive fuera de la pantalla para que siga al navegar.
- `usePalette`: si la paleta Ctrl+K está abierta.
- El resto del estado es local de cada feature (por ejemplo `useOrganizer`).

### Tabla de archivos

`shared/components/file-table` es el componente más reutilizado. Recibe filtros y opciones; maneja sola la consulta paginada (`useFileQuery`), el orden, la selección (`useSelection`), la barra de selección y el diálogo de Papelera. Usa `@tanstack/react-virtual`, así que solo dibuja las filas visibles.

## Hilos y rendimiento

- **Ningún trabajo pesado en el hilo de la ventana.** En Tauri los comandos que no son `async` corren en el hilo principal: si tardan, Windows marca la ventana como "sin responder". Todo comando que lee el índice, toca disco o el registro es `async` y usa `commands::in_background` (o `with_index`, que además abre el índice para leer). Solo quedan síncronos los instantáneos (abrir, mostrar en carpeta, cancelar).
- **Caché de consultas.** `Index::query` guarda la última consulta (sin la página) como posiciones `u32` ya filtradas y ordenadas (4 bytes por archivo). Pedir otra página es solo recortar ese vector. Se vacía en `after_change`, que llaman todos los métodos que modifican el índice.
- **Escaneo**: recorrido paralelo con rayon y avance limitado a un evento cada 150 ms.
- **Duplicados**: tamaño, después inicio y final, después contenido completo; así casi nunca se lee un archivo entero.
- **Archivos en línea**: el escáner marca `online` con los atributos de marcador de Windows (`OFFLINE`, `RECALL_ON_OPEN`, `RECALL_ON_DATA_ACCESS`) y la carpeta `CrossDevice`. Leerlos los descarga, así que las búsquedas por contenido los saltean salvo que `include_online_files` esté activo.

## Prioridad, memoria y ventana

- `system::priority::configure_worker_pool` arma el pool global de rayon con `núcleos - 2` hilos (mínimo 2). Cada hilo, y los hilos de escaneo y de tareas largas, entran en `THREAD_MODE_BACKGROUND_BEGIN`, que baja a la vez la prioridad de CPU, disco y memoria.
- `mimalloc` es el administrador de memoria global (`#[global_allocator]` en `lib.rs`).
- La ventana principal tiene `create: false`. `desktop::show_main_window` la crea desde la configuración cuando hace falta. Cerrarla con "cerrar a la bandeja" la destruye; `RunEvent::ExitRequested` sin código evita que la app termine. "Salir" de la bandeja usa `app.exit(0)` y sí cierra.
- Lo que estaba corriendo en la interfaz (por ejemplo una búsqueda de duplicados) se pierde si se cierra la ventana; el índice vive en el motor y se recupera al abrirla.

## Discos mecánicos

`system::drive_kind::is_rotational` consulta una vez por unidad `IOCTL_STORAGE_QUERY_PROPERTY` (`StorageDeviceSeekPenaltyProperty`, sin permisos de administrador) y lo recuerda. `par_filter_map_by_drive` separa el trabajo: lo de SSD va al pool general y lo de discos mecánicos a un pool de 2 hilos, ordenado por ruta. Lo usan los hashes de Duplicados y las huellas de Fotos parecidas. El escaneo no lo usa porque leer carpetas es mucho más liviano que leer contenido.

## Seguridad al borrar

`system::is_protected` bloquea en el motor (no solo en la interfaz) raíces de disco, `SystemRoot`, `Program Files`, `ProgramData`, carpetas especiales de la raíz y la carpeta del usuario en sí. Lo usan la Papelera, mover, renombrar y el planificador de Ordenar.

## Memoria del índice

`FileEntry` guarda `path`, tamaño, tres fechas, categoría y dos banderas. Nombre y extensión salen de la ruta (`name()`, `extension()`, `has_extension()`); no hay campos derivados que recalcular al mover o cargar. Para comparar sin mayúsculas usar `model::contains_ignore_case` y `model::cmp_ignore_case`, nunca `to_lowercase()` por archivo.

## Ordenar a prueba de cortes

`workflows::organize` abre un `PendingOperation` antes de mover y `executor::execute` le avisa cada movimiento. Al guardar la entrada en el historial, el registro se borra. `Journal::load` llama a `pending::recover`: si quedó un registro, lo convierte en una entrada (sin las carpetas creadas, que quedan vacías al deshacer).

## Miniaturas

- `thumbnails::serve` atiende el protocolo `thumb` (`convertFileSrc(ruta, "thumb")` en la interfaz) con un grupo propio de 2 hilos en modo de fondo. Responde bytes JPEG directo, sin JSON.
- `ThumbnailCache` (SQLite en `thumbnails.db`, modo WAL) guarda cada miniatura con la clave `ruta|tamaño|modificado`, así un archivo cambiado genera una nueva. Al pasar 200 MB borra las menos usadas hasta el 80%.
- En la interfaz, `FileThumbnail` muestra la miniatura o el `CategoryIcon` si no corresponde o falla.

## Errores y logs

- `jobs::spawn_job` y el hilo de escaneo envuelven el trabajo en `catch_unwind`: un error inesperado emite `<tarea>://error` y libera la bandera de "corriendo".
- `logging::init` escribe `logs/see-all.<fecha>.log` en la carpeta de datos, con rotación diaria y cinco archivos como máximo, y registra cada error inesperado. Usar `tracing::warn!` o `tracing::error!`, nunca `eprintln!`.

## Avisos de contexto

`src/shared/lib/pathContext.ts` clasifica una ruta con una tabla de reglas en orden (la primera que coincide gana, así Steam dentro de Program Files cuenta como juego). Es una función pura y barata: se evalúa en cada fila sin guardar nada. Los componentes `PathContextIcon`, `PathContextBadge` y `PathContextNotice` (en `src/shared/components/PathContextBadge.tsx`) muestran el resultado. Para reconocer algo nuevo basta con agregar una regla y sus textos en `common.json`.

## Rendimiento medido

Escaneo de la carpeta del usuario en el equipo de desarrollo (2026-12-09, build release):

| Medida | Valor |
|---|---|
| Archivos | 4.402.710 |
| Carpetas | 529.154 |
| Tamaño | 418 GB |
| Tiempo de escaneo | 106 s (unos 41.000 archivos por segundo) |
| Tiempo del resumen del Dashboard | 0,15 s |

Para repetirlo: `cd src-tauri; cargo test --release --lib -- --ignored --nocapture scan_user_profile`.

Pendiente de optimizar: con millones de archivos cada `FileEntry` guarda ruta, nombre y extensión como `String` separados, así que el índice ocupa bastante memoria. Una mejora posible es guardar la ruta una sola vez y derivar nombre y extensión.

## Instalador animado (`installer/`)

Una segunda app Tauri, chica, que reemplaza la experiencia del instalador clásico:

- **Motor** (`installer/src-tauri`): `build.rs` busca el instalador NSIS ya compilado de la app (`src-tauri/target/release/bundle/nsis/See All_<versión>_x64-setup.exe`) y lo mete dentro del ejecutable con `include_bytes!`. Al instalar lo escribe en la carpeta temporal y lo ejecuta en silencio (`/S /D=<carpeta>`). Así la desinstalación desde Windows, los accesos directos y las actualizaciones siguen funcionando igual que con NSIS.
- **Progreso**: NSIS no informa avance en modo silencioso, así que el porcentaje avanza por etapas y se acerca al 90% con el tiempo hasta que NSIS termina.
- **Interfaz** (`installer.html` + `src/installer/`): misma build de Vite que la app (segunda entrada), reutiliza el design system y React Bits: `Aurora` de fondo, `Carousel` con las funcionalidades, `BlurText`, `ShinyText`, `HeroButton` y `ClickSpark`.
- **Compilar**: primero la app (`pnpm tauri build`), después `cd installer; ../node_modules/.bin/tauri build --no-bundle`. El resultado es un solo `see-all-setup.exe` en `installer/src-tauri/target/release/`.

## Idiomas (español, inglés, portugués)

**Interfaz**: `i18next` + `react-i18next`.
- `src/i18n/index.ts` configura i18next, detecta el idioma del sistema y expone `setLanguage`, `currentLocale` e `i18n`.
- Los textos viven en `src/i18n/locales/<idioma>/<namespace>.json`. Hay un namespace por feature (`home`, `dashboard`, `organizer`...) y `common` para lo compartido. Los archivos se cargan solos con `import.meta.glob`: agregar un JSON nuevo registra el namespace.
- En componentes: `const { t } = useTranslation("organizer")`. Fuera de React (stores, helpers): `i18n.t("organizer:clave")`.
- Plurales con los sufijos de i18next `_one` y `_other`; textos con partes resaltadas con `<Trans>` y `<strong>` en el JSON.
- Etiquetas que viven en constantes (categorías, menú, carpetas personales, grupos de limpieza) usan *getters* que leen el idioma al momento de usarse.
- Fechas, números y tiempos relativos usan `Intl` con el locale del idioma (`es-ES`, `en-US`, `pt-BR`).
- Al cambiar de idioma la app se vuelve a montar (`key={i18n.language}` en `main.tsx`) para que todo se actualice.
- El idioma se guarda en `settings.json` (`language`). La primera vez está vacío y la interfaz guarda el del sistema.

**Motor**: `src-tauri/src/i18n.rs` tiene un catálogo cerrado (`Msg`) en los tres idiomas para errores, bandeja, notificaciones, clic derecho del Explorador y nombres de carpetas destino. El idioma se fija al cargar los ajustes y al cambiarlos (se rearma el menú de la bandeja y se reescribe el clic derecho). El organizador reserva las carpetas de tipo en los tres idiomas para no reordenarlas si cambia el idioma.

**Instalador**: usa los mismos archivos de idioma (namespace `installer`). Su motor envía códigos de etapa y de error (`preparing`, `incomplete`...) que la interfaz traduce.

Regla para textos nuevos: nunca escribir texto visible directamente en un componente; agregar la clave en los tres JSON del namespace.
