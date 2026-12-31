const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
  });
  try {
    for (const [width, height] of [
      [390, 844],
      [844, 390],
      [1366, 768],
    ]) {
      const p = await browser.newPage({
        viewport: { width, height },
        hasTouch: true,
        isMobile: width < 1000,
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(pathToFileURL(process.cwd() + "/index.html").href);
      await p.locator("#mini").tap();
      await p.locator('nav [data-a="p2"]').tap();
      assert.equal(await p.locator(".slide").count(), 3);
      await p.locator("nav [data-a=fold]").tap();
      await p.locator('#tools [data-a="!home"]').tap();
      await p.locator('#sheet [data-a="!2"]').tap();
      await p.locator('#sheet [data-a="!theme6"]').tap();
      assert.equal(await p.evaluate(() => theme), 6);
      assert.deepEqual(errors, []);
      console.log(width, height, "passed");
      await p.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
