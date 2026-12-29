# 组件与交互 / Components and interaction

[完整工作台 / Workspace markup](../examples/library/index.html) · [行为 / Behavior](../examples/library/demo.js) · [布局 / Architecture](architecture/README.md)

## 基础变量 / Tokens

把覆盖规则放在 oas.css 之后，同时检查两种主题。
Load overrides after oas.css and test both themes.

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

| Purpose 用途 | Contract 约定 |
| --- | --- |
| Surface 表面 | `--oas-bg`, `--oas-panel`, `--oas-border` controls 控件, `--oas-line` separators 分隔 |
| Text 文字 | `--oas-ink`, `--oas-muted`, `--oas-error` |
| Interaction 交互 | `--oas-hover` rows 列表行, `--oas-focus` focus ring 焦点环, `--oas-selected` selection 选中背景 |
| Density 密度 | Default 默认 40px, `data-density="compact"` 34px, coarse pointer or ≤700px 触控或小屏 44px minimum control height 最小控件高度 |

## 组件 / Components

- 只需新外观时，给原生控件加 `.oas-field` 或 `.oas-btn`。需要清空按钮时，按[最小页](../examples/minimal/index.html)把搜索框和带名称的图标按钮放进 `.oas-search`，同时接入清空与焦点逻辑。容器会隐藏浏览器自带的清除按钮。
  Use field and button classes on native controls. For explicit clearing, copy both the search wrapper and its handlers from the minimal page. This wrapper hides the browser cancel control.
- 给单独的标题链接加 `.oas-touch-link` 可在触控或小屏下获得至少 44px 的高度。段落内的行内链接无需该类。
  Opt into a 44px minimum height for standalone title links on touch or small screens. Leave inline prose links unmodified.
- 复制最小页时，脚本紧跟容器，保留标签和输入框的唯一 ID 配对。嵌入已有 main 时可把示例 main 换为 section。工作台的 demo.css 和 demo.js 仅供整页演示。
  Keep the inline script immediately after its container and use unique label/input ID pairs. Replace main with section inside an existing main. The workspace CSS and JS are standalone demo files.
- 搜索只比较标题和去除首尾空白的查询，双方均转为小写。保留原标题。组词时等待 compositionend，空查询恢复当前分组。减少动态效果偏好下按钮不再下移。
  Compare lowercase titles with the trimmed lowercase query. Preserve original titles. Wait for compositionend before filtering and restore the group on an empty query. Reduced motion suppresses button movement.

## 组合模式 / Patterns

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
  Place side and main as shell siblings. Mark the current page in navigation. Keep row actions beside title links so both are reachable by keyboard.
- `.oas-btn` 默认描边，另有 `data-kind` 值 primary、quiet 和 icon。图标按钮需可访问名称，开关用 `aria-pressed`。加载时禁用重复提交，设置 `aria-busy="true"` 并显示进度文字，结束时恢复。
  Give icon buttons an accessible name. Use pressed state for toggles. Pair busy text with native disabled and aria-busy during submission, then restore the control.
- 搜索保留标签和焦点，通过 output 播报数量。错误用 `aria-invalid`、`aria-describedby` 关联文字并聚焦首个错误。
  Keep focus in search, announce counts via output and link errors to fields. Focus the first invalid input.
- `dialog.oas-dialog` 用标题命名，通过 showModal() 打开。支持取消、Esc 和焦点返回。不要裁剪轮廓，覆盖主题后重新检查对比度。
  Name dialogs with aria-labelledby. Use showModal(), keep Cancel and Escape available and confirm focus returns to the trigger. Avoid clipping outlines and verify contrast after customization.
- 会话输入保留 Enter 换行，用表单提交，结果追加到 `role="log"`，执行细节用原生 details。
  Preserve multiline input. Handle form submission in your application, append results to a log and put optional traces in details.
