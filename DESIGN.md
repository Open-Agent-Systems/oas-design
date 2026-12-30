# 会话工作台的设计约定

沿用宿主的路由、组件、字体和状态管理。只需参考布局时把下表映射到现有令牌。采用原生样式时复制 [oas.css](oas.css) 和 [LICENSE](LICENSE)，将样式限在 .oas 容器内。组件库已有搜索框时沿用其插槽与事件，不引入第二套全局重置。

## 完整工作台

[本地运行](examples/workbench/index.html)只依赖 oas.css 和 examples/workbench 目录。无需服务、字体下载或客户端配置。独立页面的 .oas.bench 启用第二层令牌，--surface、--rail、--bubble、--active、--action、--blue、--float 分别对应画布、侧栏、用户消息、选择、主要动作、强调、浮层。状态前景与底色成对出现，配以文字。沿用 data-theme 和 data-density，初始主题读取系统偏好。

桌面项目栏 64 / 48，上下文 248，平台行 56。消息列最大 800，正文 15、辅助信息 12、操作 13。图标采用 24 单位网格、16 像素显示。1080 及以下用弹层查看检查项，700 及以下改为全屏导航和详情。看板只在列区横滚。队列支持展开、取消及模拟执行，消息留在当前页面，搜索只查初始夹具。首条改名和撤权可从模拟条件触发。

真实系统必须在服务端先限定空间和项目，再计算匹配、摘要和分页。跳回原文再次授权，撤权丢弃缓存及在途响应。浏览器中的隐藏、状态切换和角色按钮均无安全保证。队列执行仅追加本地消息。

## 两次检索，一次返工

纸上也能复演。数据与人员均为虚构，以下数字是预期与模拟记录。项目 A 已授权读取，B 中有同名会话，无权读取。只在 A 中放入下列数据。

| 顺序 | 会话标题 | 消息片段 |
| --- | --- | --- |
| 1 | 在工作台检索历史会话 | 请核对历史会话的搜索范围 |
| 2 | 检索结果的键盘导航 | 不用鼠标能回到结果吗？ |
| 3 | 空检索词的处理 | 如果只输入空格呢？ |
| 4 | 整理周报 | 周三已完成会话检索的键盘测试 |

- S-01 只读标题。输入「 检索 」去首尾空格，依序得到 1、2、3。空白恢复 4 条，搜「不存在」为 0。将首条改名为「历史会话」后剩 2 条，再还原。沿用可见列表扫描，无需建索引。仅规划则到此为止。
- S-02 显式选择全文。同词应得 4 条，打开第 4 条定位正文，返回保留查询和焦点。全文限制原始输入 100 个 UTF-16 单元。加载失败保留输入并重试，切项目丢弃旧响应。B 不显示计数、摘要和原文。撤权清理当前视图，原文须重新授权。
- 低风险局部修复按宿主规则可自验。跨权限、持久化及未知风险按高风险处理。实现者林舟、只读独评陈禾、验收人许宁。S-02 同时回归 S-01，每次修复都换候选，例中只允许一次返工。

| 任务 / 尝试 / 候选 | 条件与证据 | 决定与下一位 |
| --- | --- | --- |
| S-02 / 01 / C1 | E1 · S-01 应为 3，模拟为 4，正文误入 | 陈禾退回林舟，保留失败记录 |
| S-02 / 02 / C2 | E2 · 标题 3，全文 4，第 4 条回原文，B 拒绝 | 旧轮次批准无效，陈禾重审后交许宁 |
| S-02 / 02 / C2 | 核对同轮 E2，条件齐全才签认 | 许宁模拟签认一次，重复决定不派发 |

缺证据先暂停并交林舟补齐。超过返工上限交协调者重新定范围。C1、C2 是演练代号，真实交接使用完整提交号或清单摘要。未实测宿主隔离、并发和恢复，不能据此批准上线。

## 简版列表的兼容规则

| 场景 | 样式与行为 |
| --- | --- |
| 布局 | 沿用[书签库](examples/library/index.html)的 15rem 侧栏、最大 66rem 主区和单列表。800px 及以下导航置顶，600px 及以下隐藏状态列，点标题打开原生弹窗查看详情。 |
| 层级 | 页面标题 clamp(22px, 3vw, 32px)，正文与辅助信息 14px，列表标题 1.07em。使用 --oas-ink 与 --oas-muted。 |
| 颜色 | 默认白底，深色底 #18191f。采用默认品牌色 #5844cc 和 #b7aaff。用 aria-current 标记导航当前项，aria-pressed 标记收藏、主题和密度。 |
| 密度 | 默认控件 40px、间隔 12px。compact 为 34px、8px。触屏或宽度不超过 700px 时控件高度变量为 44px。 |
| 状态 | 切项目清空旧查询。无结果隐藏详情，保留清空。真实数据加载时提示等待，失败提供重试，不能报成零条。 |

## 复制一个可用的列表和详情布局

与样式表同目录保存为 HTML。移除 data-theme 或 data-density 恢复浅色或常规密度。搜索组件可以单独取用 form，保持标签、输入与重置行为。下例使用浏览器原生折叠控件；单列表和对话框见[完整示例](examples/sessions/index.html)。

~~~html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>查找会话</title>
<link rel="stylesheet" href="./oas.css">
<main class="oas oas-stack" data-theme="dark" data-density="compact">
  <form role="search" class="oas-bar">
    <label for="q">会话标题</label>
    <input id="q" type="search" class="oas-field oas-grow">
    <button type="reset" class="oas-btn">清空</button>
  </form>
  <output aria-live="polite"></output>
  <details class="oas-details"><summary>检索结果的键盘导航</summary>用 Tab 聚焦。</details>
  <details class="oas-details"><summary>整理周报</summary>正文包含检索。</details>
</main>
<script>
const form = document.querySelector('form')
const field = form.querySelector('input')
const rows = [...document.querySelectorAll('details')]
function filter() {
  const query = field.value.trim()
  for (const row of rows) {
    row.hidden = !row.querySelector('summary').textContent.includes(query)
  }
  const n = rows.filter(row => !row.hidden).length
  document.querySelector('output').textContent = n ? n + ' 条' : '没有匹配，请清空'
}
form.onsubmit = e => e.preventDefault()
field.oninput = filter
form.onreset = () => { field.focus(); requestAnimationFrame(filter) }
filter()
</script>
</html>
~~~

## 验收

用 Tab 查看焦点轮廓，回车展开详情。上面两条数据搜「检索」只剩一条。完整示例的会话中心有四条，搜后剩三条。用两种密度和主题复查长标题、空态、清空焦点与窄屏。示例只在内存中过滤合成数据，真实项目须由数据层限制可见范围。
