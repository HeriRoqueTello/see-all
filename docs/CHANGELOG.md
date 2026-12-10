# Changelog

## 0.5.0 (en preparación)

### Cambiado
- Duplicados y Fotos parecidas detectan los discos mecánicos y los leen con dos hilos y en orden de carpeta, para que el cabezal no salte (los SSD siguen usando todos los hilos).
- Cada pantalla se carga recién cuando se abre: la app arranca con menos código.
- Miniaturas de fotos en las tablas de archivos, Duplicados y Fotos parecidas. Fotos parecidas ya no carga cada foto en tamaño completo.
- El índice ocupa bastante menos RAM: cada archivo guarda solo su ruta y el nombre, la extensión y la búsqueda sin mayúsculas se calculan al vuelo (unos 180 bytes menos por archivo, cerca de 800 MB menos con 4,4 millones).
- Los archivos comprimidos por NTFS y los dispersos (discos de Docker y WSL) cuentan lo que ocupan de verdad en el disco, no su tamaño nominal.
- Ordenar anota cada archivo apenas lo mueve: si la app se cierra o se corta la luz a mitad, al volver a abrir la operación aparece en el historial y se puede deshacer.
- Ajustes > Datos de la app muestra cuánto ocupan las miniaturas y permite vaciarlas.
- Duplicados ya no muestra hardlinks (el mismo archivo físico enlazado desde varias carpetas, como hace pnpm) como copias.

## 0.4.0 (2026-12-09)

### Cambiado
- Escaneo, hashes y búsquedas corren en modo de fondo de Windows (baja prioridad de CPU, disco y memoria) y dejan dos núcleos libres: Windows no se frena mientras See All trabaja.
- Administrador de memoria `mimalloc`.
- La Papelera recibe todo en una sola operación de Windows.
- Al calcular BLAKE3 se lee de corrido sin llenar la caché del sistema.
- Cerrar a la bandeja destruye la ventana (libera cientos de MB); al iniciar con Windows no se crea hasta que se abre. La primera revisión de disco espera un minuto.
- La ventana ya no queda "sin responder": todos los comandos que leen el índice, mueven archivos, leen la Papelera o tocan el registro corren en un hilo aparte.
- El Explorador guarda la última consulta ya filtrada y ordenada: al hacer scroll las páginas siguientes salen al instante en vez de volver a ordenar millones de archivos.
- Duplicados y Fotos parecidas ya no leen los archivos del celular vinculado ni de la nube, salvo que se active "Incluir celular y nube" (se guarda en los ajustes).

### Agregado
- Avisos de contexto en archivos y carpetas: juegos (Steam, Epic, Riot, GOG, Xbox, Ubisoft, EA, Battle.net, Rockstar, Minecraft), partidas guardadas, desarrollo, herramientas, sistema, programas, datos de apps y celular o nube. Explican qué pasa si se borra y cómo liberar espacio bien.
- El diálogo de Papelera advierte cuando la selección incluye algo delicado.
- La vista previa de archivos del celular o la nube espera a que el usuario pida cargarla.
- El motor se niega a borrar, mover, renombrar u ordenar carpetas del sistema, de programas, raíces de disco y la carpeta del usuario.
- Los errores inesperados en escaneos y búsquedas se avisan y liberan la tarea en vez de dejarla trabada.
- Logs diarios con rotación (máximo cinco) en la carpeta de datos de la app.
- Limpieza avisa cuando la app dueña de una caché está abierta.

## 0.3.0 (2026-12-09)

Primera versión publicada con actualizaciones automáticas. Incluye todo lo de las secciones de abajo: idiomas, modo oscuro renovado, instalador animado con ilustraciones y archivos de comunidad. Licencia MIT.

## 2026-12-09 (cuarta parte)

### Agregado
- Idiomas: español, inglés y portugués en la interfaz, el motor y el instalador, con selector en Ajustes.
- Ilustraciones animadas en el carrusel del instalador.
- README en inglés y portugués con banner propio, y archivos de comunidad: SECURITY, CONTRIBUTING, CODE_OF_CONDUCT, plantillas de issues y PR, Dependabot.

### Cambiado
- Modo oscuro más claro, con superficies índigo pizarra y fondo con brillos.

### Agregado (antes)
- Actualizaciones desde GitHub Releases: botón en Ajustes, revisión al abrir y reinicio automático.
- Flujo de GitHub Actions que compila, firma y publica cada versión al subir una etiqueta `vX.Y.Z`.
- Guía `docs/RELEASING.md`.
- Instalador animado propio con carrusel de funcionalidades, publicado en cada release.
- README para la portada del repositorio.

## 2026-12-09 (tercera parte)

### Agregado
- Interfaz más pulida: vidrio, formas de píldora y squircle, bordes iluminados, inclinación 3D, esferas de luz, fondo vivo y esqueletos de carga.
- Panel de vista previa con botón Abrir, Renombrar, Mover a… y Papelera.
- Mover a… (también entre discos) y Renombrar desde las tablas.
- Exportar a CSV desde Explorar, Pesados y Sin usar.
- Atajos de teclado en las tablas.
- Bandeja del sistema, inicio con Windows, clic derecho del Explorador, instancia única y notificaciones de disco lleno.
- Arrastrar y soltar carpetas o archivos sobre la ventana.
- Aviso cuando el escaneo guardado tiene más de 3 días.
- Limpieza: cachés de aplicaciones, vaciar la Papelera, archivos del sistema y archivos sospechosos.
- Pantalla Programas con desinstalación.
- Menú lateral agrupado en secciones.
- React Bits instalado: Aurora, Orb, BlurText, RotatingText, ShinyText, DecryptedText, CountUp, GradientText, SpotlightCard, MagicBento, Magnet, GlareHover, StarBorder, Folder, AnimatedList, ElectricBorder y ClickSpark. Se quitaron los efectos hechos a mano.
- Reescaneo de una sola carpeta desde el Mapa del disco.
- Ordenar carpeta: reglas propias y opción de incluir subcarpetas.
- Pantalla Fotos parecidas (dHash) y datos EXIF en la vista previa; Ordenar usa la fecha de toma de las fotos.
- Historial de escaneos con gráfica de evolución y carpetas que más cambiaron.
- Dashboard rediseñado con MagicBento y tarjeta de evolución del espacio.

## 2026-12-09 (segunda parte)

### Agregado
- El último escaneo se guarda en disco (`index.msgpack`) y se carga solo al abrir la app.
- Ajustes persistentes en `settings.json` con carpetas excluidas del escaneo.
- Después de Ordenar o Deshacer, el índice sigue a los archivos movidos sin volver a escanear.
- Enviar a la Papelera acepta carpetas y quita del índice todo lo que tenían dentro.
- El escaneo registra carpetas vacías y la fecha de último uso más reciente de cada carpeta.
- Instaladores de Windows `.msi` y `.exe`.
- Vista previa de Ordenar por tandas de 100 filas por grupo.
- Pantalla Ajustes: tema claro u oscuro, carpetas excluidas del escaneo, orden automático de Descargas y fecha por defecto.
- Orden automático de Descargas: vigila la carpeta y mueve cada archivo nuevo cuando termina de bajarse.
- Paleta de búsqueda `Ctrl+K` para saltar a pantallas y encontrar archivos.
- Pantalla Mapa del disco: treemap animado y navegable por carpetas.
- Pantalla Limpieza: temporales, logs viejos, dependencias abandonadas, instaladores viejos, archivos y carpetas vacías.
- Pantalla Duplicados: búsqueda por contenido en tres etapas con BLAKE3, progreso, cancelación y marcado rápido de copias.

## 2026-12-09

### Agregado
- Documentación: `CLAUDE.md`, requerimientos, roadmap, decisiones, setup, arquitectura, funcionalidades y design system.
- Motor en Rust:
  - Escaneo paralelo con progreso por eventos y cancelación.
  - Índice en memoria con filtros, orden, paginación y resumen.
  - Carpetas más pesadas (tamaño acumulado con subcarpetas).
  - Organizador con vista previa, subcarpetas por fecha, nombres sin conflicto, historial en JSON y deshacer.
  - Papelera, abrir, mostrar en el Explorador, discos y carpetas personales.
  - 7 tests unitarios y de integración.
- Interfaz:
  - Design system con tokens, 13 componentes base y efectos animados.
  - Barra de título propia, sidebar animada, transiciones entre pantallas.
  - Tabla de archivos virtualizada reutilizable con selección múltiple.
  - Pantallas: Inicio, Dashboard, Explorar, Pesados, Sin usar y Ordenar carpeta.
- Logo e íconos de la app.

### Entorno
- Rust stable 1.100.1 y Visual Studio Build Tools 2022 con C++ instalados.
