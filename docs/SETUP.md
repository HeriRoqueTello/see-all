# Configuración del entorno (Windows)

## Requisitos

| Herramienta | Versión usada | Cómo instalar |
|---|---|---|
| Node.js | 24 | https://nodejs.org |
| pnpm | 11 | `npm i -g pnpm` |
| Rust | stable 1.100 | `winget install Rustlang.Rustup` y luego `rustup default stable` |
| Visual Studio Build Tools 2022 | con "Desarrollo para el escritorio con C++" | ver abajo |
| WebView2 | viene con Windows 11 | |

### Build Tools de C++

Rust en Windows necesita el enlazador de Microsoft (MSVC). Instalar con:

```powershell
winget install --id Microsoft.VisualStudio.2022.BuildTools -e --force --override "--wait --passive --norestart --add Microsoft.VisualStudio.Workload.VCTools --add Microsoft.VisualStudio.Component.VC.Tools.x86.x64 --add Microsoft.VisualStudio.Component.Windows11SDK.22621"
```

Windows pedirá permisos de administrador. Para comprobar que quedó bien:

```powershell
& "C:\Program Files (x86)\Microsoft Visual Studio\Installer\vswhere.exe" -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath
```

Si devuelve una ruta, está listo.

### PATH de Rust

Si `cargo` no se reconoce después de instalar, abrir una terminal nueva o agregar `%USERPROFILE%\.cargo\bin` al PATH.

## Primer arranque

```powershell
pnpm install
pnpm tauri dev
```

La primera compilación de Rust tarda varios minutos; las siguientes son rápidas.

## Generar el instalador

```powershell
pnpm tauri build
```

Deja dos instaladores en `src-tauri/target/release/bundle/`:
- `msi/See All_<versión>_x64_en-US.msi`
- `nsis/See All_<versión>_x64-setup.exe`

La primera vez Tauri descarga WiX y NSIS automáticamente.
