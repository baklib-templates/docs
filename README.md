# Wiki Docs (`docs`)

English | [简体中文](README.zh-CN.md)

This is a product documentation site. Body text comes from a knowledge base; the site presents it, with search and an AI sidebar. Use it for product docs, API guides, and internal wikis. Do not use it for short FAQs, tickets, or community posts.

Read `docs/` in this order. The rest of this file is build and preview setup, not the content model. The docs are in Chinese.

| File | Read it to learn |
| --- | --- |
| [docs/README.md](docs/README.md) | Index of the docs |
| [docs/overview.md](docs/overview.md) | What it is, and when to use it |
| [docs/structure.md](docs/structure.md) | Home variants and how pages relate |
| [docs/schema.md](docs/schema.md) | Field ids, and which ones are writable |
| [docs/usage.md](docs/usage.md) | How to set the site up |
| [docs/activation.yml](docs/activation.yml) | Get-started arrangement recipe |

## Features

- **Three home layouts** — Classic, Tree docs, and Card docs (`index.classic.liquid` / `index.tree.liquid` / `index.card.liquid`, `template_style` `classic` / `tree` / `card`); shared setting field IDs so admin data carries across variants
- **Unified article chrome** — `page.liquid` reuses the same layout family as the site home (blank / `tree` / `card`)
- **In-page attachment preview** — DAM file cards get View / Download; PDF, images, audio/video, docx, and xlsx preview in a modal; presentations and similar formats fall back to download
- **AI & search** — AI sidebar, search modal, configurable hot keywords and post-AI completion text
- **Seven locales** — Runtime UI (`*.json`) and theme-editor copy (`*.schema.json`)
- **Frontend stack** — Tailwind CSS 4, daisyUI, Stimulus, Alpine.js, Turbo (built from `src/` into `assets/`)

## Requirements

- Node.js (for `yarn build` / `yarn dev`)
- Baklib site on **Wiki** scope with this theme installed

## Project layout

| Path | Purpose |
| --- | --- |
| `config/settings_schema.json` | Theme metadata, global settings, preview image paths |
| `layout/` | Base layouts (`theme.liquid`, `error.liquid`) |
| `templates/` | Home variants, article page, feedback Turbo Streams, search |
| `snippets/` | Shared chrome; `index/` holds per-variant home & page shells and AI/feedback partials |
| `locales/` | Storefront strings (`*.json`) and editor labels (`*.schema.json`) |
| `src/` | Source CSS/JS (Tailwind CLI, esbuild) |
| `assets/` | Built stylesheets, scripts, and localized preview screenshots |
| `statics/` | Optional static Liquid endpoints |

## Templates

Page templates, variants, and fields are in [docs/structure.md](docs/structure.md) and [docs/schema.md](docs/schema.md).

## Locales

Shipped for storefront and schema:

`en` · `zh-CN` · `zh-TW` · `ko` · `ja` · `de` · `fr`

Edit `locales/<locale>.json` (UI) and `locales/<locale>.schema.json` (editor). Register new languages under `theme_info.theme_languages` in `config/settings_schema.json`.

## Build

```bash
yarn install
yarn build
```

Development (watch CSS/JS):

```bash
yarn dev
```

Optional live reload for Liquid/locale edits (Ruby + `guard-livereload` from `Gemfile`):

```bash
bundle install
yarn livereload
```

## Preview images

**Theme card thumbnail** (all languages):

```text
assets/images/theme/thumb-indigo.png
```

**Per-locale screenshots** — place under `assets/images/theme/<lang>/`:

```text
assets/images/theme/<lang>/
├── index.png
├── index-tree.png
├── index-card.png
├── page.png
└── page-ai.png
```

Configured in `config/settings_schema.json` (`theme_thumb_url`, `theme_preview_images`). The `${lang}` segment is resolved from the admin UI language. Missing files fall back to the site default language directory.

## Changelog

See [CHANGELOG.md](CHANGELOG.md).

## Documentation

- Theme guide: <https://help.baklib.cn/themes/docs>
- Settings reference: <https://help.baklib.cn/themes/docs/settings>
- Template development: <https://dev.baklib.cn/guide/git>

## License

See [LICENSE](LICENSE) (or the parent repository if no `LICENSE` file is present).
