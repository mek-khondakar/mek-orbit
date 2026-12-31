const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    args: ["--no-sandbox"],
  });
  try {
    for (const [width, height] of [
      [1366, 768],
      [1920, 1080],
      [820, 620],
    ]) {
      const p = await b.newPage({ viewport: { width, height } });
      p.setDefaultTimeout(3000);
      const errors = [];
      p.on("pageerror", (e) => {
        console.log(e.message);
        errors.push(e.message);
      });
      p.on("console", (m) => {
        if (m.type() === "error") {
          console.log(m.text().slice(0, 150));
          errors.push(m.text());
        }
      });
      await p.addInitScript(() => {
        window.sent = [];
        window.chrome = window.chrome || {};
        window.chrome.webview = {
          postMessage: (s) => sent.push(s),
          addEventListener: (k, f) => (window.respond = (data) => f({ data })),
        };
      });
      await p.goto("file://" + process.cwd() + "/windows/Aurora.html");
      await p.evaluate(() => {
        respond({ type: "restore", value: "" });
        respond({
          type: "stats",
          cpu: 32,
          ram: 59,
          disk: 74,
          battery: 58,
          power: "Online",
          detail: "Real data",
          track: "Title",
          up: 10,
          down: 20,
        });
      });
      await p.click("#mini");
      await p.waitForTimeout(450);
      assert.equal(await p.innerText("#cpu"), "32%");
      await p.click("nav [data-a=p1]");
      await p.click("#content [data-a=play]");
      await p.evaluate(() =>
        respond({ type: "update", status: "Up to date", version: "1.1.9" }),
      );
      await p.click("nav [data-a=p5]");
      await p.click("#content [data-native=update]");
      assert.match(await p.innerText("#buildInfo"), /1.1.9/);
      assert.ok(await p.evaluate(() => sent.includes("update")));
      await p.click("nav [data-a=fold]");
      await p.click("#dock [data-a=a1]");
      await p.click("[data-native=desktop]");
      await p.evaluate(() => {
        for (let n = 0; n <= 11; n++) showMenu("" + n);
        for (let n = 0; n <= 10; n++) preview("theme" + n);
        for (let n = 0; n < 9; n++) preview("motion" + n);
        for (let n = 0; n < 9; n++) preview("mode" + n);
        for (let n = 0; n < 18; n++) widgetText(n);
        for (let n = 0; n < 15; n++) eventDemo(n);
        saveLayout();
      });
      await p.waitForTimeout(1100);
      console.log(
        width,
        await p.evaluate(() => sent.map((s) => s.slice(0, 10))),
        errors.slice(0, 3),
      );
      assert.equal(errors.length, 0);
      await p.close();
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
