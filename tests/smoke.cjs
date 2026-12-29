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
    await page.fill("input", " mdN ");
    await count(1);
    await page.fill("input", "xyz");
    await count(0);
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
    await page.fill("[type=search]", " DESIGN ");
    await count(1);
    await page.fill("[type=search]", "developer.mozilla.org");
    await count(0);
    await page.fill("[type=search]", " ");
    await count(8);
    await page.selectOption("#library select", { index: 1 });
    assert.equal(await page.textContent("li:first-child a"), "A List Apart");
    await click("[data-view=Starred]");
    await count(3);
    await click("li button");
    await count(2);
    await page.focus("#add");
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
    await page.fill("[name=title]", "<svg>" + "界".repeat(120));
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
