# 字段

以设置项的 `id` 为准。界面上的中文来自语言包，改文案不会改字段名。

## 全站

| id | 类型 | 作用 |
| --- | --- | --- |
| `logo_url` | 图片 | 站点 Logo |
| `site_font_preset` | 选择 | 字体 |
| `user_no_permission_text` | 文本 | 没有权限时的说明 |
| `page_restricted_text` | 文本 | 页面受限时的说明 |
| `enable_ai_chat_search` | 开关 | 是否打开 AI 问答 |
| `ai_search_completed_text` | 文本 | AI 回答结束后的补充说明 |
| `ai_chat_bg_color` | 颜色 | AI 侧栏背景 |
| `show_published_at` | 开关 | 是否显示发布时间 |
| `show_author` | 开关 | 是否显示作者 |
| `show_page_tools_dropdown` | 开关 | 是否显示页面工具 |
| `feedback_enabled` | 开关 | 是否打开页面反馈 |
| `feedback_helper_text` | 文本 | 反馈提示语 |
| `weixin_app_id` / `weixin_app_secret` / `weixin_enabled` / `weixin_debug` | 文本或开关 | 微信分享 |
| `head_html` / `header_menu_html` / `footer_menu_html` | HTML | 页头、顶栏、页脚注入 |

## 首页

三套首页字段相同，只有 classic 多两个区块导航项。

| id | 类型 | 作用 |
| --- | --- | --- |
| `home_page_path` | 文本 | 填了就用这一页当首页；留空用布局默认区块 |
| `home_hero_title` | 文本 | 首页主标题 |
| `home_hero_description` | 多行文本 | 首页导语 |
| `search_hot_keywords` | 多行文本 | 热门搜索，一行一个 |
| `home_guide_section_title` | 文本 | 快速指引标题 |
| `home_show_guide_section` | 开关 | 是否显示快速指引 |
| `home_latest_title` / `home_show_latest` | 文本 / 开关 | 最新内容 |
| `home_recommended_title` / `home_show_recommended` | 文本 / 开关 | 推荐阅读 |
| `home_help_title` / `home_help_description` | 文本 / 多行文本 | 底部求助 |
| `home_show_section_nav` / `home_section_nav_color` | 开关 / 颜色 | 仅 classic |
| `screen_width` | 单选 | 页面宽度 |
| `left_sidebar_width` / `right_sidebar_width` | 范围 | 左右栏宽度。tree 没有右栏宽度 |
| `links_html` | HTML | 左侧自定义链接 |

## 正文页 `page`

子页面也用 `page`。

| id | 类型 | 能否改 | 作用 |
| --- | --- | --- | --- |
| `title` | 文本 | 只读 | 来自知识库文章标题 |
| `content` | 富文本 | 只读 | 来自知识库正文 |
| `description` | 多行文本 | 可写 | 摘要，可用于检索和展示 |
| `tags` | 标签 | 可写 | 页面标签 |
| `icon` | 图片 | 可写 | 列表和导航图标，建议 1:1 |
| `show_list` | 开关 | 可写 | 作为栏目页时列出子页面 |
| `show_on_home_guide` | 开关 | 可写 | 出现在首页快速指引 |
