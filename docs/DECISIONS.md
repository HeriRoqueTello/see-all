# Decisiones

Registro de decisiones técnicas y de diseño. Cada una con fecha, qué se decidió y por qué.

## 2026-12-09 · Tauri 2 en vez de Electron
El motor es Rust nativo y la interfaz es web. El ejecutable pesa unos 10 MB frente a los 150 MB de Electron, y el escaneo corre en Rust sin pasar por Node.

## 2026-12-09 · Walker propio con `rayon` en vez de `jwalk`/`walkdir`
En Windows, `std::fs::DirEntry::metadata()` reutiliza los datos que ya entrega `FindNextFile`, así que no hace una llamada extra al sistema por archivo. Con un walker propio sobre `rayon::scope` cada carpeta se lee en paralelo y se aprovecha esa ventaja.

## 2026-12-09 · Índice en memoria con snapshot en MessagePack (no SQLite)
Las consultas se hacen en memoria con rayon, que es más rápido que SQL para este uso. Para no volver a escanear al abrir la app basta con guardar el índice completo: se usa `rmp-serde` (MessagePack), compacto y estable, escrito primero a un `.tmp` y luego renombrado. SQLite no aporta nada mientras las consultas sigan en memoria. `bincode` se descartó porque su versión 3 ya no se mantiene.

## 2026-12-09 · Módulo workflows
Las operaciones que tocan varios módulos (mover, actualizar índice, guardar snapshot) viven en `workflows.rs`. Los comandos y el orden automático las reutilizan, así no se duplica la coordinación.

## 2026-12-09 · "Último uso" = máximo entre modificación y último acceso
Windows puede tener desactivada la actualización del último acceso. Tomar el máximo de las dos fechas evita marcar como "sin usar" algo que se editó hace poco.

## 2026-12-09 · El organizador recalcula destinos al aplicar
La vista previa y la ejecución usan la misma función de planificación. Al aplicar, el motor vuelve a calcular destinos con lo que el usuario marcó y las categorías que cambió, así no se usan rutas viejas si la carpeta cambió entre la vista previa y el clic.

## 2026-12-09 · Historial de "Ordenar" guardado en JSON
Cada operación se guarda en `journal.json`, en la carpeta de datos de la app, para poder deshacer incluso después de cerrarla.

## 2026-12-09 · Barra de título propia
Ventana sin decoraciones nativas y barra de título dibujada en React para que el diseño sea uniforme. Botones de minimizar, maximizar y cerrar con permisos explícitos en `capabilities/default.json`.

## 2026-12-09 · Navegación por estado en vez de router
Es una app de escritorio con pocas pantallas y sin URLs. Un store (`useNavigation`) con la ruta actual es más simple que un router y permite animar el cambio con `AnimatePresence`.

## 2026-12-09 · Arquitectura por features
`src/design-system` (sin dependencias del proyecto) → `src/shared` (api, stores, componentes comunes) → `src/features/<feature>`. Así lo reutilizable queda en un solo lugar y cada pantalla es independiente.

## 2026-12-09 · React Bits real en vez de efectos propios (reemplaza una decisión anterior)
Al principio los efectos se escribieron a mano imitando React Bits. El usuario pidió usar los componentes reales y no reconstruir lo que ya existe, así que se instalaron con el CLI de shadcn (`@react-bits/<Nombre>-TS-TW`) y se borraron las versiones propias (Aurora, CountUp, ShinyText, Tilt, Orb, Radar). Regla vigente: antes de escribir un efecto, buscarlo en React Bits u otra librería mantenida.

## 2026-12-09 · `motion` se mantiene en la versión 15
El instalador de React Bits bajó `motion` a la 12 porque los componentes declaran esa versión. Se volvió a la 15: la API de `motion/react` que usan es la misma y el chequeo de tipos pasa.

## 2026-12-09 · Ordenar mira el primer nivel salvo que se pida lo contrario
Por defecto Ordenar mueve solo los archivos sueltos, para no desarmar carpetas que el usuario ya organizó (por ejemplo un proyecto descomprimido). "Incluir subcarpetas" es opcional y nunca entra en las carpetas de tipo ni en las de reglas.

## 2026-12-09 · Solo treemap en el mapa del disco
El treemap aprovecha todo el espacio y deja leer nombres y tamaños; el sunburst muestra lo mismo con menos área útil y textos difíciles de leer. Se implementó solo el treemap, con navegación por niveles. El layout lo calcula `d3-hierarchy` y los bloques se animan con `motion`.

## 2026-12-09 · Acciones sobre archivos globales
La vista previa, Renombrar y la Papelera viven en un store (`useFileActions`) y se montan una sola vez (`FileActionsLayer`). Cualquier pantalla las usa con `fileActions.preview(...)`, `fileActions.trash(...)`, sin repetir diálogos.

## 2026-12-09 · Vista previa con el protocolo asset de Tauri
Imágenes, videos, audio y PDF se cargan con `convertFileSrc` (protocolo `asset`, habilitado para todo el disco en `tauri.conf.json`). El PDF lo dibuja el visor integrado de WebView2. El texto lo lee el motor (64 KB) para no cargar archivos enormes.

## 2026-12-09 · Vaciar la Papelera es la única acción permanente
Todo lo demás manda a la Papelera. Vaciarla es lo que realmente libera el espacio, así que se ofrece, pero con un diálogo que dice explícitamente que no se puede deshacer.

## 2026-12-09 · Desinstalar por identificador
`uninstall_program` recibe solo la clave del registro y lee `UninstallString` en el motor. Así la interfaz no puede pedir ejecutar un comando arbitrario.

## 2026-12-09 · Tamaño en disco para comprimidos y dispersos
`size` es el espacio que se libera al borrar. Para archivos con atributo disperso o comprimido se usa `GetCompressedFileSizeW` (una llamada extra solo para esos); el resto usa el tamaño del listado. Un disco de WSL de 50 GB nominales que ocupa 2 GB cuenta 2 GB.

## 2026-12-09 · FileEntry guarda solo la ruta
Antes cada archivo tenía cuatro textos (ruta, nombre, nombre en minúsculas y extensión). Ahora `name()` y `extension()` cortan la ruta, la búsqueda usa `contains_ignore_case` (byte a byte para nombres ASCII, sin crear textos) y el orden usa `cmp_ignore_case`. El JSON para la interfaz y el formato del snapshot no cambian: `Serialize` agrega nombre y extensión, y al leer se descartan con `IgnoredAny`. Guardar cada carpeta una sola vez ahorraría más, pero toca todo el índice: queda como siguiente paso.

## 2026-12-09 · Deshacer a prueba de cortes sin migrar a SQLite
El historial de Ordenar sigue en JSON. Durante cada operación se escribe `organize-in-progress.jsonl` (una línea por archivo movido, forzando la escritura al disco cada 25). Si la app arranca y el archivo existe, la operación se suma al historial. Es más simple que migrar el historial a SQLite y cubre el mismo caso.

## 2026-12-09 · Fotos parecidas: se sigue decodificando la foto completa
Se midieron dos atajos con fotos reales. La miniatura EXIF daba huellas a distancia 7 de la foto completa (el límite para "parecidas" es 6), así que se perderían coincidencias. Decodificar el JPEG a 1/8 con `jpeg-decoder` resultó 3 a 5 veces más lento que la decodificación completa de `image` (zune-jpeg con SIMD). Se mantiene la decodificación completa.

## 2026-12-09 · Hardlinks en Duplicados
Se identifica el archivo físico solo para los candidatos que pasan el hash parcial (pocos), no durante el escaneo: hacerlo para 4 millones de archivos obligaría a abrir cada uno.

## 2026-12-09 · Sin `panic = "abort"`
Abortar ahorra unos KB pero impide atrapar errores inesperados. Se mantiene el desenrollado y se atrapan en las tareas largas, con log.

## 2026-12-09 · Destruir la ventana en la bandeja
Una ventana oculta de WebView2 retiene entre 150 y 400 MB. Se destruye y se recrea al abrir; el motor (índice, vigilante, avisos) no depende de ella.

## 2026-12-09 · SQLite solo para lo que se escribe de a poco
El índice principal sigue en memoria (filtrar y ordenar millones de archivos por cualquier columna es más rápido así). SQLite se usará para Deshacer, historial, miniaturas y cambios incrementales, donde evita reescribir archivos enteros.

## 2026-12-09 · Descartado por costo
Menú contextual nativo de Windows 11 (requiere paquete firmado) y firma de código paga. SmartScreen avisará la primera vez que se abra el instalador.

## 2026-12-09 · Comandos pesados siempre en segundo plano
La app quedaba "sin responder" porque los comandos síncronos de Tauri corren en el hilo de la ventana. Regla: todo comando que pueda tardar es `async` y usa `in_background` o `with_index`.

## 2026-12-09 · Caché de consultas con posiciones
Ordenar 4 millones de archivos en cada página era el cuello de botella del scroll. Se guarda solo la última consulta, como posiciones `u32` (unos 17 MB con 4,4 millones), en vez de copias o referencias. Una sola consulta alcanza porque la interfaz pide páginas de la misma consulta seguidas.

## 2026-12-09 · Celular y nube fuera de las búsquedas por contenido
Comparar un archivo del celular vinculado o de OneDrive obliga a descargarlo: es lento y el usuario no lo espera. Quedan afuera por defecto y un interruptor guardado en los ajustes los incluye. Los escaneos viejos se siguen leyendo porque el campo nuevo tiene `#[serde(default)]`.

## 2026-12-09 · Avisos de contexto en la interfaz
La clasificación de rutas (juegos, desarrollo, sistema...) vive en TypeScript y no en el motor: es una tabla de reglas simple, se evalúa solo para las filas visibles y no hace falta guardarla en el índice ni en el snapshot.

## 2026-12-09 · i18next para los idiomas
Se usa `i18next` con `react-i18next` (estándar en React) en vez de un sistema propio. Un namespace por feature mantiene los JSON chicos y sin conflictos. En el motor alcanza con un catálogo cerrado en Rust, sin dependencias, porque son pocos textos.

## 2026-12-09 · Modo oscuro más claro
El fondo `#07070B` se veía negro plano. Se subió a una paleta índigo pizarra (`#11111C`, superficies `#1A1A29` en adelante) con un fondo base de brillos violeta, cian y rosa debajo de la Aurora. El modo claro no se tocó porque al usuario le gusta como está.

## 2026-12-09 · Fuentes Geist
Geist Variable para la interfaz y Geist Mono para números y rutas, ambas empaquetadas con `@fontsource-variable` para funcionar sin internet.
