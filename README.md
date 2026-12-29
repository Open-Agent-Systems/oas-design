# OAS Design

Scoped CSS and native HTML for compact web workspaces. No runtime dependencies.
用于紧凑型 Web 工作台的作用域样式与原生 HTML 组件。无需运行时依赖。

[Desktop 桌面](docs/desktop.png) · [Mobile 手机](docs/mobile.png) · [Components 组件](docs/README.md) · [Architecture 架构](docs/architecture/README.md)

![Bookmark Library](docs/desktop.png)

## 快速开始

在空目录执行下方命令，或从 GitHub 下载 ZIP 解压。用现代浏览器直接打开
[个人书签库](examples/library/index.html)，无需构建或启动服务。
输入 ` CSS ` 应只看到 CSS Grid Layout，输入域名 `developer.mozilla.org` 应为零条。
组词结束后再筛选。用清空按钮恢复当前分组全部结果，焦点回到搜索框。切换收藏、分类、排序、深色与密度，或添加书签。刷新会重置数据。
Assistant 仅在当前页面检索标题，点击结果会打开外站。

## Quick start

Run in a fresh directory or extract a GitHub ZIP. Open
[Bookmark Library](examples/library/index.html) directly in a modern browser.
No build or server is needed. Search for ` CSS ` to find CSS Grid Layout alone.
The hostname `developer.mozilla.org` returns zero matches. Filtering waits for IME composition to finish. Clear search resets the current group and focuses the field.
Try starring, filtering, sorting, switching themes and adding a bookmark.
Reload resets changes. Assistant searches titles in memory. Following a link opens an external site.

```sh
git clone https://github.com/Open-Agent-Systems/oas-design.git
cd oas-design
git rev-parse HEAD
```

## 引入与配置 / Integrate and configure

将 [oas.css](oas.css) 和 [LICENSE](LICENSE) 一同复制到页面同级，在组件外包一层 `.oas`。完整搜索逻辑见
[最小示例](examples/minimal/index.html)。复制该示例到同级时将 CSS 路径改为 `./oas.css`。
Copy [oas.css](oas.css) and [LICENSE](LICENSE) beside your page and wrap components in `.oas`.
For working search, copy the [minimal example](examples/minimal/index.html)
and update its stylesheet path to `./oas.css`.

```html
<link rel="stylesheet" href="./oas.css">
<section class="oas" data-theme="dark" data-density="compact">
  <label>Title <input class="oas-field" type="search"></label>
</section>
```

### 复制可运行的最小页 / Copy a working page

在仓库根目录运行以下 POSIX 命令，打开输出目录中的 index.html，输入 mdn 可见一条结果。
Run from the repository root in a POSIX shell. Open index.html in the printed directory and type mdn for one match.

```sh
mkdir -p .check
sample=$(mktemp -d .check/page.XXXXXX)
cp oas.css LICENSE "$sample/"
sed 's|../../oas.css|./oas.css|' examples/minimal/index.html > "$sample/index.html"
echo "$sample"
```

[变量、组件与组合模式 / Tokens, components and patterns](docs/README.md) · [完整工作台 / Full demo](examples/library/index.html)

## 验证 / Verify

手动检查上述查询和 Tab → Add bookmark → Enter → Esc 的焦点返回。
可选自动化在仓库根目录执行，使用 Node 22+、npm 与测试专用 Playwright。
Manually check the queries and focus return with Tab → Add bookmark → Enter → Esc.
For optional browser tests from the repository root use Node 22+, npm and test-only Playwright.
These POSIX commands install a local archive in a fresh directory under `.check`.
脚本将本地压缩包安装到独立临时目录，成功时两个浏览器各输出 passed。

```sh
mkdir -p .check
target=$(mktemp -d .check/test.XXXXXX)
npm pack --pack-destination "$target"
printf '{}' > "$target/package.json"
(cd "$target" && npm install --no-save --ignore-scripts ./oas-design-0.0.0.tgz playwright@1.63.0)
cmp LICENSE "$target/node_modules/oas-design/LICENSE"
"$target/node_modules/.bin/playwright" install chromium webkit
NODE_PATH="$target/node_modules" node tests/smoke.cjs "$target/node_modules/oas-design"
```

## 升级与贡献 / Upgrades and contributions

已有选择器保留。触控或 ≤700px 下表单字段至少 16px，检查工具栏换行。搜索清空和触控链接需选用新类。
Existing selectors remain. Check toolbar wrapping with the new 16px field font minimum on coarse pointers or at ≤700px. Clear buttons and enlarged title links are opt-in.

用提交 SHA 固定来源。升级前对比样式和示例，替换 CSS 后复测自定义颜色、键盘与窄屏。
提交 PR 时请附复现步骤、验证结果和受影响视图的截图。0.0.0 仅供本地打包。
Pin the Git SHA. Compare CSS and examples before upgrading, replace the stylesheet,
then retest overrides, keyboard use and small screens. Include reproduction steps,
checks and affected screenshots in a PR. Version 0.0.0 is for local packaging only.

可选协作 / Optional companions — [OAS Standards](https://github.com/Open-Agent-Systems/oas-standards) · [OAS Skills](https://github.com/Open-Agent-Systems/oas-skills) · [OAS Design source](https://github.com/Open-Agent-Systems/oas-design)

## 许可 / License

已有项目可将样式和许可放在独立目录（如 `vendor/oas-design/`），避免覆盖项目自己的许可证。
In an existing app, keep the stylesheet and license together in a directory such as `vendor/oas-design/` to preserve your own license.

本仓库的原创内容采用 [MIT 许可证](LICENSE)。分发副本或实质性部分时，请保留版权和许可声明。打包或压缩 CSS 时也请随附完整的 LICENSE。第三方依赖和下游项目自行编写的内容不在此授权范围内。

Original work in this repository is available under the [MIT License](LICENSE).
Keep the copyright and permission notices in copies or substantial portions.
Include the full LICENSE alongside bundled or minified CSS. This grant excludes
third-party dependencies and your own downstream work.
