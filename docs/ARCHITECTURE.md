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
│  commands/*  ──►  scanner  ──►  index (query, summary)                     │
│              ──►  organizer (planner, executor, journal)                   │
│              ──►  system (drives, known_folders, file_actions)             │
│  state.rs: AppState { index, journal, flags de escaneo }                   │
└────────────────────────────────────────────────────────────────────────────┘
```

Regla de dependencias de la interfaz: `features` puede usar `shared` y `design-system`; `shared` puede usar `design-system`; `design-system` no depende de nada del proyecto. Una feature solo importa de otra a través de un store o función exportada a propósito (por ejemplo `openExplorerWithCategory`).

## Motor (src-tauri/src)

| Módulo | Archivo | Responsabilidad |
|---|---|---|
| raíz | `lib.rs` | Arma la app Tauri, registra plugins, estado y comandos |
| | `model.rs` | `Category`, `FileEntry`, `DirStat`, utilidades de fechas, extensión y atributos ocultos |
| | `error.rs` | `AppError`: error que se serializa como texto para la interfaz |
| | `state.rs` | `AppState`: índice en memoria, historial y banderas del escaneo |
| `scanner` | `mod.rs` | `scan()`: coordina el recorrido, el hilo de progreso y arma el `Index` |
| | `walker.rs` | Recorrido paralelo con `rayon::scope`, una tarea por carpeta |
| | `aggregate.rs` | Suma tamaños por carpeta (incluye subcarpetas) y devuelve las más pesadas |
| `index` | `mod.rs` | `Index` y operaciones simples (quitar rutas, top carpetas) |
| | `query.rs` | Filtros, orden y paginación en paralelo |
| | `summary.rs` | Resumen para el Dashboard |
| `organizer` | `mod.rs` | Tipos del plan (`PlannedMove`, `GroupStat`, `OrganizePlan`) |
| | `planner.rs` | Clasifica cada elemento y calcula destinos sin mover nada |
| | `executor.rs` | Mueve archivos, crea carpetas y arma el registro para deshacer |
| | `journal.rs` | Historial persistente en JSON y deshacer |
| | `paths.rs` | Nombres libres "foto (1).jpg", creación y limpieza de carpetas |
| `system` | `drives.rs` | Lista de discos con `sysinfo` |
| | `known_folders.rs` | Descargas, Escritorio, Documentos, Imágenes, Videos, Música |
| | `file_actions.rs` | Enviar a la Papelera con `trash` |
| `commands` | `scan.rs`, `files.rs`, `organizer.rs`, `system.rs` | Comandos `#[tauri::command]`, delgados: validan y delegan |

### Comandos expuestos

| Comando | Entrada | Salida |
|---|---|---|
| `start_scan` | `root` | nada, el avance llega por eventos |
| `cancel_scan` | | |
| `get_summary` | | `Summary \| null` |
| `query_files` | `FileQuery` | `FilePage` |
| `top_dirs` | `limit` | `DirStat[]` |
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

### Flujo del escaneo

1. `start_scan` marca `scanning`, lanza un hilo y responde de inmediato.
2. `scanner::scan` crea un `WalkContext` compartido y llama a `walker::walk` dentro de `rayon::scope`. Cada carpeta encontrada se lanza como tarea nueva.
3. Un hilo aparte lee los contadores atómicos y emite `scan://progress`.
4. Al terminar se calculan las carpetas más pesadas, se guarda el `Index` en `AppState` y se emite `scan://done` con el resumen.

### Flujo de Ordenar carpeta

1. `organize_preview` llama a `planner::plan` sin `selection`: lee solo el primer nivel de la carpeta, clasifica y calcula destinos únicos.
2. La interfaz deja desmarcar elementos y cambiar categorías.
3. `organize_apply` vuelve a planificar con `selection` (lo marcado y su categoría), ejecuta con `executor::execute` y guarda el registro en `journal`.
4. `organize_undo` recorre el registro al revés, devuelve cada archivo y borra las carpetas creadas que quedaron vacías.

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
    explorer/                 búsqueda y filtros (+ explorerStore)
    heavy/                    pesados
    unused/                   sin usar
    organizer/                ordenar carpeta (hook, lógica pura y componentes)
```

### Estado

- `useScanStore` (zustand): estado del escaneo, progreso, resumen y `revision`. `revision` sube cada vez que el índice cambia y hace que las tablas recarguen.
- `useNavigation`: ruta actual. La navegación es por estado, sin router, porque es una app de escritorio con pocas pantallas.
- `useExplorerFilters`: filtros de Explorar, para que el Dashboard pueda abrirlo ya filtrado.
- El resto del estado es local de cada feature (por ejemplo `useOrganizer`).

### Tabla de archivos

`shared/components/file-table` es el componente más reutilizado. Recibe filtros y opciones; maneja sola la consulta paginada (`useFileQuery`), el orden, la selección (`useSelection`), la barra de selección y el diálogo de Papelera. Usa `@tanstack/react-virtual`, así que solo dibuja las filas visibles.
