# Contribuir a See All

🌐 **Español** · [English](#english) · [Português](#português)

¡Gracias por querer ayudar! Antes de empezar:

1. Lee [`CLAUDE.md`](CLAUDE.md): tiene las reglas del proyecto, el stack y los comandos.
2. Configura el entorno con [`docs/SETUP.md`](docs/SETUP.md).
3. Para cambios grandes abre primero un [issue](https://github.com/HeriRoqueTello/see-all/issues/new/choose) y lo conversamos.

## Reglas del código

- **Código y nombres de archivos en inglés; comentarios en español**, y solo para explicar qué hace el código.
- **Nada de guiones largos (—)** en código, comentarios, docs ni commits.
- **Textos visibles siempre traducidos**: agrega la clave en `src/i18n/locales/{es,en,pt}/<namespace>.json` y usa `t(...)`. En el motor, en `src-tauri/src/i18n.rs`.
- **No reconstruir lo que ya existe**: efectos y animaciones con [React Bits](https://reactbits.dev); para lo demás, una librería mantenida antes que código propio.
- **Componentes reutilizables y arquitectura por features** (`src/design-system`, `src/shared`, `src/features/<feature>`).
- **Nunca borrar de forma permanente**: todo va a la Papelera.

## Antes de abrir un PR

```powershell
pnpm typecheck                     # tipos de la interfaz
cd src-tauri; cargo check          # motor sin warnings
cd src-tauri; cargo test --lib     # tests del motor
```

## Commits

[Conventional Commits](https://www.conventionalcommits.org/es/) en español, un commit por paso, con los cambios en guiones en el cuerpo:

```
feat(organizer): agregar reglas propias

- Agregar reglas por texto en el nombre y extensión
- Guardar las reglas en los ajustes
```

Tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `chore`.

## Documentación

Todo cambio actualiza `docs/CHANGELOG.md`, y si corresponde `docs/FEATURES.md`, `docs/ARCHITECTURE.md` o `docs/DECISIONS.md`.

---

## English

Thanks for helping! Read [`CLAUDE.md`](CLAUDE.md) for the project rules and [`docs/SETUP.md`](docs/SETUP.md) to set up. Open an issue before big changes. Code and file names in English, comments in Spanish, every visible text translated in `src/i18n/locales/{es,en,pt}`, React Bits for effects, nothing permanently deleted. Run `pnpm typecheck`, `cargo check` and `cargo test --lib` before opening a PR. Use Conventional Commits.

## Português

Obrigado por ajudar! Leia [`CLAUDE.md`](CLAUDE.md) para as regras do projeto e [`docs/SETUP.md`](docs/SETUP.md) para configurar. Abra uma issue antes de mudanças grandes. Código e nomes de arquivos em inglês, comentários em espanhol, todo texto visível traduzido em `src/i18n/locales/{es,en,pt}`, React Bits para efeitos, nada apagado de forma permanente. Rode `pnpm typecheck`, `cargo check` e `cargo test --lib` antes de abrir um PR. Use Conventional Commits.
