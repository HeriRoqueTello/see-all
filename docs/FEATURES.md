# Funcionalidades

Estado de cada funcionalidad y cómo se comporta. Ver `REQUIREMENTS.md` para los requerimientos originales.

## Vista previa y acciones sobre archivos

- Panel lateral de vidrio que se abre con el ícono del ojo, con `Espacio` en las tablas, desde Ctrl+K, el Mapa o el Dashboard.
- Muestra imágenes, videos (con controles), audio, PDF (visor de Edge) y texto o código (primeros 64 KB). Para otros tipos indica que no hay vista previa.
- Detalles: tamaño, fecha de modificación y creación, carpeta con botón para copiar la ruta. En fotos, también fecha de toma, cámara y resolución (EXIF).
- Acciones: **Abrir** (botón principal), mostrar en el Explorador, **Renombrar**, **Mover a…** y Papelera.
- **Mover a…** también está en la barra de selección de las tablas y de Duplicados. Si el destino está en otro disco copia y luego borra el original. Si ya existe un archivo con el mismo nombre agrega "(1)".
- **Renombrar** (también con `F2`) selecciona el nombre sin la extensión y rechaza caracteres inválidos de Windows.
- **Exportar CSV** en Explorar, Pesados y Sin usar: exporta todo lo que cumple los filtros (no solo lo visible), en UTF-8 con BOM para que Excel lea bien los acentos.
- Lo que se mueve o renombra desde la app se actualiza en el índice; si sale de la carpeta escaneada deja de aparecer.

### Atajos de teclado en las tablas

| Tecla | Acción |
|---|---|
| Flechas | Mover el foco |
| `Espacio` | Vista previa |
| `Enter` / doble clic | Abrir |
| `F2` | Renombrar |
| `Supr` | Enviar a la Papelera (lo seleccionado o el elemento con foco) |
| `Ctrl+A` | Seleccionar todo lo cargado |
| `Esc` | Quitar selección |

## Avisos de contexto

Al lado de cada archivo o carpeta aparece un ícono cuando es parte de algo que no conviene borrar a ciegas. Al pasar el mouse (o en la vista previa) se explica qué pasa si se borra.

| Contexto | Riesgo | Ejemplos |
|---|---|---|
| Sistema | Alto | `C:\Windows`, `System Volume Information` |
| Partidas guardadas | Alto | `Saved Games`, `Documents\My Games`, `.minecraft\saves` |
| Juego | Alto | Steam, Epic Games, Riot Games, GOG, Xbox, Ubisoft, EA, Battle.net, Rockstar, Minecraft |
| Desarrollo | Alto | `.git`, discos de Docker y WSL |
| Programa instalado | Alto | `Program Files`, `ProgramData`, `WindowsApps` |
| Herramienta de desarrollo | Medio | `.rustup`, `.cargo`, Android SDK, Conda, extensiones de VS Code |
| Datos de apps | Medio | `AppData` |
| Dependencias | Bajo | `node_modules`, `.venv`, `__pycache__`, cachés de Gradle, Maven y NuGet |
| Celular o nube | Bajo | `CrossDevice` (celular vinculado), OneDrive, Google Drive, iCloud |

- Se ve en la tabla de archivos, la vista previa, las listas de carpetas pesadas y el mapa del disco.
- El diálogo de Papelera lista los contextos de riesgo medio o alto de la selección antes de confirmar.
- La vista previa de un archivo del celular o la nube no se carga sola, porque eso lo descarga.

## Miniaturas

- Las fotos (JPG, PNG, WebP, BMP, GIF) muestran su miniatura en las tablas de archivos, Duplicados y Fotos parecidas. Si no se puede generar, se ve el ícono de su tipo.
- Se generan a pedido, en dos hilos de fondo, giradas según su EXIF.
- Se guardan en un solo archivo (`thumbnails.db`) con tope de 200 MB: las que hace más tiempo no se ven se borran solas. Ajustes > Datos de la app muestra el tamaño y permite vaciarla.
- Nunca se generan para archivos del celular o la nube.

## Búsqueda rápida (Ctrl+K)

- `Ctrl+K` desde cualquier pantalla, o el botón "Buscar…" del menú lateral.
- Busca pantallas por nombre y, si hay un escaneo, los 8 archivos más pesados cuyo nombre coincide (desde 2 letras, incluye ocultos).
- Flechas para moverse, Enter para ir a la pantalla o abrir la vista previa del archivo, Ctrl+Enter para abrir el archivo, Esc para cerrar.

## Escanear (Inicio)

- Lista de discos con espacio usado y libre. La barra se pone ámbar/roja si el disco pasa el 85%.
- Accesos rápidos a las carpetas personales que existan en el equipo.
- "Elegir otra carpeta" abre el selector de Windows.
- Durante el escaneo: radar animado, archivos, tamaño leído, carpetas, archivos por segundo, tiempo y ruta actual. Botón Cancelar.
- Al terminar lleva al Dashboard. Si falla o se cancela muestra un aviso.
- Se saltan `$Recycle.Bin`, `System Volume Information`, `$WinREAgent`, `Config.Msi` y cualquier enlace simbólico o unión (evita ciclos).

## Dashboard

- Espacio ocupado, cantidad de archivos (y cuántos pesan 0 bytes), espacio sin usar hace más de un año e instaladores. Los números suben animados.
- Barra apilada por tipo y leyenda. Clic en un tipo abre Explorar filtrado.
- Top 8 archivos y top 8 carpetas más pesadas. Clic muestra el elemento en el Explorador.

## Mapa del disco

- Treemap: cada bloque ocupa un área proporcional a su tamaño. Carpetas en tonos de marca, archivos con el color de su categoría.
- Clic en una carpeta entra a ella; clic en un archivo lo muestra en el Explorador. Las migas de pan y el botón Subir permiten volver.
- Hasta 80 bloques por nivel; el resto se agrupa en "N elementos más".
- Panel lateral con el total de la carpeta y sus 14 elementos más pesados.
- **Actualizar esta carpeta**: vuelve a leer solo la carpeta que estás viendo y reemplaza esa parte del índice, sin repetir el escaneo completo.

## Explorar

- Búsqueda por nombre. Si se escribe `.pdf` busca por extensión.
- Filtro por una o varias categorías y opción de mostrar archivos ocultos o del sistema (ocultos por defecto).
- Orden por nombre, tipo, fecha y tamaño haciendo clic en el encabezado.
- Doble clic abre el archivo. Al pasar el mouse: abrir, mostrar en el Explorador, enviar a la Papelera.
- Selección múltiple con barra flotante y envío en lote a la Papelera, con confirmación.

## Pesados

- Archivos de más de 100 MB, 500 MB, 1 GB o 5 GB.
- Vista de carpetas: las 60 más pesadas con barra proporcional.

## Sin usar

- Archivos sin usar hace 6 meses, 1, 2 o 3 años, de más pesado a más liviano.
- "Último uso" es el máximo entre modificación y último acceso.

## Duplicados

- Compara el contenido real, no el nombre. Tamaño mínimo: todos, 1 MB, 10 MB o 100 MB (por defecto 1 MB). Ignora ocultos y archivos de 0 bytes.
- Los archivos del celular vinculado y de la nube (OneDrive, Google Drive para escritorio...) quedan afuera, porque compararlos obliga a descargarlos. El interruptor "Incluir celular y nube" los suma y se recuerda.
- Tres etapas para leer lo mínimo: mismo tamaño, mismo inicio y final (16 KB de cada lado), mismo contenido completo con BLAKE3. Los archivos de 32 KB o menos ya se leen completos en la segunda etapa.
- Progreso por etapa (archivos o bytes) y botón Cancelar. La búsqueda sigue aunque cambies de pantalla.
- Resultado: espacio repetido, copias de más y grupos ordenados por espacio desperdiciado (hasta 1.000 grupos, se muestran de a 40).
- En cada grupo la copia más antigua va primero con la etiqueta "Más antiguo".
- "Marcar copias" selecciona todas menos la más antigua de cada grupo, para mandarlas a la Papelera en un paso.

## Fotos parecidas

- Analiza las imágenes del escaneo (JPG, PNG, WebP, BMP, GIF de más de 20 KB; hasta 60.000, las más pesadas primero).
- Mismo interruptor "Incluir celular y nube" que en Duplicados.
- Huella perceptual dHash de 64 bits; dos fotos son parecidas si difieren en 6 bits o menos. Encuentra la misma foto en otro tamaño o formato, ráfagas y ediciones leves.
- En cada grupo la de mayor resolución va primero con "Mejor calidad". "Marcar las de menor calidad" selecciona el resto.
- Progreso, cancelación y la búsqueda sigue aunque cambies de pantalla. Mover a… y Papelera desde la barra de selección.

## Historial de espacio

- Cada escaneo guarda un resumen (total, archivos y las 300 carpetas más pesadas) en `scan-history.json`, hasta 60 por carpeta raíz.
- En el Dashboard, "Evolución del espacio" muestra una gráfica de área con cruz y tooltip, cuánto cambió desde el escaneo anterior y las carpetas que más crecieron o bajaron (priorizando la más específica: si casi todo el crecimiento de una carpeta viene de una subcarpeta, se muestra la subcarpeta).

## Limpieza

- Analiza el último escaneo y agrupa lo que suele sobrar. Se recalcula cada vez que cambia el índice.
- **Archivos temporales**: dentro de la carpeta temporal del sistema, extensiones `.tmp`, `.temp`, `.dmp`, `.chk`, o bloqueos de Office que empiezan con `~$`.
- **Logs viejos**: `.log` sin usar hace más de 30 días.
- **Dependencias y compilados**: `node_modules`, `__pycache__`, `.next`, `.nuxt`, `.gradle`, `.pytest_cache`, `.parcel-cache`, `.turbo`, `.angular` y `target` (solo si tiene `Cargo.toml` al lado), sin uso hace más de 30 días. Si una está dentro de otra solo se cuenta la de afuera.
- **Instaladores viejos**: `.exe`, `.msi`, etc. en Descargas con más de 30 días.
- **Archivos vacíos** (0 bytes, no ocultos) y **carpetas vacías**.
- Cada grupo muestra cuánto pesa y se despliega para ver sus elementos (los 100 más pesados). Se puede marcar un grupo entero o "Marcar todo".
- **Archivos sospechosos**: ejecutables con doble extensión (`factura.pdf.exe`) o salvapantallas `.scr`. Es un aviso de seguridad y no suma al total recuperable.
- Todo va a la Papelera, carpetas incluidas.

### Más allá del escaneo
- **Cachés de aplicaciones** (a pedido): Chrome, Edge, Brave, Firefox, Discord, Slack, VS Code, Spotify, npm, Yarn, pip, Cargo y sombreadores de DirectX/NVIDIA, por perfil. Se mandan a la Papelera; conviene cerrar esas apps antes.
- **Papelera de reciclaje**: tamaño y cantidad, y botón **Vaciar** con confirmación. Es la única acción permanente de la app.
- **Archivos del sistema**: tamaño de `hiberfil.sys`, `pagefile.sys` y `swapfile.sys` con la explicación de cómo reducirlos (por ejemplo `powercfg /h off`). No se tocan desde la app.

## Programas

- Lista de programas instalados (registro de Windows, máquina y usuario), sin componentes del sistema ni actualizaciones.
- Orden por tamaño, nombre o fecha de instalación, y buscador por nombre o fabricante.
- Botones para abrir la carpeta de instalación y **Desinstalar**, que abre el desinstalador oficial del programa tras confirmar. El motor busca el comando en el registro a partir del identificador; la interfaz nunca envía un comando.

## Ordenar carpeta

- Carpeta por defecto: Descargas. Accesos rápidos a Descargas, Escritorio y Documentos, o cualquier otra.
- Por defecto solo mira el primer nivel de la carpeta (los archivos sueltos).
- Carpetas destino: Imágenes, Videos, Audio, Documentos, Hojas y presentaciones, Comprimidos, Instaladores, Código, Fuentes, Otros.
- Opciones:
  - **Subcarpetas por fecha**: usa la fecha de modificación, por ejemplo `Imágenes/2026/12`. Las fotos usan la fecha en que se tomaron (EXIF) si la tienen.
  - **Mover también las carpetas**: las subcarpetas existentes van a `Carpetas`. Las carpetas destino creadas por la app nunca se mueven.
  - **Incluir subcarpetas**: ordena también los archivos que están dentro de subcarpetas (sin entrar en las carpetas de tipo ni en las de reglas). Las subcarpetas que quedan vacías se borran; Deshacer las vuelve a crear. Cada archivo muestra de qué subcarpeta viene.
- **Reglas propias** (Ajustes > Reglas para ordenar): "si el nombre contiene X y la extensión es Y, va a la carpeta Z". Tienen prioridad sobre la carpeta por tipo, se revisan en orden y se pueden activar o desactivar. También las usa el orden automático de Descargas. Si en la vista previa cambias la categoría de un archivo a mano, eso gana sobre la regla.
- Vista previa: tarjetas por destino con cantidad y tamaño, y lista por grupo donde se puede desmarcar un archivo o un grupo entero y cambiar la categoría de cada archivo.
- Si el nombre ya existe en el destino se marca "Se renombrará" y queda como `nombre (1).ext`.
- Se dejan como están: descargas incompletas (`.crdownload`, `.part`, `.partial`, `.download`, `.tmp`, `.opdownload`, `.!ut`), archivos ocultos o del sistema y `desktop.ini`/`thumbs.db`.
- Al aplicar aparece un aviso con botón **Deshacer**. El historial (últimas 50 operaciones) se guarda en `%APPDATA%\com.seeall.app\organize-journal.json` y permite deshacer incluso después de cerrar la app.
- Errores comunes traducidos: archivo abierto en otro programa, acceso denegado.

## Integración con Windows

- **Bandeja del sistema**: ícono con menú "Abrir See All" y "Salir". Con "Seguir en la bandeja al cerrar" (activo por defecto) la X oculta la ventana y la app sigue funcionando; para salir del todo se usa el menú de la bandeja.
- **Iniciar con Windows**: arranca oculto en la bandeja (argumento `--minimized`).
- **Clic derecho del Explorador**: "Analizar con See All" y "Ordenar con See All" en carpetas, y "Analizar esta carpeta con See All" en el fondo de una carpeta abierta. Se guarda en `HKCU\Software\Classes`, sin permisos de administrador. En Windows 11 aparece en "Mostrar más opciones".
- **Instancia única**: si la app ya está abierta, un nuevo pedido (por ejemplo desde el clic derecho) va a la ventana existente.
- **Notificaciones**: aviso cuando un disco pasa el límite (80, 90 o 95%, revisado al iniciar y cada 30 minutos, una vez por disco), y cada archivo que el orden automático mueve mientras la app está en la bandeja.
- **Arrastrar y soltar**: una carpeta sobre la ventana ofrece Escanear u Ordenar; un archivo abre la vista previa.
- **Aviso de escaneo viejo**: si el escaneo guardado tiene más de 3 días aparece un aviso con "Volver a escanear".

## Instalador animado

- Ventana propia sin bordes, con `Aurora` de fondo y un carrusel (React Bits `Carousel`) que muestra las funcionalidades mientras se instala.
- Bienvenida: versión, carpeta de instalación (se puede cambiar) y botón **Instalar** (o **Actualizar** si ya está instalada).
- Instalando: etapa actual, porcentaje grande y barra de progreso.
- Al terminar: **Abrir See All**. Si falla: el motivo y "Intentar de nuevo".
- Instala para el usuario actual, sin permisos de administrador, con accesos directos en el escritorio y el menú Inicio.

## Actualizaciones

- Ajustes > Actualizaciones muestra la versión instalada y el botón **Buscar actualizaciones**.
- Si hay una versión nueva muestra sus notas y **Descargar e instalar** con barra de progreso; al terminar la app se reinicia sola.
- Al abrir la app se revisa en silencio a los pocos segundos y, si hay versión nueva, aparece un aviso con botón "Ver".
- Las versiones vienen de los Releases de GitHub y están firmadas: la app rechaza paquetes que no estén firmados con la clave del proyecto. Cómo publicar: `docs/RELEASING.md`.

## Idiomas

- Español, inglés y portugués (Brasil). Se elige en Ajustes > Apariencia; la primera vez se usa el idioma de Windows.
- Se traduce toda la interfaz, los errores del motor, la bandeja, las notificaciones, el clic derecho del Explorador y el instalador.
- Las carpetas que crea Ordenar usan el idioma activo (`Imágenes`, `Images`, `Imagens`). Las creadas en otro idioma se reconocen igual y no se vuelven a ordenar.
- Fechas, números y tiempos relativos se muestran con el formato de cada idioma.

## Ajustes

- **Apariencia**: tema oscuro o claro. Se aplica al instante y se guarda.
- **Escaneo**: carpetas excluidas, elegidas con el selector de Windows. El escaneo no entra en ellas.
- **Ordenar**:
  - **Ordenar Descargas automáticamente**: vigila Descargas; cuando aparece un archivo nuevo espera a que deje de cambiar de tamaño por 3 segundos y lo mueve a su carpeta. Ignora descargas incompletas y ocultos. Cada movimiento queda en el historial para deshacer y aparece un aviso.
  - **Subcarpetas por fecha por defecto**: se usa en el orden automático y como opción inicial en Ordenar carpeta.
- **Sistema**: bandeja al cerrar, iniciar con Windows, clic derecho del Explorador y avisos de disco lleno.
- Se guarda en `%APPDATA%\com.seeall.app\settings.json`.

## Limitaciones conocidas

- El índice guardado refleja el momento del último escaneo (se puede actualizar una sola carpeta desde el Mapa): cambios hechos fuera de la app (por ejemplo desde el Explorador) no se ven hasta volver a escanear. Lo que se hace desde la app (Papelera, Ordenar, Deshacer) sí se refleja.
- La detección del celular vinculado usa los atributos de marcador de Windows y la carpeta `CrossDevice`. Si Windows muestra el celular de otra forma (por ejemplo MTP sin letra de unidad), esos archivos no entran al escaneo.
- La vista previa de Ordenar no está virtualizada; carpetas con muchos miles de archivos sueltos pueden ir más lentas.
