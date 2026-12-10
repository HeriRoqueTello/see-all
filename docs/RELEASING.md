# Publicar una versión

Las versiones se compilan y publican solas en GitHub Releases con GitHub Actions (`.github/workflows/release.yml`). La app instalada revisa `latest.json` del último release y ofrece la actualización en Ajustes. Todo es gratis: el repositorio es público y Actions no tiene límite de minutos en repos públicos.

## Configuración única (una sola vez)

1. **Clave de firma.** Ya está generada en `%USERPROFILE%\.tauri\see-all.key` (privada) y `see-all.key.pub` (pública, copiada en `src-tauri/tauri.conf.json`). **Nunca subas la privada al repositorio.** Guárdala también en un lugar seguro: si se pierde, las apps instaladas no aceptarán actualizaciones firmadas con otra clave.
2. **Secretos en GitHub.** En el repositorio: Settings > Secrets and variables > Actions > New repository secret.
   - `TAURI_SIGNING_PRIVATE_KEY`: el contenido completo del archivo `see-all.key`.
   - `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`: vacío (la clave se generó sin contraseña). Si GitHub no deja guardarlo vacío, no lo crees.

## Cada versión nueva

1. Subir la versión en los tres archivos: `package.json`, `src-tauri/Cargo.toml` y `src-tauri/tauri.conf.json`.
2. Actualizar `docs/CHANGELOG.md`.
3. Commit, etiqueta y push:

```powershell
git commit -am "chore: subir versión a 0.3.0"
git tag v0.3.0
git push origin main --tags
```

4. En la pestaña Actions del repositorio se ve la compilación (unos 15 a 20 minutos). Al terminar aparece el release con el instalador animado `See-All-Setup-vX.Y.Z.exe`, los instaladores clásicos `.exe` y `.msi`, y `latest.json`.
5. Las apps instaladas lo detectan al abrirse (o con "Buscar actualizaciones" en Ajustes), lo descargan, lo instalan y se reinician.

## Compilar localmente con firma

```powershell
$env:TAURI_SIGNING_PRIVATE_KEY = Get-Content "$env:USERPROFILE\.tauri\see-all.key" -Raw
$env:TAURI_SIGNING_PRIVATE_KEY_PASSWORD = ""
pnpm tauri build
```

Sin esas variables la compilación local falla al firmar el paquete de actualización.

## Compilar el instalador animado localmente

Después de compilar la app con firma:

```powershell
cd installer
..\node_modules\.bin\tauri build --no-bundle
```

Queda en `installer/src-tauri/target/release/see-all-setup.exe`.
