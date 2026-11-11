# Wiki Docs（`docs`）

[English](README.md) | 简体中文

这是产品文档站。正文来自知识库，站点负责呈现、检索和 AI 问答。适合产品文档、API 指南和内部知识库。不适合短问答、工单或社区帖子。

要知道结构、字段和怎么用，按顺序读 `docs/`。本文件后半是构建和预览图，不要从那里推断内容模型。

| 文件 | 读它是为了 |
| --- | --- |
| [docs/README.md](docs/README.md) | 分册目录 |
| [docs/overview.md](docs/overview.md) | 是什么、什么场合用 |
| [docs/structure.md](docs/structure.md) | 首页变体和页面关系 |
| [docs/schema.md](docs/schema.md) | 字段 id，以及能不能改 |
| [docs/usage.md](docs/usage.md) | 建站后怎么配 |
| [docs/activation.yml](docs/activation.yml) | 快速开始的编排配方 |

## 特性

- **三套首页布局** — Class经典布局、Tree文档布局、Card文档布局（`index.classic.liquid` / `index.tree.liquid` / `index.card.liquid`，对应 `template_style` 为 `classic` / `tree` / `card`）；字段 ID 一致，后台配置可在变体间迁移
- **正文与首页同族** — `page.liquid` 按站点首页 `template_style`（`classic` / `tree` / `card`）复用对应片段
- **附件在线预览** — 正文 DAM 附件卡片提供「查看 / 下载」；PDF、图片、音视频、docx、xlsx 可在页内预览，演示文稿等格式引导下载
- **AI 与搜索** — AI 侧栏、搜索弹窗、可配置热门关键词与 AI 回答结束语
- **七种语言** — 前台文案（`*.json`）与主题编辑器文案（`*.schema.json`）
- **前端技术栈** — Tailwind CSS 4、daisyUI、Stimulus、Alpine.js、Turbo（由 `src/` 构建至 `assets/`）

## 环境要求

- Node.js（用于 `yarn build` / `yarn dev`）
- Baklib 站点使用 **Wiki** 范围并安装本主题

## 目录说明

| 路径 | 说明 |
| --- | --- |
| `config/settings_schema.json` | 主题元数据、全局设置、预览图路径 |
| `layout/` | 基础布局（`theme.liquid`、`error.liquid`） |
| `templates/` | 首页变体、内容页、反馈 Turbo Stream、搜索 |
| `snippets/` | 公共片段；`index/` 下为各变体首页/正文外壳及 AI、反馈片段 |
| `locales/` | 前台文案（`*.json`）与编辑器文案（`*.schema.json`） |
| `src/` | 源码 CSS/JS（Tailwind CLI、esbuild） |
| `assets/` | 构建产物与按语言存放的预览截图 |
| `statics/` | 可选静态 Liquid 端点 |

## 模板

页面模板、变体和字段见 [docs/structure.md](docs/structure.md) 与 [docs/schema.md](docs/schema.md)。

## 支持的语言

前台与 schema 已包含：

`en` · `zh-CN` · `zh-TW` · `ko` · `ja` · `de` · `fr`

修改 `locales/<locale>.json`（前台）与 `locales/<locale>.schema.json`（编辑器）。新增语言请在 `config/settings_schema.json` 的 `theme_info.theme_languages` 中登记。

## 构建资源

```bash
yarn install
yarn build
```

开发监听（CSS/JS）：

```bash
yarn dev
```

可选：编辑 Liquid / 文案时自动刷新（需 Ruby，依赖见 `Gemfile`）：

```bash
bundle install
yarn livereload
```

## 预览图

**主题卡片缩略图**（全语言共用）：

```text
assets/images/theme/thumb-indigo.png
```

**按语言截图** — 放入 `assets/images/theme/<lang>/`：

```text
assets/images/theme/<lang>/
├── index.png
├── index-tree.png
├── index-card.png
├── page.png
└── page-ai.png
```

路径在 `config/settings_schema.json` 的 `theme_thumb_url`、`theme_preview_images` 中配置；`${lang}` 随后台界面语言解析。缺图时回退到站点默认语言目录。

## 更新日志

见 [CHANGELOG.md](CHANGELOG.md)。

## 文档

- 主题使用说明：<https://help.baklib.cn/themes/docs>
- 设置项参考：<https://help.baklib.cn/themes/docs/settings>
- 模板开发指南：<https://dev.baklib.cn/guide/git>

## 许可

见 [LICENSE](LICENSE)（若本目录无 LICENSE 文件，请以父仓库为准）。
