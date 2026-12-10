<div align="center">

<img src="docs/assets/banner.svg" alt="See All: tus archivos, en orden" width="100%" />

<br />
<br />

<a href="https://github.com/HeriRoqueTello/see-all/releases/latest"><img src="https://img.shields.io/github/v/release/HeriRoqueTello/see-all?style=for-the-badge&color=8b5cf6&label=versión" alt="Última versión" /></a>
<a href="https://github.com/HeriRoqueTello/see-all/releases"><img src="https://img.shields.io/github/downloads/HeriRoqueTello/see-all/total?style=for-the-badge&color=22d3ee&label=descargas" alt="Descargas" /></a>
<a href="https://github.com/HeriRoqueTello/see-all/actions/workflows/release.yml"><img src="https://img.shields.io/github/actions/workflow/status/HeriRoqueTello/see-all/release.yml?style=for-the-badge&label=build" alt="Estado del build" /></a>
<img src="https://img.shields.io/badge/Windows-10%20%7C%2011-0078D4?style=for-the-badge&logo=windows11&logoColor=white" alt="Windows 10 y 11" />

<img src="https://img.shields.io/badge/license-MIT-22d3ee?style=for-the-badge" alt="MIT" />

<br />

<img src="https://img.shields.io/badge/Rust-000000?style=flat-square&logo=rust&logoColor=white" alt="Rust" />
<img src="https://img.shields.io/badge/Tauri_2-24C8D8?style=flat-square&logo=tauri&logoColor=white" alt="Tauri 2" />
<img src="https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
<img src="https://img.shields.io/badge/Tailwind_v4-0F172A?style=flat-square&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS v4" />
<img src="https://img.shields.io/badge/React_Bits-8B5CF6?style=flat-square&logo=react&logoColor=white" alt="React Bits" />

<h3>
  <a href="https://github.com/HeriRoqueTello/see-all/releases/latest">Descargar</a>
  ·
  <a href="#-funcionalidades">Funcionalidades</a>
  ·
  <a href="#-desarrollo">Desarrollo</a>
  ·
  <a href="docs">Documentación</a>
</h3>

🌐 **Español** · [English](README.en.md) · [Português](README.pt.md)

</div>

---

**See All** es una app de escritorio para Windows que lee todos tus archivos, te muestra dónde se va el espacio y te ayuda a **ordenar** y **limpiar** tu computadora. El motor está escrito en **Rust** y escanea millones de archivos en paralelo; la interfaz es **React** con vidrio, animaciones y componentes de [React Bits](https://reactbits.dev).

> [!TIP]
> Medido en un equipo real: **4,4 millones de archivos (418 GB) en 106 segundos**. El resultado se guarda y la app abre al instante la próxima vez.

## ✨ Funcionalidades

<table>
  <tr>
    <td width="50%" valign="top">
      <h4>🔍 Escaneo y análisis</h4>
      <ul>
        <li><b>Escaneo paralelo</b> de discos o carpetas con progreso en vivo</li>
        <li><b>Dashboard</b> con espacio por tipo y evolución entre escaneos</li>
        <li><b>Mapa del disco</b> en bloques, carpeta por carpeta</li>
        <li><b>Explorar</b> con búsqueda, filtros, orden y exportar a CSV</li>
        <li><b>Pesados</b> y <b>Sin usar</b> (6 meses a 3 años)</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h4>🧹 Limpieza</h4>
      <ul>
        <li><b>Duplicados</b> por contenido real (BLAKE3)</li>
        <li><b>Fotos parecidas</b>: ráfagas y la misma foto en otro tamaño</li>
        <li>Temporales, logs viejos, <code>node_modules</code> y <code>target</code> olvidados</li>
        <li><b>Cachés</b> de navegadores, Discord, Spotify, npm y más</li>
        <li><b>Programas</b> instalados por tamaño y vaciar la Papelera</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h4>🗂️ Ordenar</h4>
      <ul>
        <li>Separa <b>Descargas</b> (o cualquier carpeta) por tipo en un clic</li>
        <li><b>Reglas propias</b>: "facturas en PDF → Facturas"</li>
        <li>Subcarpetas por fecha, usando la fecha de las fotos (EXIF)</li>
        <li><b>Vista previa</b> antes de mover y <b>Deshacer</b> siempre</li>
        <li><b>Orden automático</b> de cada descarga nueva</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h4>⚡ Comodidad</h4>
      <ul>
        <li><b>Vista previa</b> de imágenes, video, audio, PDF y texto</li>
        <li>Búsqueda global con <kbd>Ctrl</kbd> + <kbd>K</kbd> y atajos de teclado</li>
        <li>Bandeja del sistema, inicio con Windows y clic derecho del Explorador</li>
        <li>Arrastrar y soltar, avisos de disco lleno, tema claro y oscuro</li>
        <li>En <b>español</b>, <b>inglés</b> y <b>portugués</b></li>
        <li><b>Actualizaciones</b> automáticas desde GitHub</li>
      </ul>
    </td>
  </tr>
</table>

> [!NOTE]
> Nada se borra de forma permanente: todo va a la **Papelera de reciclaje**. La única excepción es "Vaciar Papelera", que pide confirmación.

## 📦 Instalar

1. Descarga **`See-All-Setup-vX.Y.Z.exe`** del [último release](https://github.com/HeriRoqueTello/see-all/releases/latest).
2. Ábrelo y presiona **Instalar**. No pide permisos de administrador.
3. Las versiones nuevas se instalan solas desde **Ajustes → Actualizaciones**.

## 🛠️ Desarrollo

<details>
<summary><b>Requisitos</b></summary>

<br />

| Herramienta | Versión |
|---|---|
| Node.js | 24 |
| pnpm | 11 |
| Rust | stable |
| Visual Studio Build Tools | 2022 con C++ |

Detalle en [`docs/SETUP.md`](docs/SETUP.md).

</details>

```powershell
pnpm install       # dependencias
pnpm tauri dev     # app en modo desarrollo
pnpm typecheck     # tipos de la interfaz
cd src-tauri; cargo test --lib   # tests del motor
```

Para publicar una versión: [`docs/RELEASING.md`](docs/RELEASING.md). Basta con subir una etiqueta `vX.Y.Z` y GitHub Actions compila, firma y publica.

## 🧱 Arquitectura

```
see-all/
├── src-tauri/        Motor en Rust: escaneo, índice, organizador, duplicados, limpieza
├── src/
│   ├── design-system/   Tokens, componentes y React Bits
│   ├── shared/          API tipada, stores, tabla de archivos, vista previa
│   ├── features/        Una carpeta por pantalla
│   ├── i18n/            es · en · pt
│   └── installer/       Interfaz del instalador animado
├── installer/        App Tauri del instalador
└── docs/             Requerimientos, funcionalidades, arquitectura, decisiones
```

Más detalle en [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) y [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md).

## 🤝 Contribuir y seguridad

- ¿Encontraste un error o tienes una idea? Abre un [issue](https://github.com/HeriRoqueTello/see-all/issues/new/choose).
- Para contribuir con código lee [`CONTRIBUTING.md`](CONTRIBUTING.md).
- Para reportar una vulnerabilidad lee [`SECURITY.md`](SECURITY.md). No la publiques en un issue.

## 📄 Licencia

[MIT](LICENSE). Los componentes de React Bits en `src/design-system/react-bits` tienen su propia licencia (MIT + Commons Clause).

## 💜 Créditos

- [Tauri](https://tauri.app): app de escritorio con motor en Rust.
- [React Bits](https://reactbits.dev): animaciones y efectos (licencia MIT + Commons Clause).
- [Lucide](https://lucide.dev): íconos.
- [Geist](https://vercel.com/font): tipografía.

<div align="center">
<br />
<sub>Hecho con Rust, React y muchas ganas de tener la compu en orden.</sub>
</div>
