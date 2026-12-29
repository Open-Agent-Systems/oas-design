const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const { chromium, webkit } = require("playwright");
const file = (path) =>
  pathToFileURL(resolve(process.argv[2] || ".", path)).href;
async function test(engine) {
  const browser = await engine.launch(
    engine === webkit && process.env.WEBKIT_PATH
      ? { executablePath: process.env.WEBKIT_PATH }
      : {},
  );
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e));
    page.setDefaultTimeout(3000);
    const count = async (n) =>
      assert.equal(await page.locator("li:visible").count(), n);
    const click = (selector) => page.locator(selector).first().click();
    const focused = async (selector) =>
      assert(
        await page
          .locator(selector)
          .evaluate((e) => document.activeElement === e),
        selector,
      );
    const fits = async () =>
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    await page.goto(file("examples/minimal/index.html"));
    const compose = async (value, final) => {
      await page.locator("[type=search]").evaluate((input, value) => {
        input.dispatchEvent(new CompositionEvent("compositionstart"));
        input.value = value;
        input.dispatchEvent(new InputEvent("input", { isComposing: true }));
      }, value);
      await page.locator("[type=search]").evaluate((input, final) => {
        input.value = final;
      }, final);
    };
    const commit = () => page.dispatchEvent("[type=search]", "compositionend");
    await page.evaluate(() =>
      document.body.insertAdjacentHTML(
        "afterbegin",
        '<output>Host</output><ul class="oas-list"><li hidden>Host</li></ul>',
      ),
    );
    await compose("zzz", " mdN ");
    await count(2);
    await commit();
    await count(1);
    assert.equal(await page.locator("output").first().textContent(), "Host");
    await page.fill("input", "Host");
    await count(0);
    await page.fill("input", " mdN ");
    await count(1);
    await page.fill("input", "xyz");
    await count(0);
    await click(".oas-search button");
    await focused("input");
    await count(2);
    await page.setContent(
      '<button class="oas-btn">Outside</button><div class="oas"><button class="oas-btn">Inside</button></div>',
    );
    const sizes = () =>
      page.evaluate(() =>
        [...document.querySelectorAll("button")].map((b) => b.offsetHeight),
      );
    const [before] = await sizes();
    await page.addStyleTag({ url: file("oas.css") });
    assert.deepEqual(await sizes(), [before, 40]);
    await page.addStyleTag({
      content: ".oas {--oas-brand: #006354; --oas-radius: 15px}",
    });
    await page
      .locator(".oas-btn")
      .last()
      .evaluate((el) => (el.dataset.kind = "primary"));
    assert.deepEqual(
      await page
        .locator(".oas-btn")
        .last()
        .evaluate((el) => [
          getComputedStyle(el).backgroundColor,
          getComputedStyle(el).borderRadius,
        ]),
      ["rgb(0, 99, 84)", "15px"],
    );
    await page.goto(file("examples/library/index.html"));
    await count(8);
    for (const width of [1366, 320, 390, 768, 801]) {
      await page.setViewportSize({ width, height: 900 });
      for (let i = 0; i < 2; i++) {
        await fits();
        assert.equal(
          await page
            .locator("body")
            .evaluate((el) => getComputedStyle(el).backgroundColor),
          i === 0 ? "rgb(255, 255, 255)" : "rgb(24, 25, 31)",
        );
        if (
          process.env.PREVIEW &&
          engine === chromium &&
          [390, 1366].includes(width)
        )
          await page.screenshot({
            path: process.env.PREVIEW + "/" + width + "-" + i + ".png",
            fullPage: true,
          });
        await click("#theme");
      }
    }
    const height = () =>
      page.locator("#add").evaluate((el) => getComputedStyle(el).minHeight);
    await click("#density");
    assert.equal(await height(), "34px");
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await height(), "44px");
    await click("#density");
    await page.click(".search", { position: { x: 20, y: 22 } });
    await focused("[type=search]");
    await page.emulateMedia({ reducedMotion: "reduce" });
    const add = page.locator("#add");
    await add.hover();
    await page.mouse.down();
    assert.equal(
      await add.evaluate((el) => getComputedStyle(el).transform),
      "none",
    );
    await page.mouse.move(0, 0);
    await page.mouse.up();
    await compose("zhong", " DESIGN ");
    await count(8);
    await commit();
    await count(1);
    await page.fill("[type=search]", "developer.mozilla.org");
    await count(0);
    assert(await page.isVisible("#empty"));
    await page.focus("[type=search]");
    await page.keyboard.press(
      engine === webkit && process.platform === "darwin" ? "Alt+Tab" : "Tab",
    );
    await focused(".oas-search button");
    await page.keyboard.press("Enter");
    await focused("[type=search]");
    await count(8);
    await page.fill("[type=search]", " ");
    await count(8);
    await page.selectOption("#library select", { index: 1 });
    assert.equal(await page.textContent("li:first-child a"), "A List Apart");
    await click("[data-view=Starred]");
    await count(3);
    await click("li button");
    await count(2);
    await page.focus("#density");
    await page.keyboard.press(
      engine === webkit && process.platform === "darwin" ? "Alt+Tab" : "Tab",
    );
    await focused("#add");
    await page.keyboard.press("Enter");
    await focused("[name=title]");
    await page.keyboard.press("Escape");
    await focused("#add");
    assert(
      await page
        .locator("#add")
        .evaluate((b) => getComputedStyle(b).outlineStyle === "solid"),
    );
    await page.keyboard.press("Enter");
    await page.fill("[name=title]", "   ");
    await click("dialog [data-kind=primary]");
    await focused("[name=title]");
    const title = "  <svg> 中文  " + "W".repeat(120) + "  ";
    await page.fill("[name=title]", title);
    for (const url of [
      "javascript:void(0)",
      "https://name@example.org",
      "bad",
    ]) {
      await page.fill("[name=url]", url);
      await click("dialog [data-kind=primary]");
      await focused("[name=url]");
    }
    await page.fill("[name=url]", "https://example.org");
    await click("dialog [data-kind=primary]");
    await count(9);
    await fits();
    assert.equal(await page.locator("li a svg").count(), 0);
    await page.fill("[type=search]", " 中文 ");
    await count(1);
    assert.equal(await page.locator("li a").textContent(), title);
    await page.setViewportSize({ width: 320, height: 640 });
    await page.evaluate(() =>
      document.body.style.setProperty("--oas-size", "28px"),
    );
    await fits();
    await page.evaluate(() => document.body.style.removeProperty("--oas-size"));
    await click("[data-view=Assistant]");
    assert.equal(
      await page.getByRole("log", { name: "Search history" }).count(),
      1,
    );
    await page.fill("textarea", "CSS");
    await click(".oas-composer button");
    await click("summary");
    assert(await page.locator("details").evaluate((d) => d.open));
    assert.equal(await page.locator("[role=log] a").count(), 1);
    await fits();
    const touch = await browser.newPage({
      hasTouch: true,
      viewport: { width: 390, height: 844 },
    });
    await touch.goto(file("examples/library/index.html"));
    assert((await touch.locator("li a").first().boundingBox()).height >= 44);
    await touch.fill("[type=search]", "zzz");
    await touch.tap(".oas-search button");
    assert.equal(await touch.locator("li").count(), 8);
    await touch.close();
    assert.deepEqual(errors, []);
    console.log(engine.name(), "passed");
  } finally {
    await browser.close();
  }
}
test(chromium)
  .then(() => test(webkit))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
