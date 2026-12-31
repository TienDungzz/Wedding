import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 4186 } });
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
async function checkFallback(url, mode) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  if (mode === "model") {
    await page.route("**/coach.glb", (route) => route.fulfill({ status: 404 }));
  } else {
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (name, ...args) {
        return name === "webgl2" ? null : get.call(this, name, ...args);
      };
    });
  }
  await page.goto(url);
  await page.waitForSelector("main.static");
  assert.equal(await page.locator("canvas").count(), 0);
  assert.match(await page.innerText("main"), /18:00/);
  assert.match(await page.getAttribute("main a", "href"), /maps/);
  await page.close();
}
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e));
  const url = server.resolvedUrls.local[0];
  let failedPhotos = 0;
  await page.route("**/04-*.png", (route) => {
    failedPhotos++;
    return route.fulfill({ status: 404 });
  });
  await page.goto(url);
  const check = async (chapter) => {
    await page.waitForSelector('section[data-chapter="' + chapter + '"]');
    assert.ok(await page.locator("canvas").isVisible());
    const stats = await page
      .locator("output")
      .evaluate((node) => JSON.parse(node.dataset.stats));
    const rail = ["ticket", "arrival"].includes(chapter);
    assert.equal(stats.people, rail ? 0 : 2);
    assert.equal(stats.cars, rail ? 6 : 0);
    assert.ok(stats.calls > 0);
  };
  await check("ticket");
  const touch = await page.context().newCDPSession(page);
  for (const y of [620, 550, 460, 370, 320, 300, 295]) {
    await touch.send("Input.dispatchTouchEvent", {
      type: y === 620 ? "touchStart" : "touchMove",
      touchPoints: [{ x: 180, y }],
    });
  }
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await check("arrival");
  await page.keyboard.press("Home");
  await check("ticket");
  await page.keyboard.press("ArrowDown");
  await check("arrival");
  await page.keyboard.press("ArrowDown");
  await page.waitForFunction(
    () =>
      Math.abs(
        JSON.parse(document.querySelector("output").dataset.stats).progress -
          0.32,
      ) < 0.001,
  );
  await check("arrival");
  await page.keyboard.press("ArrowDown");
  await check("meeting");
  await page.keyboard.press("ArrowUp");
  await check("arrival");
  await page.evaluate(() => scrollTo(0, Math.round(innerHeight * 0.6)));
  await page.waitForFunction(
    () =>
      JSON.parse(document.querySelector("output").dataset.stats).progress >
      0.19,
  );
  await page.tap("#skip");
  await check("ceremony");
  assert.match(await page.innerText("#details"), /18:00/);
  async function rotate(chapter) {
    const progress = await page
      .locator("output")
      .evaluate((node) => JSON.parse(node.dataset.stats).progress);
    for (const [width, height] of [
      [844, 390],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      await page.waitForFunction(
        (w) => document.querySelector("canvas").width === w,
        width,
      );
      await page.evaluate(
        () =>
          new Promise((done) =>
            requestAnimationFrame(() => requestAnimationFrame(() => done())),
          ),
      );
      assert.equal(
        await page.locator("section").getAttribute("data-chapter"),
        chapter,
      );
      await check(chapter);
      const current = await page
        .locator("output")
        .evaluate((node) => JSON.parse(node.dataset.stats).progress);
      assert.ok(Math.abs(current - progress) < 0.001);
    }
  }
  async function verifyPause() {
    await page.tap("#read");
    await page.locator("dialog").waitFor();
    const before = await page.evaluate(() => scrollY);
    await rotate(await page.locator("section").getAttribute("data-chapter"));
    assert.ok(await page.locator("dialog").isVisible());
    await page.keyboard.press("End");
    await page.mouse.wheel(0, 500);
    await page.keyboard.press("Escape");
    await page.locator("dialog").waitFor({ state: "hidden" });
    assert.ok(Math.abs((await page.evaluate(() => scrollY)) - before) <= 1);
  }
  await verifyPause();
  const desktop = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    timezoneId: "America/New_York",
  });
  desktop.on("pageerror", (e) => errors.push(e));
  await desktop.goto(url);
  await desktop.locator('section[data-chapter="ticket"]').waitFor();
  await desktop.click("#skip");
  await desktop.locator("#details").waitFor();
  assert.equal(
    await desktop.innerText("#details"),
    await page.innerText("#details"),
  );
  assert.equal(
    await desktop.getAttribute("#details a", "href"),
    await page.getAttribute("#details a", "href"),
  );
  await page.tap("#replay");
  await check("ticket");
  assert.ok(await desktop.locator("#details").isVisible());
  await desktop.close();
  await check("ticket");
  const steps = [
    [0.2, "arrival"],
    [0.34, "arrival"],
    [0.4, "meeting"],
    [0.5, "summer"],
    [0.6, "rain"],
    [0.7, "proposal"],
    [0.85, "ceremony"],
    [1, "ending"],
  ];
  const rotated = new Set();
  for (const [progress, chapter] of [...steps, ...steps.reverse()]) {
    await page.evaluate(
      (p) =>
        scrollTo(0, p * (document.documentElement.scrollHeight - innerHeight)),
      progress,
    );
    await check(chapter);
    if (!rotated.has(chapter) && progress >= 0.4) {
      await rotate(chapter);
      rotated.add(chapter);
    }
    if (chapter === "summer") {
      await page.locator("section img").waitFor({ state: "detached" });
      assert.ok(failedPhotos > 0);
      assert.match(await page.innerText("section h1"), /Mùa hè/);
      assert.ok(await page.locator("#skip").isVisible());
    }
    if (chapter === "rain") {
      await page.waitForFunction(
        () => document.querySelector("section img")?.naturalWidth > 0,
      );
    }
    if (chapter === "rain") await verifyPause();
    if (chapter === "ceremony")
      assert.match(await page.innerText("#details"), /18:00/);
  }
  await page.evaluate(() => scrollTo(0, 0));
  await check("ticket");
  await page.keyboard.press("End");
  await check("ending");
  await page.keyboard.press("ArrowUp");
  await check("ceremony");
  await page.keyboard.press("Home");
  await check("ticket");
  assert.deepEqual(errors, []);
  await page.close();
  for (const mode of ["model", "webgl"]) await checkFallback(url, mode);
  console.log(
    "Shared invitation, missing photo, mobile journey and static fallbacks passed",
  );
} finally {
  await browser.close();
  server.httpServer.close();
}
