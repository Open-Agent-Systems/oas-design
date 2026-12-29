# 组件与交互 / Components and interaction

[完整工作台 / Workspace markup](../examples/library/index.html) · [行为 / Behavior](../examples/library/demo.js) · [布局 / Architecture](architecture/README.md)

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

## 组合 / Compose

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
