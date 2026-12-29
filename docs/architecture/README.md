# 边界 / Boundaries

[核心样式 / Core CSS](../../oas.css) → [最小消费页 / Minimal consumer](../../examples/minimal/index.html) → [工作台 / Workspace](../../examples/library/index.html)

核心文件按变量、基础、控件和布局组织。仅作用于 .oas 容器及后代，容器内会继承字体和颜色并采用 border-box。宿主规则仍可参与层叠。弹窗节点放在同一容器内。800px 及以下侧栏移到顶部。
Core tokens, base rules, controls and layouts are scoped to the wrapper and descendants. Inside it, font and colors inherit and sizing uses border-box. Host rules still participate in the cascade. Mount dialogs inside the wrapper. The sidebar stacks above the content at 800px and below.

示例单独负责图标、数据、筛选和交互。demo.css 仅用于独立演示页。按标题去除查询首尾空白后做不区分大小写的子串匹配，不搜索地址。新增仅接受无凭据的 HTTP(S) 地址。没有存储、账户或远程模型。
The demo owns icons, data and events. Keep demo.css on the standalone page. Search trims the query and compares lowercase title substrings. Adding a bookmark accepts HTTP(S) URLs without embedded credentials. There is no storage, account or remote model.

可选协作路径 / Optional project mapping

Use docs/README.md as the index and docs/architecture/README.md for boundaries.
Map existing paths as needed. Reserve docs/features/FEAT-0001-*.md for feature briefs
and docs/adr/ADR-0001-*.md for durable decisions when useful.
已有项目可映射相应路径，按需记录功能与长期决策，小修无需 ADR。
