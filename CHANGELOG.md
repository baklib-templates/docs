# 更新日志

所有重要的项目变更都会记录在此文件中。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/)，
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)（与 `config/settings_schema.json` 中的 `theme_version` 对齐）。

## [1.2.4] - 2026-08-31

### 修复

- 移动端打开折叠导航时，文档树过长或展开子菜单会把侧栏撑出视口且无法滚动；Classic / Tree / Card 侧栏均限制在一屏内，导航区可纵向滚动

### 变更

- 主题版本 `theme_version`：`1.2.3` → `1.2.4`

## [1.2.3] - 2026-08-26

将 Docs Aiper 中已验证的正文附件「查看 / 下载」能力并入公共 Wiki `docs` 主题，Classic / Tree / Card 与页面列表布局共用同一套实现。

### 新增

- 正文 BKE 附件卡片增加「查看」「下载」：文件名不再直接触发下载；下载仍走原 DAM 签名链（`disposition=attachment`）
- 页内 daisyUI modal 在线预览：PDF 用 iframe（`disposition=inline`），图片 / 音视频用原生标签，txt / csv / md 等以文本预览
- Word（`.docx`）与 Excel（`.xlsx` / `.xls`）按需加载独立包 `office_preview.js`（mammoth + SheetJS），不打进正文 `application.js`
- 不支持在线预览的格式（ppt / pptx、旧版 `.doc`、zip 等）在 modal 内提示并引导下载；不嵌入第三方 Office Viewer

### 变更

- 主题版本 `theme_version`：`1.2.2` → `1.2.3`
- 构建脚本改为同时打包 `application.js` 与 `office_preview.js`

## [1.2.2] - 2026-08-23

此前版本未在本文件逐条记录；以当时 `theme_version` 为准。
