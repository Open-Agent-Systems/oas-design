# 边界 / Boundaries

[English](#english) · [快速开始](../../README.md) · [组件指南](../README.md) · [MIT 原文](../../LICENSE) · [中文参考译文](../LICENSE.zh-CN.md)

| 文件 | 负责什么 | 接入建议 |
| --- | --- | --- |
| [核心样式](../../oas.css) | 变量、基础样式、控件和布局 | 只在需要的区域包裹 `.oas`，弹窗节点也放在容器内 |
| [最小搜索页](../../examples/minimal/index.html) | 标题过滤、清空和结果计数 | 复制搜索容器与紧随其后的脚本 |
| [个人书签库](../../examples/library/index.html) | 图标、数据、分组、排序和会话交互 | `demo.css` 与 `demo.js` 仅用于独立演示页 |

容器内继承字体与颜色，采用 `border-box`。宿主规则仍参与层叠。工作台在视口宽度不超过 800px 时把侧栏移到顶部。控件的触控尺寸使用独立条件，见[组件指南](../README.md)。

书签库按标题做不区分大小写的子串匹配，去掉查询首尾空白并保留原标题。新增地址仅接受不含凭据的 HTTP(S) URL。数据保存在当前页面内存中，无账户、持久化或远程模型。

可沿用项目既有目录。需要记录时，可在 `docs/features/FEAT-0001-*.md` 写功能说明，在 `docs/adr/ADR-0001-*.md` 记录长期决策。小修无需 ADR。

## English

[简体中文](README.md) · [Components](../README.md#english) · [MIT original](../../LICENSE) · [Chinese reference](../LICENSE.zh-CN.md)

[Core CSS](../../oas.css) scopes variables, base styles, controls and layout to the wrapper and descendants. Inside it, fonts and colors inherit and sizing uses border-box. Host rules still participate in the cascade. Mount dialogs inside the wrapper. The sidebar stacks above content at 800px and below.

The [minimal page](../../examples/minimal/index.html) pairs a wrapper with its adjacent script. The [workspace](../../examples/library/index.html) owns icons, data and events. Keep demo.css and demo.js on the standalone page. Search trims the query and compares lowercase title substrings without rewriting titles. Adding a bookmark accepts HTTP(S) URLs without embedded credentials. There is no persistent storage, account or remote model.

Use docs/README.md as the index and docs/architecture/README.md for boundaries. Map existing paths as needed. Reserve docs/features/FEAT-0001-*.md for feature briefs and docs/adr/ADR-0001-*.md for durable decisions when useful.
