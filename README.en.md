<div align="center">

<img src="docs/assets/banner.en.svg" alt="See All: your files, in order" width="100%" />

<br />
<br />

<a href="https://github.com/HeriRoqueTello/see-all/releases/latest"><img src="https://img.shields.io/github/v/release/HeriRoqueTello/see-all?style=for-the-badge&color=8b5cf6&label=version" alt="Latest version" /></a>
<a href="https://github.com/HeriRoqueTello/see-all/releases"><img src="https://img.shields.io/github/downloads/HeriRoqueTello/see-all/total?style=for-the-badge&color=22d3ee&label=downloads" alt="Downloads" /></a>
<a href="https://github.com/HeriRoqueTello/see-all/actions/workflows/release.yml"><img src="https://img.shields.io/github/actions/workflow/status/HeriRoqueTello/see-all/release.yml?style=for-the-badge&label=build" alt="Build status" /></a>
<img src="https://img.shields.io/badge/Windows-10%20%7C%2011-0078D4?style=for-the-badge&logo=windows11&logoColor=white" alt="Windows 10 and 11" />

<img src="https://img.shields.io/badge/license-MIT-22d3ee?style=for-the-badge" alt="MIT" />

<br />

<img src="https://img.shields.io/badge/Rust-000000?style=flat-square&logo=rust&logoColor=white" alt="Rust" />
<img src="https://img.shields.io/badge/Tauri_2-24C8D8?style=flat-square&logo=tauri&logoColor=white" alt="Tauri 2" />
<img src="https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
<img src="https://img.shields.io/badge/Tailwind_v4-0F172A?style=flat-square&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS v4" />
<img src="https://img.shields.io/badge/React_Bits-8B5CF6?style=flat-square&logo=react&logoColor=white" alt="React Bits" />

<h3>
  <a href="https://github.com/HeriRoqueTello/see-all/releases/latest">Download</a>
  ·
  <a href="#-features">Features</a>
  ·
  <a href="#-development">Development</a>
  ·
  <a href="docs">Documentation</a>
</h3>

🌐 [Español](README.md) · **English** · [Português](README.pt.md)

</div>

---

**See All** is a Windows desktop app that reads all your files, shows you where your space goes and helps you **organize** and **clean up** your computer. The engine is written in **Rust** and scans millions of files in parallel; the interface is **React** with glass, animations and [React Bits](https://reactbits.dev) components.

> [!TIP]
> Measured on a real machine: **4.4 million files (418 GB) in 106 seconds**. The result is saved and the app opens instantly next time.

## ✨ Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h4>🔍 Scanning and analysis</h4>
      <ul>
        <li><b>Parallel scan</b> of drives or folders with live progress</li>
        <li><b>Dashboard</b> with space by type and evolution between scans</li>
        <li><b>Disk map</b> in blocks, folder by folder</li>
        <li><b>Explore</b> with search, filters, sorting and CSV export</li>
        <li><b>Largest</b> and <b>Unused</b> (6 months to 3 years)</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h4>🧹 Cleanup</h4>
      <ul>
        <li><b>Duplicates</b> by real content (BLAKE3)</li>
        <li><b>Similar photos</b>: bursts and the same photo in another size</li>
        <li>Temp files, old logs, forgotten <code>node_modules</code> and <code>target</code></li>
        <li><b>Caches</b> from browsers, Discord, Spotify, npm and more</li>
        <li><b>Programs</b> by size and emptying the Recycle Bin</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h4>🗂️ Organize</h4>
      <ul>
        <li>Sort <b>Downloads</b> (or any folder) by type in one click</li>
        <li><b>Custom rules</b>: "PDF invoices → Invoices"</li>
        <li>Date subfolders, using the photo date (EXIF)</li>
        <li><b>Preview</b> before moving and <b>Undo</b> always</li>
        <li><b>Automatic organizing</b> of every new download</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h4>⚡ Convenience</h4>
      <ul>
        <li><b>Preview</b> of images, video, audio, PDF and text</li>
        <li>Global search with <kbd>Ctrl</kbd> + <kbd>K</kbd> and keyboard shortcuts</li>
        <li>System tray, start with Windows and File Explorer right-click</li>
        <li>Drag and drop, full-disk alerts, light and dark theme</li>
        <li>In <b>Spanish</b>, <b>English</b> and <b>Portuguese</b></li>
        <li>Automatic <b>updates</b> from GitHub</li>
      </ul>
    </td>
  </tr>
</table>

> [!NOTE]
> Nothing is permanently deleted: everything goes to the **Recycle Bin**. The only exception is "Empty Recycle Bin", which asks for confirmation.

## 📦 Install

1. Download **`See-All-Setup-vX.Y.Z.exe`** from the [latest release](https://github.com/HeriRoqueTello/see-all/releases/latest).
2. Open it and press **Install**. No administrator permission needed.
3. New versions install themselves from **Settings → Updates**.

## 🛠️ Development

<details>
<summary><b>Requirements</b></summary>

<br />

| Tool | Version |
|---|---|
| Node.js | 24 |
| pnpm | 11 |
| Rust | stable |
| Visual Studio Build Tools | 2022 with C++ |

Details in [`docs/SETUP.md`](docs/SETUP.md).

</details>

```powershell
pnpm install       # dependencies
pnpm tauri dev     # app in development mode
pnpm typecheck     # interface types
cd src-tauri; cargo test --lib   # engine tests
```

To publish a version: [`docs/RELEASING.md`](docs/RELEASING.md). Pushing a `vX.Y.Z` tag is enough: GitHub Actions builds, signs and publishes.

## 🧱 Architecture

```
see-all/
├── src-tauri/        Rust engine: scanning, index, organizer, duplicates, cleanup
├── src/
│   ├── design-system/   Tokens, components and React Bits
│   ├── shared/          Typed API, stores, file table, preview
│   ├── features/        One folder per screen
│   ├── i18n/            es · en · pt
│   └── installer/       Animated installer interface
├── installer/        Installer Tauri app
└── docs/             Requirements, features, architecture, decisions
```

More detail in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) and [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) (in Spanish).

## 🤝 Contributing and security

- Found a bug or have an idea? Open an [issue](https://github.com/HeriRoqueTello/see-all/issues/new/choose).
- To contribute code, read [`CONTRIBUTING.md`](CONTRIBUTING.md).
- To report a vulnerability, read [`SECURITY.md`](SECURITY.md). Don't post it in an issue.

## 📄 License

[MIT](LICENSE). The React Bits components in `src/design-system/react-bits` have their own license (MIT + Commons Clause).

## 💜 Credits

- [Tauri](https://tauri.app): desktop app with a Rust engine.
- [React Bits](https://reactbits.dev): animations and effects (MIT + Commons Clause license).
- [Lucide](https://lucide.dev): icons.
- [Geist](https://vercel.com/font): typeface.

<div align="center">
<br />
<sub>Made with Rust, React and a strong wish to keep the computer tidy.</sub>
</div>
