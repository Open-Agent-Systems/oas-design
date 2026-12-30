# OAS Design

[English](#english) · [组件指南](docs/README.md) · [架构](docs/architecture/README.md) · [MIT 英文原文](LICENSE) · [中文参考译文](docs/LICENSE.zh-CN.md)

用一份 CSS 和原生 HTML 搭建紧凑的 Web 工作台。适合给现有页面添加表单、列表、侧栏和弹窗。无需框架或运行时依赖，数据与交互由应用管理。

## 快速开始

下载并解压 GitHub ZIP，或在空目录运行以下命令。记下最后输出的提交 SHA，便于以后升级或回退。

```sh
git clone https://github.com/Open-Agent-Systems/oas-design.git
cd oas-design
git rev-parse HEAD
```

用现代浏览器打开本地 [个人书签库](examples/library/index.html)，无需构建或启动服务。GitHub 上的 HTML 链接用于查看源码。

1. 在 **Search by title** 输入 `CSS`，应只剩 **CSS Grid Layout**。输入域名 `developer.mozilla.org` 应为零条，因为只搜索标题。
2. 点 × 清空查询，恢复当前分组并聚焦搜索框。试试收藏、排序、**Dark** 和 **Compact**。
3. 用 Tab 移到 **Add bookmark**，按 Enter 打开弹窗，按 Esc 关闭后焦点应回到按钮。若 macOS 上的 Safari 跳过按钮，可试用 Option+Tab。

刷新会重置更改。Assistant 只在当前页面检索标题，点击书签链接会打开外站。

[桌面预览](docs/desktop.png) · [手机预览](docs/mobile.png) · [最小搜索页](examples/minimal/index.html)

![个人书签库的桌面工作台](docs/desktop.png)

## 引入与配置 / Integrate and configure

以下两种方式任选其一。命令在仓库根目录的 POSIX 终端运行，每次创建独立目录。

### 复制可运行的最小页 / Copy a working page

```sh
mkdir -p .check
sample=$(mktemp -d .check/page.XXXXXX)
cp oas.css LICENSE "$sample/"
sed 's|../../oas.css|./oas.css|' examples/minimal/index.html > "$sample/index.html"
echo "$sample"
```

打开输出目录里的 `index.html`，输入 `mdn` 应只看到 MDN Web Docs。已有项目可将 [oas.css](oas.css) 和 [LICENSE](LICENSE) 一起放在 `vendor/oas-design/`，避免覆盖自己的许可证。下面的片段假定 CSS 与页面同级，只展示控件样式。需要实时过滤时，请复制[最小页](examples/minimal/index.html)中的容器和紧随其后的脚本。

```html
<link rel="stylesheet" href="./oas.css">
<section class="oas" data-theme="dark" data-density="compact">
  <label>Title <input class="oas-field" type="search"></label>
</section>
```

### 从本地压缩包安装

适合使用 npm 管理前端资源的项目。这里用空项目演示，`0.0.0` 仅用于本地打包，未发布到 npm。两次 `cmp` 成功时均无输出。

```sh
mkdir -p .check
target=$(mktemp -d .check/test.XXXXXX)
npm pack --pack-destination "$target"
printf '{}' > "$target/package.json"
(cd "$target" && npm install --no-save --ignore-scripts ./oas-design-0.0.0.tgz)
cmp LICENSE "$target/node_modules/oas-design/LICENSE"
cmp docs/LICENSE.zh-CN.md "$target/node_modules/oas-design/docs/LICENSE.zh-CN.md"
```

在支持 CSS 导入的构建工具中使用 `import "oas-design/oas.css";`。纯静态页面可从 `$target/node_modules/oas-design/` 复制样式与英文许可。按[组件指南](docs/README.md)设置主题、密度和控件状态。

## 验证 / Verify

可选回归测试需要源码仓库、Node.js 22+ 和 npm。接着上面的安装步骤在同一终端运行，成功时 Chromium 和 WebKit 各输出 `passed`。Playwright 仅用于测试，压缩包不含测试脚本。

```sh
(cd "$target" && npm install --no-save --ignore-scripts ./oas-design-0.0.0.tgz playwright@1.63.0)
"$target/node_modules/.bin/playwright" install chromium webkit
NODE_PATH="$target/node_modules" node tests/smoke.cjs "$target/node_modules/oas-design"
```

## 升级与贡献 / Upgrades and contributions

按提交 SHA 固定版本。升级前对比样式、示例和许可，重新复制文件或从新提交重新打包安装。复测颜色覆盖、键盘焦点和窄屏换行。回退时恢复原 SHA 对应的文件或压缩包。提交 PR 请附复现步骤、验证结果和受影响视图截图。

可选配套项目 · [OAS Standards](https://github.com/Open-Agent-Systems/oas-standards) · [OAS Skills](https://github.com/Open-Agent-Systems/oas-skills) · [本仓源码](https://github.com/Open-Agent-Systems/oas-design)

## 许可 / License

本仓原创内容采用 [MIT 许可证英文原文](LICENSE)。分发副本或实质性部分时须保留版权和英文许可声明，压缩或打包 CSS 时也请随附完整 LICENSE。第三方依赖和下游自行编写的内容不在授权范围内。[中文参考译文](docs/LICENSE.zh-CN.md)仅供阅读，无需随附。

## English

[简体中文](#oas-design) · [Components](docs/README.md#english) · [Architecture](docs/architecture/README.md#english) · [MIT original](LICENSE) · [Chinese reference](docs/LICENSE.zh-CN.md)

Scoped CSS and native HTML for compact web workspaces. Use forms, lists, sidebars and dialogs with any framework or none. Your app owns data and behavior.

### Quick start

Extract a GitHub ZIP or run the following in a fresh directory. Record the SHA for upgrades.

```sh
git clone https://github.com/Open-Agent-Systems/oas-design.git
cd oas-design
git rev-parse HEAD
```

Open [Bookmark Library](examples/library/index.html) locally in a modern browser without a build or server. Search for `CSS` to find CSS Grid Layout alone. The hostname `developer.mozilla.org` returns no titles. Clear restores the group and focuses search. Try starring, sorting, Dark and Compact. Tab to Add bookmark, press Enter and then Escape to check focus return. If Safari on macOS skips buttons, try Option+Tab. Reload resets changes. Assistant searches in memory. Bookmark links open external sites.

[Desktop](docs/desktop.png) · [Mobile](docs/mobile.png) · [Minimal example](examples/minimal/index.html)

### Choose an integration

Run either path in a POSIX shell from the repository root.

**Copy a working page** and open index.html in the printed directory. Search for mdn to find one result.

```sh
mkdir -p .check
sample=$(mktemp -d .check/page.XXXXXX)
cp oas.css LICENSE "$sample/"
sed 's|../../oas.css|./oas.css|' examples/minimal/index.html > "$sample/index.html"
echo "$sample"
```

In an existing app, keep the stylesheet and license together in a directory such as `vendor/oas-design/` to preserve your own license.
This styling example assumes the stylesheet is beside your page. For filtering, copy the [minimal page](examples/minimal/index.html) wrapper and adjacent script.

```html
<link rel="stylesheet" href="./oas.css">
<section class="oas" data-theme="dark" data-density="compact">
  <label>Title <input class="oas-field" type="search"></label>
</section>
```

**Install a local archive** in a clean project. Version 0.0.0 is local only. Both comparisons should succeed silently.

```sh
mkdir -p .check
target=$(mktemp -d .check/test.XXXXXX)
npm pack --pack-destination "$target"
printf '{}' > "$target/package.json"
(cd "$target" && npm install --no-save --ignore-scripts ./oas-design-0.0.0.tgz)
cmp LICENSE "$target/node_modules/oas-design/LICENSE"
cmp docs/LICENSE.zh-CN.md "$target/node_modules/oas-design/docs/LICENSE.zh-CN.md"
```

Use `import "oas-design/oas.css";` in a CSS-aware bundler or copy oas.css and LICENSE from `$target/node_modules/oas-design/`.

### Verify and upgrade

Optional tests require the source checkout, Node.js 22+ and npm. Continue in the same shell after installing the archive. Expect Chromium and WebKit to print `passed`. Playwright is test-only.

```sh
(cd "$target" && npm install --no-save --ignore-scripts ./oas-design-0.0.0.tgz playwright@1.63.0)
"$target/node_modules/.bin/playwright" install chromium webkit
NODE_PATH="$target/node_modules" node tests/smoke.cjs "$target/node_modules/oas-design"
```

Pin the Git SHA. Compare styles, examples and notices before replacing files or rebuilding the archive. Retest overrides, keyboard focus and narrow layouts. Restore the previous files or archive to roll back. Include reproduction steps, checks and affected screenshots in a PR.

### License

Original work in this repository is available under the [MIT License](LICENSE).
Keep the copyright and permission notices in copies or substantial portions.
Include the full LICENSE alongside bundled or minified CSS. This grant excludes
third-party dependencies and your own downstream work.

[Chinese reference translation](docs/LICENSE.zh-CN.md) is optional. The English original governs. [返回简体中文](#oas-design)
