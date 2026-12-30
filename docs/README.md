# 组件与交互 / Components and interaction

[English](#english) · [快速开始](../README.md) · [布局边界](architecture/README.md) · [MIT 原文](../LICENSE) · [中文参考译文](LICENSE.zh-CN.md)

先加载 [oas.css](../oas.css)，再给组件的共同父元素添加 `class="oas"`。只在需要样式的区域使用这个容器。示例中的搜索、收藏和弹窗行为由 JavaScript 实现。

## 基础变量 / Tokens

默认使用浅色主题。给容器加 `data-theme="dark"` 切到深色，加 `data-density="compact"` 缩小间距和控件高度。自定义品牌时，把容器改为 `class="oas product"`，在 oas.css 之后加载下列规则。

```css
.oas.product {
  --oas-unit: 5px;
  --oas-size: 15px;
  --oas-font: system-ui, sans-serif;
  --oas-radius: 6px;
  --oas-brand: #006354;
  --oas-selected: #d4f7ef;
  --oas-on-brand: white;
}
.oas.product[data-theme="dark"] {
  --oas-brand: #8ce7ce;
  --oas-selected: #133c32;
  --oas-on-brand: #102720;
}
```

| 用途 | 变量或默认值 |
| --- | --- |
| 背景与边界 | 页面 `--oas-bg`、面板 `--oas-panel`、控件边框 `--oas-border`、分隔线 `--oas-line` |
| 文字 | 正文 `--oas-ink`、辅助文字 `--oas-muted`、错误 `--oas-error` |
| 交互 | 列表悬停 `--oas-hover`、焦点环 `--oas-focus`、选中背景 `--oas-selected` |
| 控件最小高度 | 默认 40px，紧凑 34px。粗指针或视口宽度 ≤700px 时为 44px，字段字号至少 16px |

## 组件 / Components

- 只需新外观时，给原生控件加 `.oas-field` 或 `.oas-btn`。需要清空按钮时，按[最小页](../examples/minimal/index.html)把搜索框和带名称的图标按钮放进 `.oas-search`，同时接入清空与焦点逻辑。容器会隐藏浏览器自带的清除按钮。
- 给单独的标题链接加 `.oas-touch-link` 可在触控或小屏下获得至少 44px 的高度。段落内的行内链接无需该类。
- 复制最小页时，脚本紧跟容器，保留标签和输入框的唯一 ID 配对。嵌入已有 main 时可把示例 main 换为 section。工作台的 demo.css 和 demo.js 仅供整页演示。
- 搜索只比较标题和去除首尾空白的查询，双方均转为小写。保留原标题。组词时等待 compositionend，空查询恢复当前分组。减少动态效果偏好下按钮不再下移。

## 组合模式 / Patterns

以下展示工具栏、会话输入和执行详情的结构。表单提交和结果更新见[工作台页面](../examples/library/index.html)与[交互脚本](../examples/library/demo.js)。

```html
<div class="oas">
  <div class="oas-bar">
    <label class="oas-grow">Search <input class="oas-field" type="search"></label>
    <label>Order <select class="oas-field"><option>Newest</option><option>Title</option></select></label>
  </div>
  <form class="oas-composer oas-stack">
    <label>Message <textarea class="oas-field" required></textarea></label>
    <button class="oas-btn" data-kind="primary">Send</button>
  </form>
  <details class="oas-details"><summary>Search details</summary>8 titles checked</details>
</div>
```

- 在 `.oas-shell` 下并列放置 `.oas-side` 和 `.oas-main`。导航当前项用 `aria-current="page"`。在 `.oas-list` 中以 `.oas-row` 排列标题链接和独立操作，避免嵌套按钮。
- `.oas-btn` 默认描边，另有 `data-kind` 值 primary、quiet 和 icon。图标按钮需可访问名称，开关用 `aria-pressed`。加载时禁用重复提交，设置 `aria-busy="true"` 并显示进度文字，结束时恢复。
- 搜索保留标签和焦点，通过 output 播报数量。错误用 `aria-invalid`、`aria-describedby` 关联文字并聚焦首个错误。
- `dialog.oas-dialog` 用标题命名，通过 showModal() 打开。支持取消、Esc 和焦点返回。不要裁剪轮廓，覆盖主题后重新检查对比度。
- 会话输入保留 Enter 换行，用表单提交，结果追加到 `role="log"`，执行细节用原生 details。

## 常见问题

- **样式没生效**　检查 CSS 相对于页面的位置、控件是否在 `.oas` 内，以及宿主样式是否覆盖了规则。
- **深色主题仍用默认品牌色**　检查容器是否同时有 `oas` 和 `product` 两个类，并使用上面的深色选择器。
- **搜索不能清空**　检查是否复制了按钮和脚本，以及脚本前一个元素是否仍是示例容器。
- **紧凑模式没有变矮**　触控设备或窄屏会优先保留 44px 的点击区域，这是预期行为。

## English

[简体中文](README.md) · [Quick start](../README.md#english) · [Architecture](architecture/README.md#english) · [MIT original](../LICENSE) · [Chinese reference](LICENSE.zh-CN.md)

Load [oas.css](../oas.css) and put `.oas` on a common parent. Use `data-theme="dark"` or `data-density="compact"` on that wrapper. For the [brand override](#基础变量--tokens), add the product class and load the CSS after the base file. Check both themes and host rules if overrides fail. Compact lowers the control minimum from 40px to 34px. Coarse pointers or widths up to 700px keep a 44px target and a 16px field font minimum.

See the [minimal example](../examples/minimal/index.html), [pattern markup](#组合模式--patterns) and [workspace behavior](../examples/library/demo.js).

- Use field and button classes on native controls. For explicit clearing, copy both the search wrapper and its handlers from the minimal page. This wrapper hides the browser cancel control.
- Opt into a 44px minimum height for standalone title links on touch or small screens. Leave inline prose links unmodified.
- Keep the inline script immediately after its container and use unique label/input ID pairs. Replace main with section inside an existing main. The workspace CSS and JS are standalone demo files.
- Compare lowercase titles with the trimmed lowercase query. Preserve original titles. Wait for compositionend before filtering and restore the group on an empty query. Reduced motion suppresses button movement.
- Place side and main as shell siblings. Mark the current page in navigation. Keep row actions beside title links so both are reachable by keyboard.
- Give icon buttons an accessible name. Use pressed state for toggles. Pair busy text with native disabled and aria-busy during submission, then restore the control.
- Keep focus in search, announce counts via output and link errors to fields. Focus the first invalid input.
- Name dialogs with aria-labelledby. Use showModal(), keep Cancel and Escape available and confirm focus returns to the trigger. Avoid clipping outlines and verify contrast after customization.
- Preserve multiline input. Handle form submission in your application, append results to a log and put optional traces in details.
