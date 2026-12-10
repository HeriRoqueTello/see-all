# See All

App de escritorio para leer, analizar, ordenar y limpiar los archivos de la computadora.
Motor en **Rust** (Tauri 2) e interfaz en **React + TypeScript** con un design system propio y animaciones estilo React Bits.

Idioma del proyecto: **español** (interfaz, documentación y commits).

## Estado actual (2026-12-10, versión 0.4.0 lista, falta publicar la etiqueta)

Fases 0 a 9 completas. De la fase 10 (memoria, datos y fotos) está hecho todo salvo guardar cada carpeta una sola vez en el índice; de la fase 11 (escaneo turbo) está hecha la detección de discos mecánicos. Falta el escaneo turbo NTFS con ayudante de administrador y la actualización por USN Journal (necesitan que el usuario acepte UAC para probarlos). Compila sin warnings, `pnpm typecheck` limpio y 39 tests en Rust pasan (3 opcionales con `--ignored`). Google Drive sigue esperando credenciales OAuth del usuario.

Documentos: `docs/REQUIREMENTS.md`, `docs/FEATURES.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `docs/DECISIONS.md`, `docs/SETUP.md`, `docs/CHANGELOG.md`.

## Antes de empezar cualquier sesión

1. Lee `docs/ROADMAP.md` para saber en qué fase va el proyecto y qué sigue.
2. Lee `docs/CHANGELOG.md` para ver lo último que se hizo.
3. Revisa `docs/DECISIONS.md` antes de cambiar algo de arquitectura o estilo.

## Reglas de trabajo (obligatorias)

- **Documentar todo en Markdown.** Cada cambio actualiza `docs/ROADMAP.md` (estado) y `docs/CHANGELOG.md`. Decisiones nuevas van a `docs/DECISIONS.md`. Funcionalidades nuevas se describen en `docs/FEATURES.md`.
- **Un commit por cada paso**, formato Conventional Commits (`feat(scope): ...`, `fix: ...`, `docs: ...`, `chore: ...`, `refactor: ...`, `style: ...`).
  - El cuerpo del commit lista los cambios con guiones `- `.
  - **Nunca** agregar `Co-Authored-By` ni ninguna firma de Claude.
- **Nada de guiones largos (—)** en código, comentarios, docs ni commits. Usar comas, dos puntos o paréntesis.
- **Código y nombres de archivos en inglés** (variables, funciones, tipos, carpetas).
- **Comentarios en español**, solo para explicar qué hace el código. Sin referencias a requerimientos, fases ni notas raras.
- Textos de la interfaz y documentación en español.
- **No reconstruir lo que ya existe**: efectos y animaciones con [React Bits](https://reactbits.dev) (`npx shadcn@latest add @react-bits/<Nombre>-TS-TW --yes`, quedan en `src/design-system/react-bits`). Para otras necesidades, preferir una librería mantenida antes que código propio.
- **Idiomas**: ningún texto visible se escribe directo en un componente. Se agrega la clave en `src/i18n/locales/{es,en,pt}/<namespace>.json` y se usa `t(...)`. Textos del motor en `src-tauri/src/i18n.rs`. Ver `docs/ARCHITECTURE.md`.
- **Componentes reutilizables**: lo visual base vive en `src/design-system`, lo compartido entre pantallas en `src/shared`. Nunca duplicar la misma UI en dos features.
- **Arquitectura por dominio**: Rust separado en módulos (`scanner`, `index`, `organizer`, `system`, `commands`); React separado por features (`src/features/<feature>`).
- **Buenas prácticas y clean code**: funciones y módulos pequeños con una sola responsabilidad, nombres claros, sin código muerto, tipos explícitos en los límites (comandos Rust y API de la interfaz).
- Nunca borrar archivos del usuario de forma permanente: siempre a la Papelera.
- **Nada pesado en el hilo de la ventana**: todo comando de Tauri que pueda tardar es `async` y usa `commands::in_background` o `with_index`.

## Stack

| Capa | Tecnología |
|---|---|
| Escritorio | Tauri 2 |
| Motor | Rust: `rayon` (escaneo paralelo), `trash`, `sysinfo`, `chrono`, `parking_lot` |
| Motor (extra) | `blake3` (duplicados), `notify` (vigilar Descargas), `rmp-serde` (snapshot del índice) |
| Interfaz | React 19, TypeScript, Vite, Tailwind CSS v4, `d3-hierarchy` (treemap) |
| Animación | `motion` (Framer Motion) + componentes propios estilo React Bits |
| Estado | `zustand` |
| Listas | `@tanstack/react-virtual` |
| Íconos | `lucide-react` |
| Fuentes | Geist Variable y Geist Mono Variable (`@fontsource-variable`) |

Versiones instaladas: React 19.3, Vite 8.4, TypeScript 7.0, Tailwind 4.3, motion 15, Tauri 2.13.

## Notas del entorno

- Si `cargo` no se reconoce en la terminal, agregar `%USERPROFILE%\.cargo\bin` al PATH (o abrir una terminal nueva).
- No tomar capturas de pantalla completa: el usuario puede estar usando el equipo para otras cosas.

## Comandos

```powershell
pnpm install          # dependencias de la interfaz
pnpm tauri dev        # abre la app en modo desarrollo
pnpm tauri build      # genera el instalador en src-tauri/target/release/bundle
pnpm build            # compila solo la interfaz (chequeo de tipos)
pnpm typecheck        # chequeo de tipos de la interfaz
cd src-tauri; cargo check   # chequeo rápido del motor Rust
cd src-tauri; cargo test --lib   # tests del motor
```

Requisitos de Windows: ver `docs/SETUP.md`. Publicar versiones: ver `docs/RELEASING.md`.

Repositorio: https://github.com/HeriRoqueTello/see-all (público). La clave privada de firma vive en `%USERPROFILE%\.tauri\see-all.key` y nunca se sube.

## Estructura

```
see-all/
  CLAUDE.md              contexto para sesiones nuevas
  docs/                  documentación del proyecto
  src/                   interfaz React
    app/                 shell, navegación, TitleBar, Sidebar
    design-system/       tokens, componentes base y efectos (sin dependencias del proyecto)
    shared/              api tipada, stores, hooks, utilidades, tabla de archivos
    features/            una carpeta por pantalla (home, dashboard, map, explorer, heavy, unused, duplicates, cleanup, organizer, settings, command-palette)
  src-tauri/             motor Rust y configuración de Tauri
    src/scanner/         recorrido paralelo y carpetas pesadas
    src/index/           consultas y resumen
    src/organizer/       planificar, ejecutar, historial y deshacer
    src/duplicates/      búsqueda de duplicados con BLAKE3
    src/cleanup/         reglas de limpieza
    src/system/          discos, carpetas personales, Papelera
    src/commands/        comandos de Tauri
    src/workflows.rs     operaciones que combinan módulos y mantienen el índice al día
    src/watcher.rs       orden automático de Descargas
```

Detalle completo en `docs/ARCHITECTURE.md`.
