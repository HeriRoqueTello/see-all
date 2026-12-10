<div align="center">

<img src="docs/assets/banner.pt.svg" alt="See All: seus arquivos, em ordem" width="100%" />

<br />
<br />

<a href="https://github.com/HeriRoqueTello/see-all/releases/latest"><img src="https://img.shields.io/github/v/release/HeriRoqueTello/see-all?style=for-the-badge&color=8b5cf6&label=versão" alt="Última versão" /></a>
<a href="https://github.com/HeriRoqueTello/see-all/releases"><img src="https://img.shields.io/github/downloads/HeriRoqueTello/see-all/total?style=for-the-badge&color=22d3ee&label=downloads" alt="Downloads" /></a>
<a href="https://github.com/HeriRoqueTello/see-all/actions/workflows/release.yml"><img src="https://img.shields.io/github/actions/workflow/status/HeriRoqueTello/see-all/release.yml?style=for-the-badge&label=build" alt="Status do build" /></a>
<img src="https://img.shields.io/badge/Windows-10%20%7C%2011-0078D4?style=for-the-badge&logo=windows11&logoColor=white" alt="Windows 10 e 11" />

<img src="https://img.shields.io/badge/license-MIT-22d3ee?style=for-the-badge" alt="MIT" />

<br />

<img src="https://img.shields.io/badge/Rust-000000?style=flat-square&logo=rust&logoColor=white" alt="Rust" />
<img src="https://img.shields.io/badge/Tauri_2-24C8D8?style=flat-square&logo=tauri&logoColor=white" alt="Tauri 2" />
<img src="https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
<img src="https://img.shields.io/badge/Tailwind_v4-0F172A?style=flat-square&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS v4" />
<img src="https://img.shields.io/badge/React_Bits-8B5CF6?style=flat-square&logo=react&logoColor=white" alt="React Bits" />

<h3>
  <a href="https://github.com/HeriRoqueTello/see-all/releases/latest">Baixar</a>
  ·
  <a href="#-funcionalidades">Funcionalidades</a>
  ·
  <a href="#-desenvolvimento">Desenvolvimento</a>
  ·
  <a href="docs">Documentação</a>
</h3>

🌐 [Español](README.md) · [English](README.en.md) · **Português**

</div>

---

**See All** é um app de desktop para Windows que lê todos os seus arquivos, mostra para onde vai o espaço e ajuda a **organizar** e **limpar** o seu computador. O motor é escrito em **Rust** e varre milhões de arquivos em paralelo; a interface é **React** com vidro, animações e componentes do [React Bits](https://reactbits.dev).

> [!TIP]
> Medido em um computador real: **4,4 milhões de arquivos (418 GB) em 106 segundos**. O resultado é salvo e o app abre na hora na próxima vez.

## ✨ Funcionalidades

<table>
  <tr>
    <td width="50%" valign="top">
      <h4>🔍 Varredura e análise</h4>
      <ul>
        <li><b>Varredura paralela</b> de discos ou pastas com progresso ao vivo</li>
        <li><b>Painel</b> com espaço por tipo e evolução entre varreduras</li>
        <li><b>Mapa do disco</b> em blocos, pasta por pasta</li>
        <li><b>Explorar</b> com busca, filtros, ordenação e exportação para CSV</li>
        <li><b>Maiores</b> e <b>Sem uso</b> (6 meses a 3 anos)</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h4>🧹 Limpeza</h4>
      <ul>
        <li><b>Duplicados</b> pelo conteúdo real (BLAKE3)</li>
        <li><b>Fotos parecidas</b>: sequências e a mesma foto em outro tamanho</li>
        <li>Temporários, logs antigos, <code>node_modules</code> e <code>target</code> esquecidos</li>
        <li><b>Caches</b> de navegadores, Discord, Spotify, npm e mais</li>
        <li><b>Programas</b> por tamanho e esvaziar a Lixeira</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h4>🗂️ Organizar</h4>
      <ul>
        <li>Separa <b>Downloads</b> (ou qualquer pasta) por tipo com um clique</li>
        <li><b>Regras próprias</b>: "faturas em PDF → Faturas"</li>
        <li>Subpastas por data, usando a data das fotos (EXIF)</li>
        <li><b>Prévia</b> antes de mover e <b>Desfazer</b> sempre</li>
        <li><b>Organização automática</b> de cada download novo</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h4>⚡ Conforto</h4>
      <ul>
        <li><b>Pré-visualização</b> de imagens, vídeo, áudio, PDF e texto</li>
        <li>Busca global com <kbd>Ctrl</kbd> + <kbd>K</kbd> e atalhos de teclado</li>
        <li>Bandeja do sistema, iniciar com o Windows e clique direito do Explorador</li>
        <li>Arrastar e soltar, alertas de disco cheio, tema claro e escuro</li>
        <li>Em <b>espanhol</b>, <b>inglês</b> e <b>português</b></li>
        <li><b>Atualizações</b> automáticas pelo GitHub</li>
      </ul>
    </td>
  </tr>
</table>

> [!NOTE]
> Nada é apagado de forma permanente: tudo vai para a **Lixeira**. A única exceção é "Esvaziar Lixeira", que pede confirmação.

## 📦 Instalar

1. Baixe **`See-All-Setup-vX.Y.Z.exe`** do [último release](https://github.com/HeriRoqueTello/see-all/releases/latest).
2. Abra e pressione **Instalar**. Não pede permissão de administrador.
3. As novas versões se instalam sozinhas em **Configurações → Atualizações**.

## 🛠️ Desenvolvimento

<details>
<summary><b>Requisitos</b></summary>

<br />

| Ferramenta | Versão |
|---|---|
| Node.js | 24 |
| pnpm | 11 |
| Rust | stable |
| Visual Studio Build Tools | 2022 com C++ |

Detalhes em [`docs/SETUP.md`](docs/SETUP.md).

</details>

```powershell
pnpm install       # dependências
pnpm tauri dev     # app em modo desenvolvimento
pnpm typecheck     # tipos da interface
cd src-tauri; cargo test --lib   # testes do motor
```

Para publicar uma versão: [`docs/RELEASING.md`](docs/RELEASING.md). Basta enviar uma tag `vX.Y.Z` e o GitHub Actions compila, assina e publica.

## 🧱 Arquitetura

```
see-all/
├── src-tauri/        Motor em Rust: varredura, índice, organizador, duplicados, limpeza
├── src/
│   ├── design-system/   Tokens, componentes e React Bits
│   ├── shared/          API tipada, stores, tabela de arquivos, pré-visualização
│   ├── features/        Uma pasta por tela
│   ├── i18n/            es · en · pt
│   └── installer/       Interface do instalador animado
├── installer/        App Tauri do instalador
└── docs/             Requisitos, funcionalidades, arquitetura, decisões
```

Mais detalhes em [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) e [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) (em espanhol).

## 🤝 Contribuir e segurança

- Encontrou um erro ou tem uma ideia? Abra uma [issue](https://github.com/HeriRoqueTello/see-all/issues/new/choose).
- Para contribuir com código, leia [`CONTRIBUTING.md`](CONTRIBUTING.md).
- Para reportar uma vulnerabilidade, leia [`SECURITY.md`](SECURITY.md). Não publique em uma issue.

## 📄 Licença

[MIT](LICENSE). Os componentes do React Bits em `src/design-system/react-bits` têm sua própria licença (MIT + Commons Clause).

## 💜 Créditos

- [Tauri](https://tauri.app): app de desktop com motor em Rust.
- [React Bits](https://reactbits.dev): animações e efeitos (licença MIT + Commons Clause).
- [Lucide](https://lucide.dev): ícones.
- [Geist](https://vercel.com/font): tipografia.

<div align="center">
<br />
<sub>Feito com Rust, React e muita vontade de ter o computador em ordem.</sub>
</div>
