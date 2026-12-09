# Requerimientos

## Objetivo

Una app de escritorio que lea todos los archivos de la computadora (o de las carpetas que el usuario elija), muestre dónde se va el espacio y ayude a ordenar y limpiar, con una interfaz moderna y animada.

## Funcionales

### Escaneo
- RF-01 Escanear un disco completo o una carpeta elegida.
- RF-02 Mostrar progreso en vivo: archivos leídos, carpetas, bytes, ruta actual y tiempo.
- RF-03 Poder cancelar un escaneo en curso.
- RF-04 Listar los discos con su espacio total y libre.
- RF-05 Accesos rápidos a Descargas, Escritorio, Documentos, Imágenes, Videos y Música.

### Explorar y ordenar
- RF-10 Ver todos los archivos escaneados en una tabla que soporte cientos de miles de filas.
- RF-11 Ordenar por nombre, tamaño, tipo, categoría, fecha de modificación, último acceso y último uso.
- RF-12 Filtrar por texto, categoría, rango de tamaño y antigüedad.
- RF-13 Acciones por archivo: abrir, mostrar en el Explorador, enviar a la Papelera.
- RF-14 Selección múltiple con acciones en lote.

### Archivos pesados
- RF-20 Top de archivos más grandes con umbral configurable (100 MB, 500 MB, 1 GB, 5 GB).
- RF-21 Top de carpetas más pesadas.

### Archivos sin usar
- RF-30 Archivos sin usar hace 6 meses, 1, 2 o 3 años, ordenados por tamaño.
- RF-31 "Último uso" = la fecha más reciente entre modificación y último acceso (Windows a veces no actualiza el último acceso).

### Ordenar carpeta
- RF-40 Elegir una carpeta (por defecto Descargas) y separar sus archivos en subcarpetas por categoría.
- RF-41 Categorías: Imágenes, Videos, Audio, Documentos, Hojas y presentaciones, Comprimidos, Instaladores, Código, Fuentes, Otros.
- RF-42 Vista previa antes de mover: cantidad y tamaño por categoría, lista de archivos.
- RF-43 Poder desmarcar archivos y cambiar la categoría de un archivo antes de aplicar.
- RF-44 Opción de subcarpetas por fecha (`Imágenes/2026/12`).
- RF-45 Nombres repetidos se renombran como `nombre (1).ext`.
- RF-46 Ignorar descargas incompletas (`.crdownload`, `.part`, `.tmp`...) y archivos ocultos o del sistema.
- RF-47 Opción de mover las subcarpetas existentes a `Carpetas`.
- RF-48 Historial de operaciones con **Deshacer**, que sobrevive al cerrar la app.
- RF-49 (Futuro) Modo automático que ordena cada descarga nueva.

### Dashboard
- RF-50 Resumen: total de archivos, tamaño total, tiempo de escaneo.
- RF-51 Espacio por categoría.
- RF-52 Estimación de espacio recuperable (sin usar más de 1 año, instaladores).
- RF-53 Top archivos y carpetas.

### Futuro
- RF-60 Mapa visual del disco (treemap y sunburst).
- RF-61 Duplicados por contenido (tamaño, hash parcial, hash completo con blake3).
- RF-62 Limpieza: temporales, cachés, `node_modules`/`target` viejos, carpetas vacías, archivos de 0 bytes.
- RF-63 Búsqueda global con `Ctrl+K` y filtros tipo `size>1gb type:video`.
- RF-64 Índice persistente en SQLite y vigilancia de cambios en vivo.

## No funcionales

- RNF-01 Escaneo paralelo usando todos los núcleos.
- RNF-02 La interfaz no se congela durante el escaneo (trabajo en hilo aparte, eventos de progreso).
- RNF-03 Nunca borrar de forma permanente por defecto.
- RNF-04 Animaciones fluidas y respeto de "reducir movimiento" del sistema.
- RNF-05 Tema oscuro por defecto, tipografía y colores consistentes (ver `DESIGN_SYSTEM.md`).
- RNF-06 Ejecutable liviano (Tauri, no Electron).
